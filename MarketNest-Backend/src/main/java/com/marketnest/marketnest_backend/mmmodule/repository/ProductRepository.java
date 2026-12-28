package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByDeletedAtIsNull();

    List<Product> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name);

    Optional<Product> findByIdAndDeletedAtIsNull(Long id);

    List<Product> findByBusinessIdAndDeletedAtIsNull(Long businessId);

    List<Product> findByCategoryIdAndDeletedAtIsNull(Long categoryId);

    List<Product> findBySubcategoryIdAndDeletedAtIsNull(Long subcategoryId);

    List<Product> findByCategoryNameContainingIgnoreCaseAndDeletedAtIsNull(String categoryName);
}
