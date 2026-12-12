# Hearth & Hand — MERN e-commerce

**Stack:** MongoDB · Express · React (Vite) · Node. JWT auth, product search/filter, cart (persisted), checkout with server-side pricing and stock checks, order history, admin product/order management.

## Run
1. Start MongoDB locally (or use an Atlas URI).
2. `cp server/.env.example server/.env` and edit values.
3. `npm run install:all`
4. `npm run seed`   (creates sample products + admin: admin@shop.com / admin123)
5. Two terminals: `npm run server` (API :5000) and `npm run client` (site :5173)

## API
POST /api/auth/register|login · GET /api/products?q=&category= · GET /api/products/:id
Admin: POST/PUT/DELETE /api/products · GET /api/orders
User: POST /api/orders · GET /api/orders/mine

## Next steps for production
Real payments (Stripe), image uploads, rate limiting/helmet, order status updates, product edit form, tests.
