# SadaFresh – Setup Guide

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.9+ |
| Node.js | 18+ |
| PostgreSQL | 14+ |

---

## 1. Database Setup

Open pgAdmin or psql and run:

```sql
CREATE DATABASE sadafresh_db;
```

The schema (tables, indexes, seed data) is applied automatically by Hibernate
on first startup (`spring.jpa.hibernate.ddl-auto=update`).

If you want a clean start from the SQL file:
```sql
\i backend/src/main/resources/schema.sql
```

---

## 2. Backend Configuration

Open `backend/src/main/resources/application.properties` and update:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/sadafresh_db
spring.datasource.username=YOUR_PG_USERNAME
spring.datasource.password=YOUR_PG_PASSWORD

# Change this in production!
jwt.secret=SadaFreshSuperSecretKeyForJWT2024MorningFreshGrocery

# Your PhonePe UPI ID (also update in the DB settings table)
# UPDATE settings SET value='yourname@ybl' WHERE key='phonepe_upi_id';
```

---

## 3. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at: **http://localhost:8080**

On first startup, a default admin account is created automatically:
- **Email**: admin@sadafresh.com
- **Password**: admin123
- **Change this immediately** after first login via the profile page or DB.

---

## 4. Start the Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

The `"proxy": "http://localhost:8080"` in `package.json` routes all `/api/*`
calls to the backend automatically during development.

---

## 5. First-Time Usage

### As a Customer
1. Open http://localhost:3000
2. Click **Sign Up** and create an account
3. Browse products, add to cart
4. Place order before 7:30 PM
5. After 7:30 PM, open the order page and scan the PhonePe QR
6. Enter the UTR number and submit
7. Admin verifies payment → order confirmed
8. Delivery arrives next morning 6–9 AM

### As Admin
1. Open http://localhost:3000/login
2. Login with admin@sadafresh.com / admin123
3. You are redirected to **/admin**
4. Dashboard → overview of today's orders and revenue
5. **Payments** → verify/reject submitted payments (most critical daily task)
6. **Orders** → update order status (Confirmed → Packed → Out for Delivery → Delivered)
7. **Products** → add products, set daily prices
8. **Deliveries** → assign delivery person to confirmed orders
9. **Customers / Feedback / Tickets** → manage customer relations

---

## 6. API Reference

All endpoints are under `http://localhost:8080/api/`

### Public (no auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new customer |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/products` | List products (supports `?search=` and `?categoryId=`) |
| GET | `/api/products/{id}` | Single product |
| GET | `/api/categories` | All active categories |
| GET | `/api/areas` | Serviceable areas |

### Customer (JWT required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/PUT | `/api/users/profile` | View/update profile |
| POST | `/api/orders` | Place order |
| PUT | `/api/orders/{id}` | Edit order (before 7:30 PM) |
| GET | `/api/orders` | My orders |
| GET | `/api/orders/{id}` | Order detail |
| GET | `/api/payments/order/{orderId}` | Payment info |
| POST | `/api/payments/order/{orderId}/submit` | Submit UTR |
| POST | `/api/feedback` | Submit feedback |
| POST | `/api/support/tickets` | Create support ticket |

### Admin (JWT + ADMIN role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Stats and revenue |
| CRUD | `/api/admin/products` | Product management |
| PATCH | `/api/admin/products/{id}/price` | Set today's price |
| CRUD | `/api/admin/categories` | Category management |
| GET/PATCH | `/api/admin/orders` | Order management |
| GET | `/api/admin/payments/pending` | Pending verifications |
| POST | `/api/admin/payments/{id}/verify` | Verify payment |
| POST | `/api/admin/payments/{id}/reject` | Reject payment |
| GET | `/api/admin/customers` | Customer list |
| GET/POST | `/api/admin/deliveries` | Delivery management |
| GET/POST | `/api/admin/feedback` | Feedback management |
| GET/PATCH | `/api/admin/tickets` | Support tickets |

---

## 7. Daily Operations Checklist

```
Morning (before 9:30 AM)
  [ ] Check previous day's delivery completion in /admin/deliveries
  [ ] Mark delivered orders as DELIVERED

During the day (9:30 AM – 7:30 PM)
  [ ] Update daily prices at /admin/products if needed
  [ ] Monitor incoming orders at /admin/orders
  [ ] Reply to feedback and support tickets

Evening (7:30 PM onwards)
  [ ] Orders lock automatically at 7:30 PM (scheduled job)
  [ ] Verify payments at /admin/payments (deadline 7:45 PM)
  [ ] Assign delivery persons at /admin/deliveries for confirmed orders

Early morning (pre-dawn)
  [ ] Procure vegetables based on confirmed orders
  [ ] Pack and dispatch
  [ ] Update order status: Confirmed → Packed → Out for Delivery
  [ ] Mark as Delivered after successful drop
```

---

## 8. Production Deployment Notes

- Change `jwt.secret` to a long random secret (min 64 chars)
- Set `spring.jpa.hibernate.ddl-auto=validate` or `none` after initial setup
- Use environment variables for DB credentials (not hardcoded in properties)
- Build the React app: `npm run build` inside `frontend/`
- Serve the build folder from Spring Boot or Nginx
- Enable HTTPS before going live
- Change the default admin password immediately

---

## Project Structure

```
SadaFresh/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/sadafresh/
│       ├── SadaFreshApplication.java
│       ├── config/          SecurityConfig, DataSeeder
│       ├── controller/      Auth, Product, Order, Payment, Admin...
│       ├── dto/             Request/Response DTOs
│       ├── model/           JPA Entities
│       ├── repository/      Spring Data repositories
│       ├── security/        JWT util + filter
│       └── service/         Business logic
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.js           Router
        ├── api/             Axios + endpoint functions
        ├── context/         Auth + Cart state
        ├── components/
        │   ├── layout/      CustomerLayout, AdminLayout
        │   └── ui/          ProductCard, StarRating, OrderStatusBadge
        └── pages/
            ├── auth/        Login, Register
            ├── customer/    Home, Shop, Cart, Checkout, Orders, Profile...
            └── admin/       Dashboard, Orders, Payments, Products...
```
