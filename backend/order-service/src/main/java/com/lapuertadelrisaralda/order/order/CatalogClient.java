package com.lapuertadelrisaralda.order.order;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class CatalogClient {

    private final RestClient catalogRestClient;

    public CatalogClient(RestClient catalogRestClient) {
        this.catalogRestClient = catalogRestClient;
    }

    public CatalogProductResponse reserveProduct(Long productId, int quantity) {
        return catalogRestClient.post()
                .uri("/api/products/{id}/reserve", productId)
                .body(Map.of("quantity", quantity))
                .retrieve()
                .body(CatalogProductResponse.class);
    }
}

