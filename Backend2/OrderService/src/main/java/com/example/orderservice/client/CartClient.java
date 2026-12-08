package com.example.orderservice.client;

import com.example.orderservice.Dto.Cart;
import com.example.orderservice.exception.OrderException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Calls the Cart service. The Cart service finds the cart from the X-User-Id header,
 * so every call here sends the id of the customer.
 */
@Component
public class CartClient {

    private static final String USER_HEADER = "X-User-Id";

    private final RestClient rest;

    public CartClient(@Value("${services.cart.url}") String baseUrl) {
        // build our own RestClient: no injected builder bean needed
        this.rest = RestClient.builder().baseUrl(baseUrl).build();
    }

    /** GET /v1/getCartDetails returns {"items":[{productId, productName, price, quantity, subtotal}], itemCount, total}. */
    public Cart getCart(Long userId) {
        try {
            return rest.get().uri("/v1/getCartDetails")
                    .header(USER_HEADER, String.valueOf(userId))
                    .retrieve()
                    .body(Cart.class);
        } catch (RestClientResponseException e) {
            throw new OrderException(HttpStatus.BAD_GATEWAY, "Cart service returned " + e.getStatusCode().value());
        } catch (ResourceAccessException e) {
            throw new OrderException(HttpStatus.SERVICE_UNAVAILABLE, "Cart service is not reachable");
        }
    }

    /** DELETE /v1/clearCart empties the cart of that customer. */
    public void clearCart(Long userId) {
        try {
            rest.delete().uri("/v1/clearCart")
                    .header(USER_HEADER, String.valueOf(userId))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw new OrderException(HttpStatus.BAD_GATEWAY, "Cart service returned " + e.getStatusCode().value());
        } catch (ResourceAccessException e) {
            throw new OrderException(HttpStatus.SERVICE_UNAVAILABLE, "Cart service is not reachable");
        }
    }
}