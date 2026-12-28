package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {

    List<ProductCategory> findByActiveTrue();

    List<ProductCategory> findByNameContainingIgnoreCaseAndActiveTrue(String name);

    Optional<ProductCategory> findByIdAndActiveTrue(Long id);

    List<ProductCategory> findByParentIdAndActiveTrue(Long parentId);
}
