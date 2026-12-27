package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.BusinessDto;
import com.marketnest.marketnest_backend.mmmodule.model.Business;
import com.marketnest.marketnest_backend.mmmodule.repository.BusinessRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;

    public BusinessService(BusinessRepository businessRepository) {
        this.businessRepository = businessRepository;
    }

    @Transactional(readOnly = true)
    public List<BusinessDto> getAll() {
        return businessRepository.findAll().stream()
                .map(BusinessDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BusinessDto getById(Long id) {
        Business business = businessRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Business not found: " + id));
        return BusinessDto.from(business);
    }

    @Transactional
    public BusinessDto create(BusinessDto dto) {
        Business saved = businessRepository.save(dto.toEntity());
        return BusinessDto.from(saved);
    }

    @Transactional
    public BusinessDto update(Long id, BusinessDto dto) {
        Business entity = businessRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Business not found: " + id));
        dto.applyTo(entity);
        Business saved = businessRepository.save(entity);
        return BusinessDto.from(saved);
    }

    @Transactional
    public void delete(Long id) {
        Business entity = businessRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Business not found: " + id));
        businessRepository.delete(entity);
    }
}
