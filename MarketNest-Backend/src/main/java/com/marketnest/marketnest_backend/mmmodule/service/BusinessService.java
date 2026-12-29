package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.BusinessDto;
import com.marketnest.marketnest_backend.mmmodule.exception.ResourceNotFoundException;
import com.marketnest.marketnest_backend.mmmodule.model.Business;
import com.marketnest.marketnest_backend.mmmodule.repository.BusinessRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;

    public BusinessService(BusinessRepository businessRepository) {
        this.businessRepository = businessRepository;
    }

    @Transactional(readOnly = true)
    public Page<BusinessDto> fetchPage(int pageNum, int limit, String sortField) {
        return fetchPage(pageNum, limit, sortField, null);
    }

    @Transactional(readOnly = true)
    public Page<BusinessDto> fetchPage(int pageNum, int limit, String sortField, String search) {
        int safePage = Math.max(pageNum, 0);
        int safeLimit = limit < 1 ? 10 : Math.min(limit, 100);
        String safeSortField = (sortField == null || sortField.isBlank()) ? "id" : sortField.trim();
        Pageable pageable = PageRequest.of(safePage, safeLimit, Sort.by(safeSortField).ascending());

        String normalizedSearch = normalize(search);
        Page<Business> businessPage = normalizedSearch == null
                ? businessRepository.findByDeletedAtIsNull(pageable)
                : businessRepository.findByNameContainingIgnoreCaseAndDeletedAtIsNull(normalizedSearch, pageable);

        return businessPage.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public BusinessDto getById(Long id) {
        Business business = businessRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found with id: " + id));
        return toDto(business);
    }

    @Transactional
    public BusinessDto create(BusinessDto dto) {
        Business entity = new Business();
        applyEditableFields(dto, entity);
        entity.setApprovalStatus("PENDING");
        entity.setBusinessStatus("ACTIVE");
        Business saved = businessRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public BusinessDto update(Long id, BusinessDto dto) {
        Business entity = businessRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found with id: " + id));

        applyEditableFields(dto, entity);
        Business saved = businessRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        Business entity = businessRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found with id: " + id));
        entity.setDeletedAt(LocalDateTime.now());
        businessRepository.save(entity);
    }

    private void applyEditableFields(BusinessDto dto, Business entity) {
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        entity.setName(dto.getName().trim());
        entity.setDescription(dto.getDescription());
        entity.setLogoUrl(normalize(dto.getLogoUrl()));
        entity.setCurrencyCode(
                dto.getCurrencyCode() != null && !dto.getCurrencyCode().isBlank()
                        ? dto.getCurrencyCode().trim()
                        : "BDT"
        );
        entity.setApprovedByUserId(dto.getApprovedByUserId());
        entity.setJurisdictionId(dto.getJurisdictionId());
    }

    private BusinessDto toDto(Business entity) {
        BusinessDto dto = new BusinessDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setLogoUrl(entity.getLogoUrl());
        dto.setApprovalStatus(entity.getApprovalStatus());
        dto.setBusinessStatus(entity.getBusinessStatus());
        dto.setCurrencyCode(entity.getCurrencyCode());
        dto.setApprovedByUserId(entity.getApprovedByUserId());
        dto.setJurisdictionId(entity.getJurisdictionId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        dto.setDeletedAt(entity.getDeletedAt());
        return dto;
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
