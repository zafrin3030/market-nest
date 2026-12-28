package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.ProductDto;
import com.marketnest.marketnest_backend.mmmodule.exception.ResourceNotFoundException;
import com.marketnest.marketnest_backend.mmmodule.model.Business;
import com.marketnest.marketnest_backend.mmmodule.model.Product;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import com.marketnest.marketnest_backend.mmmodule.repository.BusinessRepository;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductCategoryRepository;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class ProductService {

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
    public List<ProductDto> getAll(String search, String category) {
        String normalizedSearch = normalize(search);
        String normalizedCategory = normalize(category);

        List<Product> products;
        if (normalizedCategory != null) {
            products = productRepository.findByCategoryNameContainingIgnoreCaseAndDeletedAtIsNull(normalizedCategory);
            if (normalizedSearch != null) {
                String lowerSearch = normalizedSearch.toLowerCase(Locale.ROOT);
                products = products.stream()
                        .filter(p -> p.getName() != null && p.getName().toLowerCase(Locale.ROOT).contains(lowerSearch))
                        .toList();
            }
        } else if (normalizedSearch != null) {
            products = productRepository.findByNameContainingIgnoreCaseAndDeletedAtIsNull(normalizedSearch);
        } else {
            products = productRepository.findByDeletedAtIsNull();
        }

        return products.stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getById(Long id) {
        Product entity = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return toDto(entity);
    }

    @Transactional
    public ProductDto create(ProductDto dto) {
        Product entity = new Product();
        Business business = resolveBusiness(dto.getBusinessId());
        ProductCategory category = resolveCategory(dto.getCategoryId(), "Category");
        ProductCategory subcategory = resolveSubcategory(dto.getSubcategoryId());

        applyEditableFields(dto, entity, business, category, subcategory);
        entity.setComplianceStatus("PENDING");

        Product saved = productRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public ProductDto update(Long id, ProductDto dto) {
        Product entity = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        Business business = resolveBusiness(dto.getBusinessId());
        ProductCategory category = resolveCategory(dto.getCategoryId(), "Category");
        ProductCategory subcategory = resolveSubcategory(dto.getSubcategoryId());

        applyEditableFields(dto, entity, business, category, subcategory);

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

    private ProductCategory resolveCategory(Long categoryId, String label) {
        if (categoryId == null) {
            throw new IllegalArgumentException(label + " ID is required");
        }
        return productCategoryRepository.findByIdAndActiveTrue(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(label + " not found with id: " + categoryId));
    }

    private ProductCategory resolveSubcategory(Long subcategoryId) {
        if (subcategoryId == null) {
            return null;
        }
        return productCategoryRepository.findByIdAndActiveTrue(subcategoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Subcategory not found with id: " + subcategoryId));
    }

    private void applyEditableFields(
            ProductDto dto,
            Product entity,
            Business business,
            ProductCategory category,
            ProductCategory subcategory
    ) {
        entity.setBusiness(business);
        entity.setCategory(category);
        entity.setSubcategory(subcategory);
        entity.setBrandId(dto.getBrandId());
        entity.setUnitOfMeasureId(dto.getUnitOfMeasureId());
        entity.setProductTypeId(dto.getProductTypeId());
        entity.setTaxClassId(dto.getTaxClassId());
        entity.setName(dto.getName() != null ? dto.getName().trim() : null);
        entity.setSlug(normalize(dto.getSlug()));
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
