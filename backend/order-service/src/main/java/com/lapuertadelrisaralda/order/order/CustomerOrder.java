package com.lapuertadelrisaralda.order.order;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record CustomerOrder(
        Long id,
        String customerName,
        List<OrderItem> items,
        BigDecimal total,
        OrderStatus status,
        OffsetDateTime createdAt
) {
}

