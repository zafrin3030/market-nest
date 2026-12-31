package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.ProductDto;
import com.marketnest.marketnest_backend.mmmodule.exception.DuplicateResourceException;
import com.marketnest.marketnest_backend.mmmodule.exception.ResourceNotFoundException;
import com.marketnest.marketnest_backend.mmmodule.model.Business;
import com.marketnest.marketnest_backend.mmmodule.model.Product;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import com.marketnest.marketnest_backend.mmmodule.repository.BusinessRepository;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductCategoryRepository;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ProductService {

    // Whitelist prevents arbitrary property names from reaching Sort.by(...)
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "name", "createdAt", "updatedAt", "status", "complianceStatus"
    );

    private final ProductRepository productRepository;
    private final BusinessRepository businessRepository;
    private final ProductCategoryRepository productCategoryRepository;

    public ProductService(
            ProductRepository productRepository,
            BusinessRepository businessRepository,
            ProductCategoryRepository productCategoryRepository
    ) {
        this.productRepository = productRepository;
        this.businessRepository = businessRepository;
        this.productCategoryRepository = productCategoryRepository;
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> fetchPage(int pageNum, int limit, String sortField) {
        return fetchPage(pageNum, limit, sortField, null, null, null, null, null);
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> fetchPage(int pageNum, int limit, String sortField, String search, String category) {
        return fetchPage(pageNum, limit, sortField, search, category, null, null, null);
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> fetchPage(
            int pageNum,
            int limit,
            String sortField,
            String search,
            String category,
            Long businessId,
            Boolean visible
    ) {
        return fetchPage(pageNum, limit, sortField, search, category, null, businessId, visible);
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> fetchPage(
            int pageNum,
            int limit,
            String sortField,
            String search,
            String category,
            Long categoryId,
            Long businessId,
            Boolean visible
    ) {
        int safePage = Math.max(pageNum, 0);
        int safeLimit = limit < 1 ? 10 : Math.min(limit, 100);
        String trimmedSortField = (sortField == null) ? "" : sortField.trim();
        String safeSortField = ALLOWED_SORT_FIELDS.contains(trimmedSortField) ? trimmedSortField : "id";
        Pageable pageable = PageRequest.of(safePage, safeLimit, Sort.by(safeSortField).ascending());

        String normalizedSearch = normalize(search);
        String normalizedCategory = normalize(category);

        Collection<Long> categoryIds = Collections.emptyList();
        boolean hasCategoryIds = false;
        if (categoryId != null) {
            List<ProductCategory> categories = productCategoryRepository
                    .findByActiveTrueAndDeletedAtIsNullOrderBySortOrderAscNameAsc();
            Map<Long, List<ProductCategory>> byParent = new HashMap<>();
            for (ProductCategory cat : categories) {
                Long parentKey = cat.getParent() != null ? cat.getParent().getId() : 0L;
                byParent.computeIfAbsent(parentKey, k -> new ArrayList<>()).add(cat);
            }
            Set<Long> collectedIds = new HashSet<>();
            collectDescendantIds(categoryId, byParent, collectedIds);
            categoryIds = collectedIds;
            hasCategoryIds = true;
        }

        Page<Product> productPage = productRepository.searchProducts(
                normalizedSearch, normalizedCategory, categoryIds, hasCategoryIds, businessId, visible, pageable
        );
        return productPage.map(this::toDto);
    }

    private void collectDescendantIds(
            Long id,
            Map<Long, List<ProductCategory>> byParent,
            Set<Long> out
    ) {
        if (!out.add(id)) {
            return;
        }
        List<ProductCategory> children = byParent.getOrDefault(id, Collections.emptyList());
        for (ProductCategory child : children) {
            collectDescendantIds(child.getId(), byParent, out);
        }
    }

    @Transactional(readOnly = true)
    public ProductDto getById(Long id) {
        Product entity = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        if (entity.getBusiness() != null && entity.getBusiness().getDeletedAt() != null) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        if (entity.getCategory() != null && entity.getCategory().getDeletedAt() != null) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        return toDto(entity);
    }

    @Transactional
    public ProductDto create(ProductDto dto) {
        Product entity = new Product();
        Business business = resolveBusiness(dto.getBusinessId());
        ProductCategory category = resolveCategory(dto.getCategoryId());
        ProductCategory subcategory = resolveSubcategory(dto.getSubcategoryId(), category);

        String normalizedSlug = normalize(dto.getSlug());
        if (normalizedSlug != null && productRepository.existsBySlugAndDeletedAtIsNull(normalizedSlug)) {
            throw new DuplicateResourceException("Product with slug already exists: " + normalizedSlug);
        }

        applyEditableFields(dto, entity, business, category, subcategory, normalizedSlug);
        entity.setStatus("ACTIVE");
        entity.setVisible(Boolean.TRUE);
        // Server-enforced default; client value for complianceStatus is ignored.
        entity.setComplianceStatus("PENDING");

        Product saved = productRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public ProductDto update(Long id, ProductDto dto) {
        Product entity = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        Business business = resolveBusiness(dto.getBusinessId());
        ProductCategory category = resolveCategory(dto.getCategoryId());
        ProductCategory subcategory = resolveSubcategory(dto.getSubcategoryId(), category);

        String normalizedSlug = normalize(dto.getSlug());
        if (normalizedSlug != null && productRepository.existsBySlugAndIdNotAndDeletedAtIsNull(normalizedSlug, id)) {
            throw new DuplicateResourceException("Product with slug already exists: " + normalizedSlug);
        }

        // Stored complianceStatus, id, and deletedAt are never overwritten from DTO.
        applyEditableFields(dto, entity, business, category, subcategory, normalizedSlug);

        Product saved = productRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        Product entity = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        entity.setDeletedAt(LocalDateTime.now());
        productRepository.save(entity);
    }

    private Business resolveBusiness(Long businessId) {
        if (businessId == null) {
            throw new IllegalArgumentException("Business ID is required");
        }
        return businessRepository.findByIdAndDeletedAtIsNull(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found with id: " + businessId));
    }

    private ProductCategory resolveCategory(Long categoryId) {
        if (categoryId == null) {
            throw new IllegalArgumentException("Category ID is required");
        }
        return productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
    }

    private ProductCategory resolveSubcategory(Long subcategoryId, ProductCategory category) {
        if (subcategoryId == null) {
            return null;
        }
        ProductCategory subcategory = productCategoryRepository.findByIdAndActiveTrueAndDeletedAtIsNull(subcategoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Subcategory not found with id: " + subcategoryId));
        if (subcategory.getParent() == null || !subcategory.getParent().getId().equals(category.getId())) {
            throw new IllegalArgumentException("Subcategory does not belong to the given category");
        }
        return subcategory;
    }

    private void applyEditableFields(
            ProductDto dto,
            Product entity,
            Business business,
            ProductCategory category,
            ProductCategory subcategory,
            String normalizedSlug
    ) {
        entity.setBusiness(business);
        entity.setCategory(category);
        entity.setSubcategory(subcategory);
        entity.setBrandId(dto.getBrandId());
        entity.setUnitOfMeasureId(dto.getUnitOfMeasureId());
        entity.setProductTypeId(dto.getProductTypeId());
        entity.setTaxClassId(dto.getTaxClassId());
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        entity.setName(dto.getName().trim());
        entity.setSlug(normalizedSlug);
        entity.setDescription(dto.getDescription());
        entity.setStatus(
                dto.getStatus() != null && !dto.getStatus().isBlank()
                        ? dto.getStatus().trim()
                        : "ACTIVE"
        );
        entity.setVisible(dto.getVisible() != null ? dto.getVisible() : Boolean.TRUE);
        entity.setInventoryTrackingMode(normalize(dto.getInventoryTrackingMode()));
    }

    private ProductDto toDto(Product entity) {
        ProductDto dto = new ProductDto();
        dto.setId(entity.getId());
        dto.setBusinessId(entity.getBusiness() != null ? entity.getBusiness().getId() : null);
        dto.setCategoryId(entity.getCategory() != null ? entity.getCategory().getId() : null);
        dto.setSubcategoryId(entity.getSubcategory() != null ? entity.getSubcategory().getId() : null);
        dto.setBrandId(entity.getBrandId());
        dto.setUnitOfMeasureId(entity.getUnitOfMeasureId());
        dto.setProductTypeId(entity.getProductTypeId());
        dto.setTaxClassId(entity.getTaxClassId());
        dto.setName(entity.getName());
        dto.setSlug(entity.getSlug());
        dto.setDescription(entity.getDescription());
        dto.setStatus(entity.getStatus());
        dto.setVisible(entity.getVisible());
        dto.setInventoryTrackingMode(entity.getInventoryTrackingMode());
        dto.setComplianceStatus(entity.getComplianceStatus());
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
