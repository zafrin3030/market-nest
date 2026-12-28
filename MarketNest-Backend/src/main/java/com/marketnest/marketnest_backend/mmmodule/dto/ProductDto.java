package com.marketnest.marketnest_backend.mmmodule.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ProductDto {

    private Long id;

    @NotNull(message = "Business ID is required")
    @Positive(message = "Business ID must be positive")
    private Long businessId;

    @NotNull(message = "Category ID is required")
    @Positive(message = "Category ID must be positive")
    private Long categoryId;

    @Positive(message = "Subcategory ID must be positive")
    private Long subcategoryId;

    @Positive(message = "Brand ID must be positive")
    private Long brandId;

    @Positive(message = "Unit of measure ID must be positive")
    private Long unitOfMeasureId;

    @Positive(message = "Product type ID must be positive")
    private Long productTypeId;

    @Positive(message = "Tax class ID must be positive")
    private Long taxClassId;

    @NotBlank(message = "Name is required")
    @Size(max = 255, message = "Name must be at most 255 characters")
    private String name;

    @Size(max = 64, message = "Slug must be at most 64 characters")
    private String slug;

    @Size(max = 10000, message = "Description must be at most 10000 characters")
    private String description;

    @Size(max = 64, message = "Status must be at most 64 characters")
    private String status;

    private Boolean visible;

    @Size(max = 255, message = "Inventory tracking mode must be at most 255 characters")
    private String inventoryTrackingMode;

    @Size(max = 255, message = "Compliance status must be at most 255 characters")
    private String complianceStatus;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;
}
