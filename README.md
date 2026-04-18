# Spareshop (SS) — Backend

Backend API for **Spareshop (SS)**, built with Node.js/Express and MongoDB. It provides authentication (JWT), product management, a shopping cart, and **orders** (checkout).

## Project overview

- **Purpose**: REST API for the Spareshop app: users, products, cart, and order history.
- **Auth**: JSON Web Tokens (JWT). Protected routes require `Authorization: Bearer <token>`.
- **Base path**: All routes are served under `/api`.

### Features (at a glance)

- User registration and login (JWT).
- CRUD-style product listing and management (all product routes are protected).
- Cart: add, read, update quantity, remove items (protected).
- **Checkout**: create an order from the current cart, then clear the cart (protected).
- Order history and single-order lookup scoped to the logged-in user (protected).
- Health check (unauthenticated).

## Checkout flow (mental model)

```text
Cart  →  Checkout (create order)  →  Order saved  →  Cart cleared
```

- **`items`** on an order are a **snapshot** of what was in the cart at checkout time (product IDs + quantities). The live cart can change later; the order record does not.
- **`totalPrice`** is **calculated once on the server** when the order is created (sum of `price × quantity` from each product). Clients must not be trusted to send the total.
- **`status`** defaults to `pending` and is intended for **future admin / fulfillment** workflows (e.g. shipped, delivered).
- **`shippingAddress`** is **checkout / delivery** information supplied when placing the order.

### What happens when you call `POST /api/orders` (`createOrder`)

1. **Get the user’s cart** (with products populated so prices are known).
2. **Loop cart items** and build the order line items.
3. **Calculate `totalPrice`** from current product prices × quantities.
4. **Save the order** to the database.
5. **Clear the cart** so the same items are not checked out twice by mistake.

## Tech stack

- **Runtime**: Node.js
- **Framework**: Express
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT (`jsonwebtoken`)
- **Security**: Password hashing with `bcryptjs`
- **Dev tooling**: `nodemon`, `dotenv`, `cors`

## Folder structure

```text
backend/
  src/
    app.js                # Express app setup (middleware + /api routes)
    server.js             # App bootstrap + DB connect + listen
    config/
      db.js               # Mongo connection (via MONGO_URI)
    routes/
      index.js            # /api router
      authRoutes.js       # /api/auth/*
      productRoutes.js    # /api/products/*
      cartRoutes.js       # /api/cart/*
      orderRoutes.js      # /api/orders/*
      healthRoutes.js     # /api/health
    controllers/
      authController.js
      productController.js
      cartController.js
      orderController.js
      healthController.js
    middleware/
      authMiddleware.js   # JWT protect middleware
      errorHandler.js
      notFound.js
    models/
      User.js
      Product.js
      Cart.js
      Order.js
  package.json
```

## How to run the backend

### Prerequisites

- Node.js installed
- A MongoDB instance (local or hosted)

### Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create a `.env` file in `backend/`:

```bash
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
```

3. Start the server:

- **Development** (nodemon):

```bash
npm run dev
```

- **Production**:

```bash
npm start
```

The server listens on `PORT` (defaults to **5000**) and mounts routes under `/api`.

## Environment variables

- **`MONGO_URI`**: MongoDB connection string used by the database connector.
- **`JWT_SECRET`**: Secret used to sign/verify JWTs (required for login + protected routes).

Optional (supported by the codebase):

- **`PORT`**: Server port (default `5000`).
- **`JWT_EXPIRES_IN`**: JWT expiry (default `7d`).
- **`CORS_ORIGIN`**: Allowed origin for CORS (if unset, allows all origins).
- **`CORS_CREDENTIALS`**: Set to `true` to enable credentials in CORS when `CORS_ORIGIN` is set.

## Available APIs

All endpoints are prefixed with **`/api`**.

### Auth (public)

- **POST** `/api/auth/register` — Create an account  
  Body: `{ "name": "...", "email": "...", "password": "..." }`
- **POST** `/api/auth/login` — Login and receive a JWT  
  Body: `{ "email": "...", "password": "..." }`  
  Response: `{ "token": "...", "user": { "id", "name", "email", "role" } }`

### Products (protected)

All product routes require: `Authorization: Bearer <token>`

- **POST** `/api/products` — Create a product
- **GET** `/api/products` — List products (optional query filters: `category`, `condition`, `minPrice`, `maxPrice`)
- **GET** `/api/products/:id` — Get a single product
- **PUT** `/api/products/:id` — Update a product
- **DELETE** `/api/products/:id` — Delete a product

#### Product filters example

`GET /api/products?category=Engine&condition=used&minPrice=50&maxPrice=500`

#### Create product example body

```json
{
  "name": "Alternator",
  "description": "OEM alternator, tested",
  "price": 120,
  "category": "Electrical",
  "condition": "used",
  "stock": 3,
  "images": ["https://example.com/img1.jpg"],
  "brand": "Bosch"
}
```

### Cart (protected)

All cart routes require: `Authorization: Bearer <token>`

- **POST** `/api/cart` — Add item to cart (or increase quantity)  
  Body: `{ "productId": "<productId>", "quantity": 2 }`
- **GET** `/api/cart` — Get the logged-in user’s cart (items populated with product details)
- **PUT** `/api/cart` — Update quantity of an item  
  Body: `{ "productId": "<productId>", "quantity": 1 }`
- **DELETE** `/api/cart/:productId` — Remove an item from the cart

### Orders (protected)

All order routes require: `Authorization: Bearer <token>`

- **POST** `/api/orders` — Create an order from the current cart (checkout)  
  Body: `{ "shippingAddress": "123 Main St, City" }`  
  Requires a non-empty cart. On success, returns the new order (with `items.product` populated) and **clears the cart**.
- **GET** `/api/orders` — List all orders for the logged-in user (newest first)
- **GET** `/api/orders/:id` — Get one order by ID (only if it belongs to the logged-in user)

#### Create order example body

```json
{
  "shippingAddress": "123 Main Street, Springfield"
}
```

### Health (public)

- **GET** `/api/health` — Basic health check
