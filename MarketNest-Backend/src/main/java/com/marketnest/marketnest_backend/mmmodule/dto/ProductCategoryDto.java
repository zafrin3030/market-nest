package com.marketnest.marketnest_backend.mmmodule.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ProductCategoryDto {

    private Long id;

    @Positive(message = "Parent category ID must be positive")
    private Long parentId;

    @NotBlank(message = "Name is required")
    @Size(max = 255, message = "Name must be at most 255 characters")
    private String name;

    @Size(max = 64, message = "Slug must be at most 64 characters")
    private String slug;

    @PositiveOrZero(message = "Sort order must be zero or greater")
    private Integer sortOrder;

    private Boolean active;

    @Size(max = 255, message = "Image URL must be at most 255 characters")
    private String imageUrl;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
