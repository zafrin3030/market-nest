package com.marketnest.marketnest_backend.mmmodule.repository;

import com.marketnest.marketnest_backend.mmmodule.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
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

    boolean existsBySlugAndDeletedAtIsNull(String slug);

    boolean existsBySlugAndIdNotAndDeletedAtIsNull(String slug, Long id);

    // Excludes soft-deleted products, businesses, and categories while applying optional filters
    @Query(
            value = "SELECT p FROM Product p " +
                    "WHERE p.deletedAt IS NULL " +
                    "AND p.business.deletedAt IS NULL " +
                    "AND p.category.deletedAt IS NULL " +
                    "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                    "AND (:category IS NULL OR LOWER(p.category.name) LIKE LOWER(CONCAT('%', :category, '%'))) " +
                    "AND (:hasCategoryIds = false OR p.category.id IN :categoryIds OR p.subcategory.id IN :categoryIds) " +
                    "AND (:businessId IS NULL OR p.business.id = :businessId) " +
                    "AND (:visible IS NULL OR p.visible = :visible)",
            countQuery = "SELECT COUNT(p) FROM Product p " +
                    "WHERE p.deletedAt IS NULL " +
                    "AND p.business.deletedAt IS NULL " +
                    "AND p.category.deletedAt IS NULL " +
                    "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                    "AND (:category IS NULL OR LOWER(p.category.name) LIKE LOWER(CONCAT('%', :category, '%'))) " +
                    "AND (:hasCategoryIds = false OR p.category.id IN :categoryIds OR p.subcategory.id IN :categoryIds) " +
                    "AND (:businessId IS NULL OR p.business.id = :businessId) " +
                    "AND (:visible IS NULL OR p.visible = :visible)"
    )
    Page<Product> searchProducts(
            @Param("search") String search,
            @Param("category") String category,
            @Param("categoryIds") Collection<Long> categoryIds,
            @Param("hasCategoryIds") boolean hasCategoryIds,
            @Param("businessId") Long businessId,
            @Param("visible") Boolean visible,
            Pageable pageable
    );
}
