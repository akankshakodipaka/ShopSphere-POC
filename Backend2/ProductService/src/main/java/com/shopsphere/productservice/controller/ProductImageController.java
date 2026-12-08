package com.shopsphere.productservice.controller;
import java.io.IOException;
import java.time.Duration;
import java.util.Map;

import com.shopsphere.productservice.service.ProductImageService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Upload a product picture (admin) and show it (anyone). Same /v1 prefix as the other controllers. */
@RestController
@RequestMapping("/v1")
public class ProductImageController {

    private static final String ADMIN = "hasAnyRole('ADMIN','SUPER_ADMIN')";

    private final ProductImageService service;

    public ProductImageController(ProductImageService service) {
        this.service = service;
    }

    // POST /v1/uploadProductImage/5   form-data: file=<the picture>   -> 204, or 400 {"error":"..."}
    @PostMapping(value = "/uploadProductImage/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(ADMIN)
    public ResponseEntity<?> upload(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            service.save(id, file);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Could not read the file"));
        }
    }

    // GET /v1/getProductImage/5  -> the picture bytes; the browser shows them in <img src="...">
    @GetMapping("/getProductImage/{id}")
    public ResponseEntity<byte[]> get(@PathVariable Long id) {
        return service.find(id)
                .map(img -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(img.getContentType()))
                        .cacheControl(CacheControl.maxAge(Duration.ofHours(1)))
                        .header("X-Content-Type-Options", "nosniff")
                        .body(img.getData()))
                .orElse(ResponseEntity.notFound().build());
    }
}