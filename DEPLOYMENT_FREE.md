# Despliegue Gratis y Formal

Esta guia deja la aplicacion publicada en internet con:

- Frontend Angular en Vercel
- `catalog-service` en Render
- `order-service` en Render
- Una sola base de datos PostgreSQL gratis en Render o Supabase

## Arquitectura recomendada

- Frontend publico:
  - `https://tu-proyecto.vercel.app/cliente`
  - `https://tu-proyecto.vercel.app/admin`
- Catalog service:
  - `https://tu-catalog-service.onrender.com`
- Order service:
  - `https://tu-order-service.onrender.com`
- Base de datos:
  - una sola instancia PostgreSQL gratis

Nota:
- En produccion, ambos microservicios pueden usar la misma base de datos PostgreSQL.
- En este proyecto no hay choque de tablas entre `catalog-service` y `order-service`.

## 1. Subir el proyecto a GitHub

1. Crea un repositorio nuevo en GitHub.
2. Sube todo este proyecto.
3. Verifica que existan estas carpetas:
   - `backend/catalog-service`
   - `backend/order-service`
   - `frontend`

## 2. Crear PostgreSQL gratis

Puedes usar una de estas dos opciones:

- Render Postgres
- Supabase Postgres

Dato importante:
- Copia la URL JDBC o la cadena de conexion equivalente.
- Usaras la misma base para los dos microservicios.

## 3. Desplegar `catalog-service` en Render

1. Entra a Render.
2. Crea un nuevo `Web Service`.
3. Conecta tu repositorio de GitHub.
4. Configura:
   - Root directory: vacio
   - Build command:

```bash
mvn -pl backend/catalog-service -am -DskipTests package
```

   - Start command:

```bash
java -jar backend/catalog-service/target/catalog-service-0.0.1-SNAPSHOT.jar
```

5. Variables de entorno:
   - `DB_URL`
   - `DB_USERNAME`
   - `DB_PASSWORD`

6. Guarda la URL publica del servicio, por ejemplo:
   - `https://lpdr-catalog.onrender.com`

## 4. Desplegar `order-service` en Render

1. Crea otro `Web Service`.
2. Conecta el mismo repositorio.
3. Configura:
   - Root directory: vacio
   - Build command:

```bash
mvn -pl backend/order-service -am -DskipTests package
```

   - Start command:

```bash
java -jar backend/order-service/target/order-service-0.0.1-SNAPSHOT.jar
```

4. Variables de entorno:
   - `DB_URL`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `CATALOG_SERVICE_URL`

5. En `CATALOG_SERVICE_URL` pega la URL publica de `catalog-service`, por ejemplo:

```bash
https://lpdr-catalog.onrender.com
```

6. Guarda la URL publica de `order-service`, por ejemplo:
   - `https://lpdr-order.onrender.com`

## 5. Configurar el frontend para produccion

Antes de desplegar el frontend, edita este archivo:

- [app-config.js](C:/Users/EMERSON/OneDrive/Documentos/Playground/frontend/public/app-config.js)

Y reemplaza los valores vacios por tus URLs publicas:

```js
window.__appConfig = {
  catalogApiUrl: 'https://lpdr-catalog.onrender.com/api',
  orderApiUrl: 'https://lpdr-order.onrender.com/api/orders'
};
```

## 6. Desplegar frontend en Vercel

1. Entra a Vercel.
2. Importa el repositorio.
3. Cuando te pregunte configuracion del proyecto, usa:
   - Framework preset: Angular
   - Root directory: `frontend`
   - Build command:

```bash
npm run build
```

   - Output directory:

```bash
dist/frontend/browser
```

4. Despliega.

## 7. Enlaces finales para el cliente

Una vez publicado el frontend, entrega estos dos enlaces:

- `https://tu-proyecto.vercel.app/cliente`
- `https://tu-proyecto.vercel.app/admin`

Y entrega tambien:

- Contrasena del administrador
- Nota corta de uso
- Estado del proyecto como MVP o primera version

## 8. Verificaciones despues del despliegue

Prueba estas rutas:

- `https://tu-proyecto.vercel.app/`
- `https://tu-proyecto.vercel.app/cliente`
- `https://tu-proyecto.vercel.app/admin`
- `https://tu-catalog-service.onrender.com/api/products`
- `https://tu-order-service.onrender.com/api/orders`

## 9. Si algo falla

- Si el frontend carga pero no trae datos:
  - revisa `frontend/public/app-config.js`
  - verifica que las URLs de Render sean correctas
- Si Render responde lento al inicio:
  - espera unos segundos y vuelve a probar
- Si hay error de base de datos:
  - revisa `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`

## 10. Recomendacion de entrega al cliente

Si no hay presupuesto todavia:

- Entrégalo como `version demo operativa`
- Usa URLs publicas reales
- Aclara que esta sobre plan gratuito
- Cuando el cliente apruebe, el siguiente paso natural es pasar a hosting pago y dominio propio
