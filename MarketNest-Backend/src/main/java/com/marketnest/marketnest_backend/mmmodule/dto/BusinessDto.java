package com.marketnest.marketnest_backend.mmmodule.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class BusinessDto {

    private Long id;

    @NotBlank(message = "Name is required")
    @Size(max = 255, message = "Name must be at most 255 characters")
    private String name;

    @Size(max = 10000, message = "Description must be at most 10000 characters")
    private String description;

    @Size(max = 255, message = "Logo URL must be at most 255 characters")
    private String logoUrl;

    @Size(max = 64, message = "Approval status must be at most 64 characters")
    private String approvalStatus;

    @Size(max = 64, message = "Business status must be at most 64 characters")
    private String businessStatus;

    @Size(min = 3, max = 3, message = "Currency code must be exactly 3 characters")
    private String currencyCode;

    @Positive(message = "Approved by user ID must be positive")
    private Long approvedByUserId;

    @Positive(message = "Jurisdiction ID must be positive")
    private Long jurisdictionId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;
}
