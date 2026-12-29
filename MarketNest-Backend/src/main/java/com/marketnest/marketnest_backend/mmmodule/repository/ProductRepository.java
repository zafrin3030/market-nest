package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByDeletedAtIsNull();

    Page<Product> findByDeletedAtIsNull(Pageable pageable);

    List<Product> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name);

    Page<Product> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name, Pageable pageable);

    Optional<Product> findByIdAndDeletedAtIsNull(Long id);

    List<Product> findByBusinessIdAndDeletedAtIsNull(Long businessId);

    List<Product> findByCategoryIdAndDeletedAtIsNull(Long categoryId);

    List<Product> findBySubcategoryIdAndDeletedAtIsNull(Long subcategoryId);

    List<Product> findByCategoryNameContainingIgnoreCaseAndDeletedAtIsNull(String categoryName);

    Page<Product> findByCategoryNameContainingIgnoreCaseAndDeletedAtIsNull(String categoryName, Pageable pageable);

    Page<Product> findByCategoryNameContainingIgnoreCaseAndNameContainingIgnoreCaseAndDeletedAtIsNull(
            String categoryName,
            String name,
            Pageable pageable
    );
}
