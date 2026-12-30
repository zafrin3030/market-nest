package com.marketnest.marketnest_backend.mmmodule.controller;

import com.marketnest.marketnest_backend.mmmodule.dto.BusinessDto;
import com.marketnest.marketnest_backend.mmmodule.service.BusinessService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/businesses")
public class BusinessController {

    private final BusinessService businessService;

    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    @GetMapping
    public ResponseEntity<Page<BusinessDto>> getAll(
            @RequestParam(required = false) Boolean promoted,
            @RequestParam(required = false) Boolean bestSelling,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String shopSlug,
            @RequestParam(required = false) Boolean bestDeal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortField
    ) {
        // promoted, bestSelling, category, shopSlug, and bestDeal are accepted for frontend compatibility and ignored.
        return ResponseEntity.ok(businessService.fetchPage(page, size, sortField, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusinessDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(businessService.getById(id));
    }

    @PostMapping
    public ResponseEntity<BusinessDto> create(@RequestBody BusinessDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(businessService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BusinessDto> update(@PathVariable Long id, @RequestBody BusinessDto dto) {
        return ResponseEntity.ok(businessService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        businessService.delete(id);
        return ResponseEntity.noContent().build();
    }
}