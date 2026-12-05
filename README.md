# E-Commerce Product Catalogue and Order Administration System

Spring Boot 3 (Java 17) + MySQL backend, Angular frontend.

## 1. Database
Either let Hibernate create tables (`ddl-auto=update`, DB `ecommerce_db` is auto-created) **or** run `backend/sql/schema.sql` in MySQL Workbench (also inserts sample rows).

## 2. Backend
Java 21. Put your database login in `backend/src/main/resources/application-local.properties` (git-ignored, never commit it):
```
spring.datasource.username=your_user
spring.datasource.password=your_password
```
```bash
cd backend
export DB_USER=root DB_PASSWORD=your_password   # never commit secrets
mvn spring-boot:run                              # http://localhost:8080
```
Tax rate is `app.tax-rate` in `application.properties` (default 18%).

## 3. Frontend
```bash
ng new frontend --routing --style=css --ssr=false   # answer "No" to zoneless if asked
cd frontend
npm install bootstrap
rm -rf src/app                                       # then copy this repo's src/ over the generated src/
# (copy main.ts, styles.css and the app/ folder from ecommerce-order-admin/frontend/src)
ng serve                                             # http://localhost:4200
```

## ER diagram
```mermaid
erDiagram
  CATEGORY ||--o{ PRODUCT : contains
  CUSTOMER ||--o{ SALES_ORDER : places
  SALES_ORDER ||--|{ ORDER_ITEM : has
  PRODUCT ||--o{ ORDER_ITEM : "referenced by"
```

## REST API (JSON)
`GET/POST/PUT/DELETE` on `/api/categories`, `/api/products`, `/api/customers`, `/api/orders`, `/api/order-items` (+ `/{id}`);
`PUT /api/orders/{id}/status?status=CONFIRMED|SHIPPED|DELIVERED|CANCELLED`; `GET /api/dashboard`.
Errors: `{ "status": 400, "message": "...", "fieldErrors": { ... } }`.

## Business rules
- Totals (line, subtotal, tax, grand) are always recalculated in the backend on any item create/update/delete.
- Items can only be changed while the order is `PENDING`. Quantity must be >= 1 and <= available stock.
- `CONFIRMED` re-checks stock and reduces it; cancelling a confirmed/shipped order restores it.
- Status flow: PENDING -> CONFIRMED -> SHIPPED -> DELIVERED; PENDING/CONFIRMED -> CANCELLED. History is stored per order.
- Products used by any order item cannot be deleted (409) - set `active=false` instead.
- Orders can be deleted only when PENDING or CANCELLED.

## Postman scenarios (section 9)
1. `POST /api/categories` `{"categoryName":"Books","active":true}`; `POST /api/products` `{"sku":"BK-1","productName":"Novel","category":{"categoryId":1},"unitPrice":250,"stockQuantity":10,"active":true}`; `POST /api/customers` (code, name, email, 10-digit phone).
2. `POST /api/orders` `{"customerId":1,"items":[{"productId":1,"quantity":2},{"productId":3,"quantity":5}]}` -> check subtotal/tax/grandTotal.
3. `PUT /api/order-items/{id}` `{"orderId":1,"productId":1,"quantity":4}` -> totals recalculate.
4. `PUT /api/orders/1/status?status=CONFIRMED` (stock reduces), then `CANCELLED` (stock restored).
5. `POST /api/order-items` with `"quantity":0` or huge quantity -> 400 validation error.
