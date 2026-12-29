package com.marketnest.marketnest_backend.mmmodule.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class ProductDto {

    private Long id;

    private Long businessId;

    private Long categoryId;

    private Long subcategoryId;

    private Long brandId;

    private Long unitOfMeasureId;

    private Long productTypeId;

    private Long taxClassId;

    private String name;

    private String slug;

    private String description;

    private String status;

    private Boolean visible;

    private String inventoryTrackingMode;

    private String complianceStatus;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;

    @Getter
    @Setter
    public static class ProductTypeDto {
        private Long id;
        private String code;
        private String name;
        private String description;
        private Boolean digital;
        private Boolean bundle;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductVariantDto {
        private Long id;
        private Long productId;
        private Long unitOfMeasureId;
        private String sku;
        private String title;
        private String barcode;
        private BigDecimal price;
        private BigDecimal compareAtPrice;
        private BigDecimal costPrice;
        private BigDecimal weight;
        private String status;
        private Boolean defaultVariant;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime deletedAt;
    }

    @Getter
    @Setter
    public static class BrandDto {
        private Long id;
        private Long businessId;
        private String name;
        private String slug;
        private String description;
        private String logoUrl;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime deletedAt;
    }

    @Getter
    @Setter
    public static class UnitOfMeasureDto {
        private Long id;
        private String code;
        private String name;
        private String symbol;
        private String uomType;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductUomConversionDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private Long fromUomId;
        private Long toUomId;
        private BigDecimal conversionFactor;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductMediaDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private String mediaType;
        private String mediaUrl;
        private String altText;
        private Integer sortOrder;
        private Boolean primary;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductIdentifierDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private String identifierType;
        private String identifierValue;
        private Boolean primary;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class AttributeDefinitionDto {
        private Long id;
        private Long categoryId;
        private String code;
        private String name;
        private String dataType;
        private Boolean filterable;
        private Boolean variantAxis;
        private Boolean required;
        private Integer sortOrder;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class AttributeOptionDto {
        private Long id;
        private Long attributeDefinitionId;
        private String code;
        private String label;
        private Integer sortOrder;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductAttributeValueDto {
        private Long id;
        private Long productId;
        private Long attributeDefinitionId;
        private Long attributeOptionId;
        private String valueText;
        private BigDecimal valueNumber;
        private Boolean valueBoolean;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class VariantAttributeValueDto {
        private Long id;
        private Long variantId;
        private Long attributeDefinitionId;
        private Long attributeOptionId;
        private String valueText;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class BundleComponentDto {
        private Long id;
        private Long bundleProductId;
        private Long componentProductId;
        private Long componentVariantId;
        private Long unitOfMeasureId;
        private BigDecimal quantity;
        private Integer sortOrder;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class DigitalProductAssetDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private String fileName;
        private String fileUrl;
        private String mimeType;
        private Long fileSizeBytes;
        private Integer maxDownloads;
        private Integer expiryDays;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Getter
    @Setter
    public static class ProductComplianceApprovalDto {
        private Long id;
        private Long productId;
        private Long jurisdictionId;
        private Long reviewedByUserId;
        private String status;
        private String notes;
        private LocalDateTime reviewedAt;
        private LocalDateTime expiresAt;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
