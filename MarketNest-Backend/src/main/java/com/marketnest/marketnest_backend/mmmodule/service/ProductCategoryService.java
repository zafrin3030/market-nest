package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.ProductCategoryDto;
import com.marketnest.marketnest_backend.mmmodule.exception.ResourceNotFoundException;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ProductCategoryService {

    private final ProductCategoryRepository productCategoryRepository;

    public ProductCategoryService(ProductCategoryRepository productCategoryRepository) {
        this.productCategoryRepository = productCategoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductCategoryDto> getAll(String search) {
        String normalizedSearch = normalize(search);
        List<ProductCategory> categories = normalizedSearch == null
                ? productCategoryRepository.findByActiveTrue()
                : productCategoryRepository.findByNameContainingIgnoreCaseAndActiveTrue(normalizedSearch);
        return categories.stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductCategoryDto getById(Long id) {
        ProductCategory entity = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        return toDto(entity);
    }

    @Transactional
    public ProductCategoryDto create(ProductCategoryDto dto) {
        ProductCategory entity = new ProductCategory();
        ProductCategory parent = resolveParent(dto.getParentId(), null);
        applyEditableFields(dto, entity, parent);
        ProductCategory saved = productCategoryRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public ProductCategoryDto update(Long id, ProductCategoryDto dto) {
        ProductCategory entity = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        ProductCategory parent = resolveParent(dto.getParentId(), id);
        applyEditableFields(dto, entity, parent);
        ProductCategory saved = productCategoryRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        ProductCategory entity = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductCategory not found with id: " + id));
        entity.setActive(false);
        productCategoryRepository.save(entity);
    }

    private ProductCategory resolveParent(Long parentId, Long currentCategoryId) {
        if (parentId == null) {
            return null;
        }
        if (currentCategoryId != null && parentId.equals(currentCategoryId)) {
            throw new IllegalArgumentException("Category cannot be its own parent");
        }
        ProductCategory parent = productCategoryRepository.findByIdAndActiveTrue(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with id: " + parentId));

        if (currentCategoryId != null) {
            Set<Long> visited = new HashSet<>();
            ProductCategory cursor = parent;
            while (cursor != null) {
                if (!visited.add(cursor.getId())) {
                    break;
                }
                if (cursor.getId().equals(currentCategoryId)) {
                    throw new IllegalArgumentException("Cannot assign a descendant category as parent");
                }
                cursor = cursor.getParent();
            }
        }
        return parent;
    }

    private void applyEditableFields(ProductCategoryDto dto, ProductCategory entity, ProductCategory parent) {
        entity.setParent(parent);
        entity.setName(dto.getName() != null ? dto.getName().trim() : null);
        entity.setSlug(normalize(dto.getSlug()));
        entity.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
        entity.setActive(dto.getActive() != null ? dto.getActive() : Boolean.TRUE);
        entity.setImageUrl(normalize(dto.getImageUrl()));
    }

    private ProductCategoryDto toDto(ProductCategory entity) {
        ProductCategoryDto dto = new ProductCategoryDto();
        dto.setId(entity.getId());
        dto.setParentId(entity.getParent() != null ? entity.getParent().getId() : null);
        dto.setName(entity.getName());
        dto.setSlug(entity.getSlug());
        dto.setSortOrder(entity.getSortOrder());
        dto.setActive(entity.getActive());
        dto.setImageUrl(entity.getImageUrl());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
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
