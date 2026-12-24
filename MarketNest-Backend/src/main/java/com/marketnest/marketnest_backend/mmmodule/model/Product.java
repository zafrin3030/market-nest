package com.marketnest.marketnest_backend.mmmodule.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "products", uniqueConstraints = @UniqueConstraint(columnNames = {"business_id", "slug"}))
@Getter
@Setter
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "brand_id")
    private Long brandId;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(length = 64)
    private String slug;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "unit_of_measure_id")
    private Long unitOfMeasureId;

    @Column(nullable = false, length = 64)
    private String status = "ACTIVE";

    @Column(name = "is_visible", nullable = false)
    private Boolean isVisible = true;

    @Column(name = "product_type_id")
    private Long productTypeId;

    @Column(name = "tax_class_id")
    private Long taxClassId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Version
    private Integer version;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}