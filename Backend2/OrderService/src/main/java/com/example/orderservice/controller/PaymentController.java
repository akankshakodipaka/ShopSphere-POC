package com.example.orderservice.controller;

import com.example.orderservice.Dto.BillResponse;
import com.example.orderservice.Dto.PayRequest;
import com.example.orderservice.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Bill and pay. Shares the /v1 prefix with OrderController. */
@RestController
@RequestMapping("/v1")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    // GET /v1/getBillOfUser : the bill for what is in the customer's cart. Nothing is saved.
    // The X-User-Id header (the logged-in customer's id) is used to find the cart in the Cart service.
    @GetMapping("/getBillOfUser")
    public BillResponse preview(@RequestHeader("X-User-Id") Long userId) {
        return service.previewFromCart(userId);
    }

    // POST /v1/CreatesBill : places the order from the cart and returns the bill (201)
    // body: {"userId":7,"shippingName":"Asha K","shippingAddress":"12 MG Road","phone":"9876543210"}
    @PostMapping("/CreatesBill")
    @ResponseStatus(HttpStatus.CREATED)
    public BillResponse pay(@Valid @RequestBody PayRequest request) {
        return service.placeAndBill(request);
    }

    // GET /v1/getBillById/5 : the bill of an order that already exists
    @GetMapping("/getBillById/{id}")
    public BillResponse bill(@PathVariable Long id) {
        return service.forOrder(id);
    }
}