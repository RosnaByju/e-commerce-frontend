# Mini E-Commerce Platform (MERN)

React + Express + MongoDB (Mongoose). No SQL, no payment gateway, no cart (Buy Now only).

## Requirements
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## 1. Backend
```bash
cd backend
npm install
# .env is pre-filled for local dev. Change the JWT secrets before deploying!
npm run seed:admin      # creates the initial admin (ADMIN_EMAIL / ADMIN_PASSWORD in .env)
npm run dev             # http://localhost:5000
```
Default admin: `admin@example.com` / `Admin@12345`  (change in `backend/.env` before seeding)

## 2. Frontend
```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```
`frontend/.env` → `VITE_API_URL=http://localhost:5000`

## Typical flow
1. Log in as admin → create categories → add products with images.
2. Register a customer (or open a private window) → browse, filter, search → Buy Now.
3. Admin → Orders → change status. Cancelling an order returns stock.

## Where each requirement lives
| Requirement | File |
|---|---|
| Server-side total, price snapshot, atomic stock check | `backend/controllers/orderController.js` |
| Access + refresh tokens (refresh = httpOnly cookie, hashed in DB, rotated) | `backend/controllers/authController.js`, `utils/tokens.js` |
| JWT verification / role check | `middleware/authMiddleware.js`, `middleware/roleMiddleware.js` |
| Image upload (type + 2 MB limit) | `middleware/uploadMiddleware.js` |
| Category delete guard | `controllers/categoryController.js` |
| Admin seed (no public admin signup) | `scripts/seedAdmin.js` |
| Auto token refresh on 401 | `frontend/src/services/api.js` |

## API
Auth: `POST /api/auth/{register,login,refresh,logout}`
Categories: `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/:id` (writes = admin)
Products: `GET /api/products?category=<id>&search=<text>`, `GET /api/products/:id`, `POST/PUT/DELETE` (admin, multipart field `image`)
Orders: `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/admin/all` (admin), `GET /api/orders/:id` (owner/admin), `PATCH /api/orders/:id/status` (admin)
Admin: `GET /api/admin/stats`

Order body: `{ "items": [ { "product": "<id>", "quantity": 2 } ] }` — price/total are ignored if sent.

## Notes
- Stock safety uses an atomic conditional `$inc` per product (works without a replica set) with rollback if any line fails.
- Order items also store a product `name` snapshot so history survives product deletion.
- Never commit `.env` (already in `.gitignore`).