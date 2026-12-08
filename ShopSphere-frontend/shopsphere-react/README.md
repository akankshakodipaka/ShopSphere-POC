# ShopSphere React UI

React 18 + Vite + React Router 6 + Axios front end for the four ShopSphere services.
It talks to the services directly (there is no gateway): User 8081, Product 8082, Cart 8083, Order 8084.

> Written and syntax-checked in an offline sandbox. `npm install` and the app itself were **not run** against your real services - expect to fix small things on the first run.

## Run
1. `npm install`
2. Start the four Spring Boot services.
3. `npm run dev` and open http://localhost:5173

Addresses live in `src/config.js`. To use other ports or hosts copy `.env.example` to `.env`.

## Backend change needed first: CORS
The browser runs on port 5173, so every service must allow that origin and the headers `Authorization`, `Content-Type`, `X-User-Id`
(see the CORS section of the chat reply for the Spring code).

## Folder map
- `src/services/` - one file per backend (`productService`, `cartService`, `orderService`, `userService`) and `api.js` (Axios clients, token + `X-User-Id` headers, 401 handling, error text)
- `src/context/` - `AuthContext` (login state), `CartContext` (cart + count), `ToastContext` (success/error messages)
- `src/components/` - Navbar, Layout, ProtectedRoute, ProductCard, ProductImage, BillView, Field, badges, spinners
- `src/pages/` - customer pages; `src/pages/admin/` - dashboard, products, categories, orders, users
- `src/utils/` - formatting, validation rules, order statuses, stored login

## Roles
- Visitor: home, shop, product page, login, register
- CUSTOMER: cart, checkout, my orders, order details/cancel, profile
- ADMIN / SUPER_ADMIN: `/admin` (dashboard, products, categories, orders); SUPER_ADMIN also Users

## Limits that come from the backends
- The Product service has no sort option, so sorting is done in the browser.
- "Delete" for products, categories, sub-categories and users means deactivate (the services have no hard delete).
- User and Product endpoints do not check the token, so the role checks here only hide pages. Add server-side checks before real use.
- Admin cannot change a user's role (no endpoint).
