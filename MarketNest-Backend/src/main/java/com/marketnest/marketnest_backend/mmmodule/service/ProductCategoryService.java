package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.CategoryTreeDto;
import com.marketnest.marketnest_backend.mmmodule.dto.ProductCategoryDto;
import com.marketnest.marketnest_backend.mmmodule.exception.DuplicateResourceException;
import com.marketnest.marketnest_backend.mmmodule.exception.ResourceNotFoundException;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductCategoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ProductCategoryService {

    // Whitelist prevents arbitrary property names from reaching Sort.by(...)
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "name", "sortOrder", "createdAt", "updatedAt"
    );

    private final ProductCategoryRepository productCategoryRepository;

    public ProductCategoryService(ProductCategoryRepository productCategoryRepository) {
        this.productCategoryRepository = productCategoryRepository;
    }

    @Transactional(readOnly = true)
    public Page<ProductCategoryDto> fetchPage(int pageNum, int limit, String sortField) {
        return fetchPage(pageNum, limit, sortField, null);
    }

    @Transactional(readOnly = true)
    public Page<ProductCategoryDto> fetchPage(int pageNum, int limit, String sortField, String search) {
        int safePage = Math.max(pageNum, 0);
        int safeLimit = limit < 1 ? 10 : Math.min(limit, 100);
        String trimmedSortField = (sortField == null) ? "" : sortField.trim();
        String safeSortField = ALLOWED_SORT_FIELDS.contains(trimmedSortField) ? trimmedSortField : "id";
        Pageable pageable = PageRequest.of(safePage, safeLimit, Sort.by(safeSortField).ascending());

        // SRS: active is UI toggle, deletedAt is soft delete — both must hold for visible categories
        String normalizedSearch = normalize(search);
        Page<ProductCategory> categoryPage = normalizedSearch == null
                ? productCategoryRepository.findByActiveTrueAndDeletedAtIsNull(pageable)
                : productCategoryRepository.findByNameContainingIgnoreCaseAndActiveTrueAndDeletedAtIsNull(
                normalizedSearch, pageable
        );

        return categoryPage.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public ProductCategoryDto getById(Long id) {
        ProductCategory entity = productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        return toDto(entity);
    }

    @Transactional(readOnly = true)
    public List<CategoryTreeDto> getTree() {
        List<ProductCategory> categories = productCategoryRepository
                .findByActiveTrueAndDeletedAtIsNullOrderBySortOrderAscNameAsc();

        Map<Long, List<ProductCategory>> byParent = new HashMap<>();
        for (ProductCategory category : categories) {
            Long parentKey = category.getParent() != null ? category.getParent().getId() : 0L;
            byParent.computeIfAbsent(parentKey, k -> new ArrayList<>()).add(category);
        }

        return buildChildren(0L, byParent, new HashSet<>());
    }

    private List<CategoryTreeDto> buildChildren(
            Long parentId,
            Map<Long, List<ProductCategory>> byParent,
            Set<Long> visiting
    ) {
        List<ProductCategory> siblings = byParent.getOrDefault(parentId, Collections.emptyList());
        List<CategoryTreeDto> nodes = new ArrayList<>(siblings.size());

        for (ProductCategory category : siblings) {
            Long categoryId = category.getId();
            if (!visiting.add(categoryId)) {
                continue;
            }
            try {
                List<CategoryTreeDto> children = buildChildren(categoryId, byParent, visiting);
                Long resolvedParentId = category.getParent() != null ? category.getParent().getId() : null;
                nodes.add(new CategoryTreeDto(
                        categoryId,
                        category.getName(),
                        category.getSlug(),
                        resolvedParentId,
                        category.getSortOrder(),
                        category.getActive(),
                        children
                ));
            } finally {
                visiting.remove(categoryId);
            }
        }

        return nodes;
    }

    @Transactional
    public ProductCategoryDto create(ProductCategoryDto dto) {
        ProductCategory entity = new ProductCategory();
        ProductCategory parent = resolveParent(dto.getParentId(), null);
        String normalizedSlug = normalize(dto.getSlug());
        if (normalizedSlug != null && productCategoryRepository.existsBySlugAndActiveTrueAndDeletedAtIsNull(normalizedSlug)) {
            throw new DuplicateResourceException("ProductCategory with slug already exists: " + normalizedSlug);
        }
        applyEditableFields(dto, entity, parent, normalizedSlug);
        ProductCategory saved = productCategoryRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public ProductCategoryDto update(Long id, ProductCategoryDto dto) {
        ProductCategory entity = productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        ProductCategory parent = resolveParent(dto.getParentId(), id);
        String normalizedSlug = normalize(dto.getSlug());
        if (normalizedSlug != null && productCategoryRepository.existsBySlugAndIdNotAndActiveTrueAndDeletedAtIsNull(normalizedSlug, id)) {
            throw new DuplicateResourceException("ProductCategory with slug already exists: " + normalizedSlug);
        }
        applyEditableFields(dto, entity, parent, normalizedSlug);
        ProductCategory saved = productCategoryRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        ProductCategory entity = productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        entity.setDeletedAt(LocalDateTime.now());
        productCategoryRepository.save(entity);
    }

    private ProductCategory resolveParent(Long parentId, Long currentCategoryId) {
        if (parentId == null) {
            return null;
        }
        if (currentCategoryId != null && parentId.equals(currentCategoryId)) {
            throw new IllegalArgumentException("Category cannot be its own parent");
        }
        ProductCategory parent = productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with id: " + parentId));

        if (currentCategoryId != null) {
            Set<Long> visited = new HashSet<>();
            ProductCategory cursor = parent;
            while (cursor != null) {
                // Fail loudly if existing persisted data already contains a circular parent chain
                if (!visited.add(cursor.getId())) {
                    throw new IllegalStateException("Cycle detected in category hierarchy");
                }
                if (cursor.getId().equals(currentCategoryId)) {
                    throw new IllegalArgumentException("Cannot assign a descendant category as parent");
                }
                cursor = cursor.getParent();
            }
        }
        return parent;
    }

    private void applyEditableFields(
            ProductCategoryDto dto,
            ProductCategory entity,
            ProductCategory parent,
            String normalizedSlug
    ) {
        entity.setParent(parent);
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        entity.setName(dto.getName().trim());
        entity.setSlug(normalizedSlug);
        entity.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
        entity.setActive(dto.getActive() != null ? dto.getActive() : Boolean.TRUE);
        entity.setImageUrl(normalize(dto.getImageUrl()));
    }

    private ProductCategoryDto toDto(ProductCategory entity) {
        ProductCategoryDto dto = new ProductCategoryDto();
        dto.setId(entity.getId());
        ProductCategory parent = entity.getParent();
        dto.setParentId(parent != null && parent.getDeletedAt() == null && Boolean.TRUE.equals(parent.getActive())
                ? parent.getId()
                : null);
        dto.setName(entity.getName());
        dto.setSlug(entity.getSlug());
        dto.setSortOrder(entity.getSortOrder());
        dto.setActive(entity.getActive());
        dto.setImageUrl(entity.getImageUrl());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        dto.setDeletedAt(entity.getDeletedAt());
        return dto;
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
