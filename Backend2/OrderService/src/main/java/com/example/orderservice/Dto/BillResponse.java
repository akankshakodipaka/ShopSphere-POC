package com.example.orderservice.Dto;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * The bill shown to the customer.
 * For a preview (before ordering) billNo is "PREVIEW" and orderId, orderStatus and the shipping fields are null.
 */
public record BillResponse(
        String billNo,
        Long orderId,
        String orderStatus,
        Instant billDate,
        String shippingName,
        String shippingAddress,
        String phone,
        List<BillLine> lines,
        int itemCount,          // total number of units, e.g. 2 headphones + 1 shirt = 3
        BigDecimal total,       // sum of all line totals: the amount to pay
        String message) {}