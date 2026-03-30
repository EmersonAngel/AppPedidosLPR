package com.lapuertadelrisaralda.order.order;

import java.math.BigDecimal;

public record CatalogProductResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        int stockQuantity,
        boolean available
) {
}

