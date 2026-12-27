package com.marketnest.marketnest_backend.mmmodule.service;

import com.marketnest.marketnest_backend.mmmodule.dto.ProductCategoryDto;
import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import com.marketnest.marketnest_backend.mmmodule.repository.ProductCategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductCategoryService {

    private final ProductCategoryRepository productCategoryRepository;

    public ProductCategoryService(ProductCategoryRepository productCategoryRepository) {
        this.productCategoryRepository = productCategoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductCategoryDto> getAll() {
        return productCategoryRepository.findAll().stream()
                .map(ProductCategoryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductCategoryDto getById(Long id) {
        ProductCategory category = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ProductCategory not found: " + id));
        return ProductCategoryDto.from(category);
    }

    @Transactional
    public ProductCategoryDto create(ProductCategoryDto dto) {
        ProductCategory saved = productCategoryRepository.save(dto.toEntity());
        return ProductCategoryDto.from(saved);
    }

    @Transactional
    public ProductCategoryDto update(Long id, ProductCategoryDto dto) {
        ProductCategory entity = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ProductCategory not found: " + id));
        dto.applyTo(entity);
        ProductCategory saved = productCategoryRepository.save(entity);
        return ProductCategoryDto.from(saved);
    }

    @Transactional
    public void delete(Long id) {
        ProductCategory entity = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ProductCategory not found: " + id));
        productCategoryRepository.delete(entity);
    }
}
