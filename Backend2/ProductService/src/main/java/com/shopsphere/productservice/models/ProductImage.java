package com.shopsphere.productservice.models;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * The picture of one product, stored inside the database (table product_images).
 * The id is the product's id, so a product has at most one picture and saving again replaces it.
 * It is kept apart from the Product entity, so the existing Product code does not change.
 */
@Entity
@Table(name = "product_images")
public class ProductImage {

    @Id
    private Long productId;                  // same number as the product's id (not generated)

    @Column(nullable = false, length = 50)
    private String contentType;              // image/png, image/jpeg ...

    @Lob
    @Column(nullable = false, columnDefinition = "LONGBLOB")
    private byte[] data;                     // the picture itself

    private Instant updatedAt;

    protected ProductImage() { }             // needed by JPA

    public ProductImage(Long productId, String contentType, byte[] data) {
        this.productId = productId;
        this.contentType = contentType;
        this.data = data;
        this.updatedAt = Instant.now();
    }

    public Long getProductId() { return productId; }
    public String getContentType() { return contentType; }
    public byte[] getData() { return data; }
    public Instant getUpdatedAt() { return updatedAt; }
}