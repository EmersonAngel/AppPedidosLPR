package com.lapuertadelrisaralda.order.order;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record CustomerOrderResponse(
        Long id,
        String customerName,
        List<OrderItemResponse> items,
        BigDecimal total,
        OrderStatus status,
        OrderSource orderSource,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        OffsetDateTime createdAt
) {
    public static CustomerOrderResponse from(CustomerOrderEntity order) {
        return new CustomerOrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getItems().stream().map(OrderItemResponse::from).toList(),
                order.getTotal(),
                order.getStatus(),
                order.getOrderSource(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getCreatedAt()
        );
    }
}
