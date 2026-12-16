# theglossychain — file guide

## Server
- `server.js`: Startup and owner provisioning. See app.js for middleware and route mounting.
- `config/db.js`: MongoDB connection and Node DNS resolver configuration for Atlas SRV lookups.
- `models/Admin.js`: Admin account schema.
- `models/Customer.js`: Customer profile and hashed-password schema.
- `models/Product.js`: Product catalogue, price, stock and image fields.
- `models/Order.js`: Order, customer delivery details, items, totals and status; optionally links a signed-in customer.
- `controllers/authController.js`: Role-specific login, customer registration, profile, recovery and password change.
- `middleware/session.js`: Shared role and session version checks.
- `controllers/productController.js`: Public product listing and protected admin product management.
- `controllers/orderController.js`: Guest/customer checkout, stock updates, admin order listing and status changes.
- `middleware/auth.js`: Admin-only JWT authorization.
- `middleware/customerAuth.js`: Customer-only JWT authorization.
- `routes/authRoutes.js`: Admin authentication routes.
- `routes/customerAuthRoutes.js`: Customer register, login and profile routes.
- `routes/productRoutes.js`: Product API routes.
- `routes/orderRoutes.js`: Checkout and protected order-management routes.
- `scripts/seed.js`: Creates a missing admin and inserts starter products when the catalogue is empty.
- `.env.example`: Environment-variable template. Copy to `.env` and fill in private values.

## Client
- `src/main.jsx`: React router and application providers.
- `src/styles.css`: Storefront, checkout, customer account and admin responsive styling.
- `src/services/api.js`: Shared Axios API client and admin-token interceptor.
- `src/context/ShopContext.jsx`: Product loading, cart and wishlist state.
- `src/components/Layout.jsx`: Store navigation, account link, footer and shared layout.
- `src/components/ProductCard.jsx`: Product display card.
- `src/pages/Home.jsx`: Storefront homepage and product catalogue.
- `src/pages/Cart.jsx`: Shopping cart.
- `src/pages/Checkout.jsx`: Guest or signed-in customer checkout.
- `src/pages/Account.jsx`: Customer registration, sign-in and sign-out.
- `src/pages/Wishlist.jsx`: Saved products.
- `src/pages/OrderSuccess.jsx`: Order confirmation page.
- `src/pages/Admin.jsx`: Admin login, sales summary dashboard, expanded orders table and product management.
- `public/products/`: Uploaded product photographs used by the catalogue.
