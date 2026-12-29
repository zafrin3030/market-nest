package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {

    List<ProductCategory> findByActiveTrue();

    Page<ProductCategory> findByActiveTrue(Pageable pageable);

    List<ProductCategory> findByNameContainingIgnoreCaseAndActiveTrue(String name);

    Page<ProductCategory> findByNameContainingIgnoreCaseAndActiveTrue(String name, Pageable pageable);

    Optional<ProductCategory> findByIdAndActiveTrue(Long id);

    List<ProductCategory> findByParentIdAndActiveTrue(Long parentId);
}
