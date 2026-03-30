package com.lapuertadelrisaralda.order.order;

import java.util.List;

public record CreateOrderRequest(
        String customerName,
        OrderSource orderSource,
        PaymentMethod paymentMethod,
        List<CreateOrderItemRequest> items
) {
}
