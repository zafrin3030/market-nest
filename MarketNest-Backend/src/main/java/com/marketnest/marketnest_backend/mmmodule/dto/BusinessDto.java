package com.marketnest.marketnest_backend.mmmodule.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class BusinessDto {

    private Long id;

    private String name;

    private String description;

    private String logoUrl;

    private String approvalStatus;

    private String businessStatus;

    private String currencyCode;

    private Long approvedByUserId;

    private Long jurisdictionId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;
}
