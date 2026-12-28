package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.Business;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BusinessRepository extends JpaRepository<Business, Long> {

    List<Business> findByDeletedAtIsNull();

    List<Business> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name);

    Optional<Business> findByIdAndDeletedAtIsNull(Long id);
}
