package com.shopsphere.productservice.repository;
import com.shopsphere.productservice.models.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;

/** save(), findById() and the rest come ready-made from JpaRepository. */
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
}
