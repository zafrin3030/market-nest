package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.Business;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BusinessRepository extends JpaRepository<Business, Long> {

    List<Business> findByDeletedAtIsNull();

    Page<Business> findByDeletedAtIsNull(Pageable pageable);

    List<Business> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name);

    Page<Business> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name, Pageable pageable);

    Optional<Business> findByIdAndDeletedAtIsNull(Long id);
}
