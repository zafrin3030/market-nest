package com.marketnest.marketnest_backend.mmmodule.dto;

import com.marketnest.marketnest_backend.mmmodule.model.Product;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ProductDto {

    @NotBlank
    @Size(max = 255)
    private String name;

    @NotBlank
    @Size(max = 64)
    private String slug;

    private String description;

    @Size(max = 64)
    private String status = "ACTIVE";

    private Boolean visible = true;

    @Size(max = 255)
    private String inventoryTrackingMode;

    @Size(max = 255)
    private String complianceStatus;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static ProductDto from(Product entity) {
        if (entity == null) {
            return null;
        }
        ProductDto dto = new ProductDto();
        dto.setName(entity.getName());
        dto.setSlug(entity.getSlug());
        dto.setDescription(entity.getDescription());
        dto.setStatus(entity.getStatus());
        dto.setVisible(entity.getVisible());
        dto.setInventoryTrackingMode(entity.getInventoryTrackingMode());
        dto.setComplianceStatus(entity.getComplianceStatus());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    public Product toEntity() {
        Product entity = new Product();
        applyTo(entity);
        if (createdAt != null) {
            entity.setCreatedAt(createdAt);
        }
        if (updatedAt != null) {
            entity.setUpdatedAt(updatedAt);
        }
        return entity;
    }

    public void applyTo(Product entity) {
        if (entity == null) {
            return;
        }
        entity.setName(name);
        entity.setSlug(slug);
        entity.setDescription(description);
        entity.setStatus(status != null && !status.isBlank() ? status : "ACTIVE");
        entity.setVisible(visible != null ? visible : true);
        entity.setInventoryTrackingMode(inventoryTrackingMode);
        entity.setComplianceStatus(complianceStatus);
    }
}
