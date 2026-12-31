package com.marketnest.marketnest_backend.mmmodule.controller;

import com.marketnest.marketnest_backend.mmmodule.dto.CategoryTreeDto;
import com.marketnest.marketnest_backend.mmmodule.dto.ProductCategoryDto;
import com.marketnest.marketnest_backend.mmmodule.service.ProductCategoryService;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/product-categories")
public class ProductCategoryController {

    private final ProductCategoryService productCategoryService;

    public ProductCategoryController(ProductCategoryService productCategoryService) {
        this.productCategoryService = productCategoryService;
    }

    @GetMapping
    public ResponseEntity<Page<ProductCategoryDto>> getAll(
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
        return ResponseEntity.ok(productCategoryService.fetchPage(page, size, sortField, search));
    }

    @GetMapping("/tree")
    public ResponseEntity<List<CategoryTreeDto>> getTree() {
        return ResponseEntity.ok(productCategoryService.getTree());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductCategoryDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productCategoryService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ProductCategoryDto> create(@RequestBody ProductCategoryDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productCategoryService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductCategoryDto> update(@PathVariable Long id, @RequestBody ProductCategoryDto dto) {
        return ResponseEntity.ok(productCategoryService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productCategoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
