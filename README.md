# Mini E-Commerce App with Shopping Cart (Project 05)

A responsive mini online shop built with **HTML5**, **CSS3**, and **vanilla JavaScript**, following the **InternCircle Task Guide — Fullstack Web Development | Project 05**.

## Folder Structure

```text
mini-store/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Features Implemented

- **Dynamic Product Catalog:** Renders 8 original products (`id`, `name`, `price`, `category`, `imageText`) directly from a JavaScript `products` array with category filter controls.
- **Shopping Cart State (`localStorage`):** Keyed by product `id` with quantities, supporting `addToCart(id)`, `changeQuantity(id, delta)`, and `removeItem(id)` via event delegation, plus safe JSON loading.
- **Totals & Delivery Rules:** Computes subtotal with `.reduce()`, applies a ₹40.00 delivery fee below ₹500 (free delivery at ₹500+), and formats prices via `toLocaleString("en-IN", { style: "currency", currency: "INR" })`.
- **Demo Checkout Preview (`<dialog>`):** Displays an itemized summary modal clearly marked as a demonstration with zero payment or card entry.

## How to Run Locally with VS Code & Live Server

1. Open the `mini-store` folder in **Visual Studio Code**.
2. Open `index.html` and click **Go Live** (or right-click `index.html` → **Open with Live Server**).
