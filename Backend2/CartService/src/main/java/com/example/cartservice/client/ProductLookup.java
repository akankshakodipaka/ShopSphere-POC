package com.example.cartservice.client;

import com.example.cartservice.exception.CartException;
import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Gets a product's name and price from the Product service:
 * GET {services.product.url}/v1/getProductById/{id}
 * Only id, name and price are read; any other fields in the answer are ignored.
 */
@Component
public class ProductLookup {

    public record ProductInfo(Long id, String name, BigDecimal price) {}

    private final RestClient rest;

    public ProductLookup(@Value("${services.product.url:http://localhost:8082}") String baseUrl,
                         @Value("${services.timeout-ms:3000}") int timeoutMs) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(timeoutMs);
        factory.setReadTimeout(timeoutMs);
        this.rest = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    public ProductInfo find(Long id) {
        try {
            ProductInfo p = rest.get().uri("/v1/getProductById/{id}", id).retrieve().body(ProductInfo.class);
            if (p == null || p.price() == null) {
                throw new CartException(HttpStatus.BAD_GATEWAY, "Product service sent an incomplete answer");
            }
            return p;
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                throw new CartException(HttpStatus.NOT_FOUND, "Product " + id + " not found");
            }
            throw new CartException(HttpStatus.BAD_GATEWAY, "Product service returned " + e.getStatusCode().value());
        } catch (ResourceAccessException e) {
            throw new CartException(HttpStatus.SERVICE_UNAVAILABLE, "Product service is not reachable");
        }
    }
}