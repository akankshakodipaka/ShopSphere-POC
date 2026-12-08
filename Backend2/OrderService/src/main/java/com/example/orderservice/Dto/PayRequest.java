package com.example.orderservice.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** Body of POST /orders/pay. The items are not here: they come from the customer's cart. */
public record PayRequest(
        @NotNull Long userId,
        @NotBlank String shippingName,
        @NotBlank String shippingAddress,
        @NotBlank String phone) {}