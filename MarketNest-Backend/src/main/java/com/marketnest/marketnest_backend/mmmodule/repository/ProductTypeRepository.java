package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.ProductType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductTypeRepository extends JpaRepository<ProductType, Long> {
}
