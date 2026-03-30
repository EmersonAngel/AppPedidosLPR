package com.lapuertadelrisaralda.order.order;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<CustomerOrderResponse> findAll() {
        return orderService.findAll();
    }

    @PostMapping
    public CustomerOrderResponse create(@RequestBody CreateOrderRequest request) {
        return orderService.create(request);
    }

    @PatchMapping("/{orderId}/deliver")
    public CustomerOrderResponse markDelivered(@PathVariable("orderId") Long orderId) {
        return orderService.markDelivered(orderId);
    }

    @PatchMapping("/{orderId}/confirm-cash")
    public CustomerOrderResponse confirmCashPayment(@PathVariable("orderId") Long orderId) {
        return orderService.confirmCashPayment(orderId);
    }
}
