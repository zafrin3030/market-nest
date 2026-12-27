package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {
}
