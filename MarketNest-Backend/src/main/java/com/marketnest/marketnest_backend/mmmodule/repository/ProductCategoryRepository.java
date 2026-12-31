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

    boolean existsBySlugAndActiveTrue(String slug);

    boolean existsBySlugAndIdNotAndActiveTrue(String slug, Long id);

    List<ProductCategory> findByDeletedAtIsNull();

    Page<ProductCategory> findByDeletedAtIsNull(Pageable pageable);

    List<ProductCategory> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name);

    Page<ProductCategory> findByNameContainingIgnoreCaseAndDeletedAtIsNull(String name, Pageable pageable);

    Optional<ProductCategory> findByIdAndDeletedAtIsNull(Long id);

    Optional<ProductCategory> findBySlugAndDeletedAtIsNull(String slug);

    boolean existsBySlugAndDeletedAtIsNull(String slug);

    boolean existsBySlugAndIdNotAndDeletedAtIsNull(String slug, Long id);

    // SRS: active is UI toggle, deletedAt is soft delete
    Page<ProductCategory> findByActiveTrueAndDeletedAtIsNull(Pageable pageable);

    Page<ProductCategory> findByNameContainingIgnoreCaseAndActiveTrueAndDeletedAtIsNull(String name, Pageable pageable);

    Optional<ProductCategory> findByIdAndActiveTrueAndDeletedAtIsNull(Long id);

    boolean existsBySlugAndActiveTrueAndDeletedAtIsNull(String slug);

    boolean existsBySlugAndIdNotAndActiveTrueAndDeletedAtIsNull(String slug, Long id);

    Optional<ProductCategory> findBySlugAndActiveTrueAndDeletedAtIsNull(String slug);

    List<ProductCategory> findByParentIdAndActiveTrueAndDeletedAtIsNull(Long parentId);

    List<ProductCategory> findByActiveTrueAndDeletedAtIsNullOrderBySortOrderAscNameAsc();
}
