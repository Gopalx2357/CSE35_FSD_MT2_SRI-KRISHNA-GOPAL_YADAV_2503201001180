# SummitXShop — Shop Beyond Limits.

A full-stack responsive shopping cart application built from scratch using **React (Vite)** for the frontend and **Express** for the backend.

> **Logo Concept:** Summit (excellence) + X (innovation) + Shop (shopping experience).

All product data is fetched from [DummyJSON](https://dummyjson.com/products) **only by the Express backend**. The React frontend communicates **exclusively** with the Express API.

```
React Client (http://localhost:5173)
       │
       │  HTTP / JSON (only talks to Express)
       ▼
Express API Server (http://localhost:5001)
       │
       │  fetch()
       ▼
https://dummyjson.com/products
```

## Project Structure

```
shopping-cart/
├── server/
│   ├── package.json
│   └── server.js              # Express API server & in-memory cart
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── index.css          # Responsive CSS layout & styling
        ├── api.js             # API client (Express backend only)
        ├── App.jsx            # State management & layout
        └── components/
            ├── Header.jsx     # Top bar with brand logo, search, account, cart button
            ├── Logo.jsx       # Custom Summit + X + Shop SVG mark & wordmark
            ├── SearchBar.jsx  # Product search input & clear button
            ├── HeroSlider.jsx # Auto-sliding promotional hero banner carousel
            ├── ProductList.jsx# Responsive grid, loading skeletons, errors
            ├── ProductCard.jsx# Individual product card
            ├── ProductModal.jsx# Detail modal (GET /products/:id)
            ├── CartDrawer.jsx # Slide-over cart drawer
            ├── CartItem.jsx   # Cart line item (+/- qty & remove)
            ├── CartSummary.jsx# Totals, discounts, shipping, tax (GET /cart/summary)
            ├── AccountDrawer.jsx# Slide-over user profile & order history drawer
            ├── SupportChat.jsx# Floating AI chat & customer support widget
            └── Footer.jsx     # Store details, trust badges, contact, newsletter
```

## Backend API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/products` | Get all products (supports `?limit=&skip=`) |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `GET` | `/products/:id` | Get single product by ID |
| `POST` | `/cart` | Add item (`{ productId, quantity }`) |
| `GET` | `/cart` | Show all cart items and summary |
| `PUT` | `/cart/:id` | Update item quantity (`{ quantity }`; `0` removes item) |
| `DELETE` | `/cart/:id` | Remove a single item from cart |
| `DELETE` | `/cart/` | Clear the entire cart |
| `GET` | `/cart/summary` | Get subtotal, discount, shipping, tax, and total |

## Getting Started

### 1. Start the Express Backend
```bash
cd server
npm install
npm run dev
```
The API server runs at `http://localhost:5001`.

### 2. Start the React Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

> Optional: To point the React app at a different backend URL, set `VITE_API_URL` in `client/.env` (for example, `VITE_API_URL=http://localhost:5001`).

### 3. Enable Live AI Support (Optional)
The floating **AI Support** chat widget calls `POST /support/chat` on the Express server.
- Without an API key, it uses the built-in context-aware **Smart Support** assistant (answers order, cart, shipping, return, payment, and DummyJSON product search questions).
- To connect a live LLM, start the Express server with either:
  ```bash
  GEMINI_API_KEY=your_key npm start
  # or
  OPENAI_API_KEY=your_key npm start
  ```
