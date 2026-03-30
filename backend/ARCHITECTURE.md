# Arquitectura inicial

## Dominio

La aplicacion esta dividida en dos microservicios para mantener responsabilidades claras:

- `catalog-service`: productos, precios y disponibilidad.
- `order-service`: pedidos, cliente y estado de entrega.

## Evolucion recomendada

Cuando el flujo principal este estable, se recomienda:

1. mover persistencia a PostgreSQL con Spring Data JPA
2. exponer un API Gateway para el frontend
3. agregar autenticacion para administrador
4. integrar proveedor de pagos
5. incorporar eventos para inventario y pagos

## Bases de datos

Cada microservicio trabaja con su propia base de datos:

- `catalog_db`
- `order_db`

`order-service` consulta a `catalog-service` para reservar stock antes de aceptar un pedido.
