package com.marketnest.marketnest_backend.mmmodule.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ProductCategoryDto {

    private Long id;

    private Long parentId;

    private String name;

    private String slug;

    private Integer sortOrder;

    private Boolean active;

    private String imageUrl;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;
}