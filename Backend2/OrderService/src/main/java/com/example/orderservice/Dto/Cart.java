package com.example.orderservice.Dto;

import java.util.List;

/** The Cart service's answer to GET /cart: {"items":[{...}]} */
public record Cart(List<CartItem> items) {}