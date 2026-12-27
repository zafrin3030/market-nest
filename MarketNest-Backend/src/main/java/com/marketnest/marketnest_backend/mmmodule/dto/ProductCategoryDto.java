package com.marketnest.marketnest_backend.mmmodule.dto;

import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ProductCategoryDto {

    @NotBlank
    @Size(max = 255)
    private String name;

    @NotBlank
    @Size(max = 64)
    private String slug;

    private Integer sortOrder = 0;

    private Boolean active = true;

    @Size(max = 255)
    private String imageUrl;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static ProductCategoryDto from(ProductCategory entity) {
        if (entity == null) {
            return null;
        }
        ProductCategoryDto dto = new ProductCategoryDto();
        dto.setName(entity.getName());
        dto.setSlug(entity.getSlug());
        dto.setSortOrder(entity.getSortOrder());
        dto.setActive(entity.getActive());
        dto.setImageUrl(entity.getImageUrl());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    public ProductCategory toEntity() {
        ProductCategory entity = new ProductCategory();
        applyTo(entity);
        if (createdAt != null) {
            entity.setCreatedAt(createdAt);
        }
        if (updatedAt != null) {
            entity.setUpdatedAt(updatedAt);
        }
        return entity;
    }

    public void applyTo(ProductCategory entity) {
        if (entity == null) {
            return;
        }
        entity.setName(name);
        entity.setSlug(slug);
        entity.setSortOrder(sortOrder != null ? sortOrder : 0);
        entity.setActive(active != null ? active : true);
        entity.setImageUrl(imageUrl);
    }
}
