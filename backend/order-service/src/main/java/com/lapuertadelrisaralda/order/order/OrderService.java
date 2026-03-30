package com.lapuertadelrisaralda.order.order;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class OrderService {

    private final CustomerOrderRepository customerOrderRepository;
    private final CatalogClient catalogClient;

    public OrderService(CustomerOrderRepository customerOrderRepository, CatalogClient catalogClient) {
        this.customerOrderRepository = customerOrderRepository;
        this.catalogClient = catalogClient;
    }

    @Transactional(readOnly = true)
    public List<CustomerOrderResponse> findAll() {
        return customerOrderRepository.findAll().stream()
                .sorted(Comparator.comparing(CustomerOrderEntity::getCreatedAt).reversed())
                .map(CustomerOrderResponse::from)
                .toList();
    }

    @Transactional
    public CustomerOrderResponse create(CreateOrderRequest request) {
        validate(request);

        PaymentStatus paymentStatus = resolvePaymentStatus(request.orderSource(), request.paymentMethod());

        CustomerOrderEntity order = new CustomerOrderEntity(
                request.customerName().trim(),
                BigDecimal.ZERO,
                OrderStatus.PENDING,
                request.orderSource(),
                request.paymentMethod(),
                paymentStatus,
                OffsetDateTime.now()
        );

        BigDecimal total = BigDecimal.ZERO;
        for (CreateOrderItemRequest item : request.items()) {
            CatalogProductResponse reserved = catalogClient.reserveProduct(item.productId(), item.quantity());
            order.addItem(new OrderItemEntity(
                    reserved.id(),
                    reserved.name(),
                    item.quantity(),
                    reserved.price()
            ));
            total = total.add(reserved.price().multiply(BigDecimal.valueOf(item.quantity())));
        }

        order.setTotal(total);
        return CustomerOrderResponse.from(customerOrderRepository.save(order));
    }

    @Transactional
    public CustomerOrderResponse markDelivered(Long orderId) {
        CustomerOrderEntity order = customerOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Pedido no encontrado"));
        order.markDelivered();
        return CustomerOrderResponse.from(order);
    }

    @Transactional
    public CustomerOrderResponse confirmCashPayment(Long orderId) {
        CustomerOrderEntity order = customerOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Pedido no encontrado"));

        if (order.getPaymentMethod() != PaymentMethod.CASH) {
            throw new ResponseStatusException(BAD_REQUEST, "Solo se puede confirmar el pago en efectivo");
        }

        order.confirmPayment();
        return CustomerOrderResponse.from(order);
    }

    private void validate(CreateOrderRequest request) {
        if (request == null || request.customerName() == null || request.customerName().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "El nombre del cliente es obligatorio");
        }
        if (request.orderSource() == null) {
            throw new ResponseStatusException(BAD_REQUEST, "El origen del pedido es obligatorio");
        }
        if (request.paymentMethod() == null) {
            throw new ResponseStatusException(BAD_REQUEST, "La forma de pago es obligatoria");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "El pedido debe tener al menos un producto");
        }
        if (request.items().stream().anyMatch(item -> item.quantity() <= 0)) {
            throw new ResponseStatusException(BAD_REQUEST, "La cantidad debe ser mayor que cero");
        }
    }

    private PaymentStatus resolvePaymentStatus(OrderSource orderSource, PaymentMethod paymentMethod) {
        if (orderSource == OrderSource.ADMIN_DESK) {
            return PaymentStatus.CONFIRMED;
        }
        if (paymentMethod == PaymentMethod.CASH) {
            return PaymentStatus.PENDING_ADMIN_CONFIRMATION;
        }
        return PaymentStatus.PENDING_BANCOLOMBIA;
    }
}
