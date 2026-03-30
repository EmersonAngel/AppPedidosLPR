package com.lapuertadelrisaralda.order.order;

public record CreateOrderItemRequest(
        Long productId,
        String productName,
        int quantity,
        String unitPrice
) {
}

