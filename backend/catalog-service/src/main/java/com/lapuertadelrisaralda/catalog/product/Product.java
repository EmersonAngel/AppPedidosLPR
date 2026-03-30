package com.lapuertadelrisaralda.catalog.product;

import java.math.BigDecimal;

public record Product(
        Long id,
        String name,
        String description,
        BigDecimal price,
        boolean available
) {
}

