package com.example.orderservice.service;

import com.example.orderservice.Dto.BillLine;
import com.example.orderservice.Dto.BillResponse;
import com.example.orderservice.Dto.Cart;
import com.example.orderservice.Dto.ItemRequest;
import com.example.orderservice.Dto.ItemResponse;
import com.example.orderservice.Dto.OrderResponse;
import com.example.orderservice.Dto.PayRequest;
import com.example.orderservice.Dto.PlaceOrderRequest;
import com.example.orderservice.client.CartClient;
import com.example.orderservice.exception.OrderException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * The "payment" step of the shop, kept inside the Order service. There is no payment gateway:
 * paying means reading the cart, working out the total, placing the order and showing the bill.
 *
 * The real work of saving the order stays in OrderService, so none of that logic is repeated here.
 */
@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final CartClient carts;
    private final OrderService orders;

    public PaymentService(CartClient carts, OrderService orders) {
        this.carts = carts;
        this.orders = orders;
    }

    // ---------- 1. preview: the bill for what is in the cart now ----------

    /** Nothing is saved or changed. The customer just sees what they would pay. */
    public BillResponse previewFromCart(Long userId) {
        Cart cart = readCart(userId);
        List<BillLine> lines = cart.items().stream()
                .map(i -> line(i.productId(), i.productName(), i.price(), i.quantity()))
                .toList();
        return new BillResponse("PREVIEW", null, null, Instant.now(), null, null, null,
                lines, countUnits(lines), sum(lines),
                "This is a preview. Pay to place the order.");
    }

    // ---------- 2. pay: place the order from the cart and return its bill ----------

    /** Reads the cart, saves an order from it, empties the cart, and returns the bill. */
    public BillResponse placeAndBill(PayRequest request) {
        Cart cart = readCart(request.userId());

        // turn the cart lines into the order items OrderService already understands
        List<ItemRequest> items = cart.items().stream()
                .map(i -> new ItemRequest(i.productId(), i.productName(), i.price(), i.quantity()))
                .toList();
        PlaceOrderRequest order = new PlaceOrderRequest(request.userId(), request.shippingName(),
                request.shippingAddress(), request.phone(), items);

        OrderResponse placed = orders.placeOrder(order);

        // the order is saved, so a failure here must not undo it: log it and carry on
        try {
            carts.clearCart(request.userId());
        } catch (RuntimeException e) {
            log.warn("Order {} placed but the cart could not be cleared: {}", placed.id(), e.getMessage());
        }
        return fromOrder(placed, "Order placed successfully. Thank you for shopping with ShopSphere!");
    }

    // ---------- 3. the bill of an order that already exists ----------

    public BillResponse forOrder(Long orderId) {
        OrderResponse order = orders.getOrder(orderId);
        return fromOrder(order, "Bill for your order.");
    }

    // ---------- helpers ----------

    // the cart from the Cart service; an empty cart cannot be billed
    private Cart readCart(Long userId) {
        Cart cart = carts.getCart(userId);
        if (cart == null || cart.items() == null || cart.items().isEmpty()) {
            throw new OrderException(HttpStatus.BAD_REQUEST, "Cart is empty");
        }
        return cart;
    }

    // turns a saved order into a bill
    private BillResponse fromOrder(OrderResponse o, String message) {
        List<BillLine> lines = o.items().stream().map(this::line).toList();
        return new BillResponse(billNo(o.id()), o.id(), String.valueOf(o.status()), o.createdAt(),
                o.shippingName(), o.shippingAddress(), o.phone(),
                lines, countUnits(lines), sum(lines), message);
    }

    private BillLine line(ItemResponse i) {
        return line(i.productId(), i.productName(), i.price(), i.quantity());
    }

    // line total = unit price x quantity, always with 2 decimals
    private BillLine line(Long productId, String name, BigDecimal unitPrice, int quantity) {
        BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
        return new BillLine(productId, name, unitPrice, quantity, lineTotal);
    }

    // the amount to pay: all line totals added up
    private BigDecimal sum(List<BillLine> lines) {
        return lines.stream().map(BillLine::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }

    // how many units in total: 2 headphones + 1 shirt = 3
    private int countUnits(List<BillLine> lines) {
        return lines.stream().mapToInt(BillLine::quantity).sum();
    }

    // order 42 -> BILL-000042
    private String billNo(Long orderId) {
        return String.format("BILL-%06d", orderId);
    }
}