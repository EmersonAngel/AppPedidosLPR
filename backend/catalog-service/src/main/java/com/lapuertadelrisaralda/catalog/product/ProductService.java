package com.lapuertadelrisaralda.catalog.product;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductResponse> findAll() {
        return productRepository.findAll().stream()
                .map(ProductResponse::from)
                .toList();
    }

    public ProductResponse findById(Long id) {
        ProductEntity product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));
        return ProductResponse.from(product);
    }

    @Transactional
    public ProductResponse reserve(Long id, int quantity) {
        if (quantity <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "La cantidad debe ser mayor que cero");
        }

        ProductEntity product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));

        if (product.getStockQuantity() < quantity) {
            throw new ResponseStatusException(BAD_REQUEST, "No hay stock suficiente para " + product.getName());
        }

        product.reserve(quantity);
        return ProductResponse.from(product);
    }
}

