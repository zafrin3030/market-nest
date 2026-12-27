package com.marketnest.marketnest_backend.mmmodule.dto;

import com.marketnest.marketnest_backend.mmmodule.model.Business;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class BusinessDto {

    @NotBlank
    @Size(max = 255)
    private String name;

    private String description;

    @Size(max = 255)
    private String logoUrl;

    @Size(max = 64)
    private String approvalStatus = "PENDING";

    @Size(max = 64)
    private String businessStatus = "ACTIVE";

    @Size(min = 3, max = 3)
    private String currencyCode = "BDT";

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static BusinessDto from(Business entity) {
        if (entity == null) {
            return null;
        }
        BusinessDto dto = new BusinessDto();
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setLogoUrl(entity.getLogoUrl());
        dto.setApprovalStatus(entity.getApprovalStatus());
        dto.setBusinessStatus(entity.getBusinessStatus());
        dto.setCurrencyCode(entity.getCurrencyCode());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    public Business toEntity() {
        Business entity = new Business();
        applyTo(entity);
        if (createdAt != null) {
            entity.setCreatedAt(createdAt);
        }
        if (updatedAt != null) {
            entity.setUpdatedAt(updatedAt);
        }
        return entity;
    }

    public void applyTo(Business entity) {
        if (entity == null) {
            return;
        }
        entity.setName(name);
        entity.setDescription(description);
        entity.setLogoUrl(logoUrl);
        entity.setApprovalStatus(approvalStatus != null && !approvalStatus.isBlank() ? approvalStatus : "PENDING");
        entity.setBusinessStatus(businessStatus != null && !businessStatus.isBlank() ? businessStatus : "ACTIVE");
        entity.setCurrencyCode(currencyCode != null && !currencyCode.isBlank() ? currencyCode : "BDT");
    }
}
