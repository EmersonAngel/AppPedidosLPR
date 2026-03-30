package com.lapuertadelrisaralda.catalog.product;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class ProductDataLoader {

    @Bean
    CommandLineRunner loadProducts(ProductRepository productRepository) {
        return args -> {
            if (productRepository.count() > 0) {
                return;
            }

            productRepository.saveAll(List.of(
                    new ProductEntity("Empanadas risaraldenses", "Empanadas artesanales de la casa", new BigDecimal("4500"), 25),
                    new ProductEntity("Chorizo artesanal", "Chorizo tradicional con arepa", new BigDecimal("12000"), 20),
                    new ProductEntity("Tamal especial", "Tamal de la casa con salsa", new BigDecimal("15000"), 18),
                    new ProductEntity("Jugo natural", "Bebida fria del dia", new BigDecimal("6000"), 0)
            ));
        };
    }
}

