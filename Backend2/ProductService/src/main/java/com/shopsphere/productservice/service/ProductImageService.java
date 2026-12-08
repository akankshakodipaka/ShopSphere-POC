package com.shopsphere.productservice.service;
import java.io.IOException;
import java.util.Optional;

import com.shopsphere.productservice.models.ProductImage;
import com.shopsphere.productservice.repository.ProductImageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/** Checks an uploaded picture and stores or reads it. Bad input throws IllegalArgumentException (the controller answers 400). */
@Service
public class ProductImageService {

    // Keep in step with spring.servlet.multipart.max-file-size and with MAX_BYTES in admin-products.js
    private static final long MAX_BYTES = 2L * 1024 * 1024;

    private final ProductImageRepository repository;

    public ProductImageService(ProductImageRepository repository) {
        this.repository = repository;
    }

    /** Saves the picture for this product. A second upload replaces the first. */
    @Transactional
    public void save(Long productId, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please choose an image file");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Image is too big. Maximum size is 2 MB");
        }
        byte[] bytes = file.getBytes();

        // The type sent by the browser can be faked, so look at the first bytes of the file itself
        String type = detectType(bytes);
        if (type == null) {
            throw new IllegalArgumentException("Only PNG, JPG, WEBP or GIF images are allowed");
        }
        repository.save(new ProductImage(productId, type, bytes));
    }

    @Transactional(readOnly = true)
    public Optional<ProductImage> find(Long productId) {
        return repository.findById(productId);
    }

    // Every image format starts with a known "signature"
    private static String detectType(byte[] b) {
        if (b.length < 12) return null;
        if ((b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "image/jpeg";
        if ((b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "image/png";
        if (b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') return "image/gif";
        if (b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "image/webp";
        return null;
    }
}
