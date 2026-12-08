package com.example.orderservice.Dto;

import java.math.BigDecimal;

/** One cart line, as the Cart service sends it. */
public record CartItem(Long productId, String productName, BigDecimal price, int quantity) {}
