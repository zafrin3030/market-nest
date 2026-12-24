package com.marketnest.marketnest_backend.mmmodule.dto;

import com.marketnest.marketnest_backend.mmmodule.model.Business;
import com.marketnest.marketnest_backend.mmmodule.model.Product;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

public class MmModuleDto {

    @Getter
    @Setter
    public static class BusinessDto {
        private Long id;

        private String name;

        private String description;
        private String logoUrl;
        private String approvalStatus;
        private String businessStatus;
        private String currencyCode;
        private LocalDateTime createdAt;

        public static BusinessDto from(Business b) {
            BusinessDto dto = new BusinessDto();
            dto.setId(b.getId());
            dto.setName(b.getName());
            dto.setDescription(b.getDescription());
            dto.setLogoUrl(b.getLogoUrl());
            dto.setApprovalStatus(b.getApprovalStatus());
            dto.setBusinessStatus(b.getBusinessStatus());
            dto.setCurrencyCode(b.getCurrencyCode());
            dto.setCreatedAt(b.getCreatedAt());
            return dto;
        }
    }

    @Getter
    @Setter
    public static class ProductCategoryDto {
        private Long id;
        private Long parentId;

        private String name;

        private String slug;
        private Integer sortOrder;
        private Boolean isActive;
        private String imageUrl;

        public static ProductCategoryDto from(ProductCategory c) {
            ProductCategoryDto dto = new ProductCategoryDto();
            dto.setId(c.getId());
            dto.setName(c.getName());
            dto.setSlug(c.getSlug());
            dto.setSortOrder(c.getSortOrder());
            dto.setIsActive(c.getIsActive());
            dto.setImageUrl(c.getImageUrl());
            return dto;
        }
    }

    @Getter
    @Setter
    public static class ProductDto {
        private Long id;

        private Long businessId;
        private String businessName;

        private Long categoryId;
        private String categoryName;

        private Long brandId;

        private String name;

        private String slug;
        private String description;
        private Long unitOfMeasureId;
        private String status;
        private Boolean isVisible;
        private LocalDateTime createdAt;

        public static ProductDto from(Product p) {
            ProductDto dto = new ProductDto();
            dto.setId(p.getId());
            dto.setBrandId(p.getBrandId());
            dto.setName(p.getName());
            dto.setSlug(p.getSlug());
            dto.setDescription(p.getDescription());
            dto.setUnitOfMeasureId(p.getUnitOfMeasureId());
            dto.setStatus(p.getStatus());
            dto.setIsVisible(p.getIsVisible());
            dto.setCreatedAt(p.getCreatedAt());
            return dto;
        }
    }
}