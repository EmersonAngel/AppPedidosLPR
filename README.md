# La Puerta Del Risaralda

Monorepo base para una aplicacion de pedidos con:

- Backend en Java 21, Spring Boot y Maven
- Frontend en Angular
- Arquitectura de microservicios
- PostgreSQL como base de datos recomendada

## Estructura

- `backend/`: microservicios y configuracion del backend
- `frontend/`: interfaz web para clientes y administracion

## Servicios iniciales

- `catalog-service`: expone el menu y valida disponibilidad
- `order-service`: registra pedidos y permite marcarlos como entregados

## Flujo actual

1. El cliente ingresa su nombre.
2. Visualiza el catalogo disponible.
3. Crea un pedido con productos existentes.
4. El administrador ve pedidos pendientes.
5. El administrador puede cambiar el estado a `DELIVERED`.

## Stack recomendado para despliegue

- Frontend: Netlify o Vercel
- Backend: Render o Railway
- Base de datos: PostgreSQL administrado

GitHub Pages puede servir para publicar el frontend compilado, pero no para alojar los microservicios Java.

## Siguientes fases

- autenticacion para administrador
- API Gateway
- descubrimiento/configuracion centralizada si crece el numero de servicios
- integracion de pagos con Bancolombia
- notificaciones y reportes

## Ejecucion local

### 1. Levantar PostgreSQL

Desde [backend/docker-compose.yml](C:/Users/EMERSON/OneDrive/Documentos/Playground/backend/docker-compose.yml):

```bash
docker compose up -d
```

Esto crea dos bases:

- `catalog_db`
- `order_db`

### 2. Ejecutar microservicios

Abre en IntelliJ las clases principales:

- [CatalogServiceApplication.java](C:/Users/EMERSON/OneDrive/Documentos/Playground/backend/catalog-service/src/main/java/com/lapuertadelrisaralda/catalog/CatalogServiceApplication.java)
- [OrderServiceApplication.java](C:/Users/EMERSON/OneDrive/Documentos/Playground/backend/order-service/src/main/java/com/lapuertadelrisaralda/order/OrderServiceApplication.java)

Puertos:

- `catalog-service`: `8081`
- `order-service`: `8082`

Tambien puedes compilar desde terminal:

```bash
cd backend
mvn -DskipTests package
```

### 3. Ejecutar Angular

```bash
cd frontend
npm install
npm start
```

Angular queda disponible en `http://localhost:4200`.

## Endpoints iniciales

- `GET http://localhost:8081/api/products`
- `GET http://localhost:8081/api/products/{id}`
- `POST http://localhost:8081/api/products/{id}/reserve`
- `GET http://localhost:8082/api/orders`
- `POST http://localhost:8082/api/orders`
- `PATCH http://localhost:8082/api/orders/{id}/deliver`

## Docker

### Levantar toda la aplicacion

Desde [docker-compose.yml](C:/Users/EMERSON/OneDrive/Documentos/Playground/docker-compose.yml):

```bash
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:4200`
- Catalog service: `http://localhost:8081`
- Order service: `http://localhost:8082`
- PostgreSQL: `localhost:5433`

### Levantar solo catalog-service

Desde [backend/catalog-service/docker-compose.yml](C:/Users/EMERSON/OneDrive/Documentos/Playground/backend/catalog-service/docker-compose.yml):

```bash
docker compose -f backend/catalog-service/docker-compose.yml up --build
```

### Levantar order-service con sus dependencias

Desde [backend/order-service/docker-compose.yml](C:/Users/EMERSON/OneDrive/Documentos/Playground/backend/order-service/docker-compose.yml):

```bash
docker compose -f backend/order-service/docker-compose.yml up --build
```

## Como probar la aplicacion

### Prueba visual

1. Abre `http://localhost:4200`.
2. Escribe el nombre del cliente.
3. Agrega productos disponibles.
4. Confirma el pedido.
5. En la parte de administrador valida que el pedido aparezca en espera.
6. Marca el pedido como entregado.

### Probar catalogo por API

```bash
curl http://localhost:8081/api/products
```

### Crear un pedido por API

```bash
curl -X POST http://localhost:8082/api/orders ^
  -H "Content-Type: application/json" ^
  -d "{\"customerName\":\"Laura Gomez\",\"items\":[{\"productId\":1,\"quantity\":2},{\"productId\":2,\"quantity\":1}]}"
```

### Ver pedidos

```bash
curl http://localhost:8082/api/orders
```

### Marcar pedido como entregado

```bash
curl -X PATCH http://localhost:8082/api/orders/1/deliver
```
