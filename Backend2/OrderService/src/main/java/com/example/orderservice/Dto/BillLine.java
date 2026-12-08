package com.example.orderservice.Dto;
import java.math.BigDecimal;

/** One row of a bill: a product, its unit price, how many, and price x quantity. */
public record BillLine(Long productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {}
