"use strict";

/**
 * Mini E-Commerce App with Shopping Cart
 * - Catalog rendered dynamically from `products` array
 * - Cart keyed by product `id`, persisted safely in `localStorage` under "cart"
 * - Totals calculated via `.reduce()` with INR currency formatting
 */

const STORAGE_KEY = "cart";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 40;

const products = [
  {
    id: 101,
    name: "Dot-Grid Hardcover Notebook",
    price: 180,
    category: "Stationery",
    imageText: "A5 · 160 Pages",
  },
  {
    id: 102,
    name: "Fine-Tip Gel Pen Set (Pack of 6)",
    price: 120,
    category: "Stationery",
    imageText: "0.5mm · Quick Dry",
  },
  {
    id: 103,
    name: "Foldable Aluminum Laptop Stand",
    price: 790,
    category: "Desk Gear",
    imageText: "6-Angle Ergonomic",
  },
  {
    id: 104,
    name: "LED Study Desk Lamp",
    price: 650,
    category: "Desk Gear",
    imageText: "3 Color Modes",
  },
  {
    id: 105,
    name: "Stitched Wool Desk Mat",
    price: 340,
    category: "Desk Gear",
    imageText: "80 x 40 cm",
  },
  {
    id: 106,
    name: "Braided USB-C Fast Cable",
    price: 220,
    category: "Tech Accessories",
    imageText: "1.5m · 60W Rated",
  },
  {
    id: 107,
    name: "Magnetic Cable Organizer Clips",
    price: 150,
    category: "Tech Accessories",
    imageText: "Set of 4 Clips",
  },
  {
    id: 108,
    name: "Weekly Desk Planner Pad",
    price: 140,
    category: "Stationery",
    imageText: "52 Tear-Off Sheets",
  },
];

const catalogGrid = document.getElementById("catalog-grid");
const categoryFilters = document.getElementById("category-filters");
const headerCartCount = document.getElementById("header-cart-count");
const cartItemsLabel = document.getElementById("cart-items-label");
const cartFeedback = document.getElementById("cart-feedback");
const emptyCartEl = document.getElementById("empty-cart");
const cartTableWrap = document.getElementById("cart-table-wrap");
const cartBody = document.getElementById("cart-body");
const deliveryHint = document.getElementById("delivery-hint");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryDelivery = document.getElementById("summary-delivery");
const summaryTotal = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");

const checkoutDialog = document.getElementById("checkout-dialog");
const dialogItems = document.getElementById("dialog-items");
const dialogSubtotal = document.getElementById("dialog-subtotal");
const dialogDelivery = document.getElementById("dialog-delivery");
const dialogTotal = document.getElementById("dialog-total");
const closeDialogX = document.getElementById("close-dialog-x");
const closeDialogBtn = document.getElementById("close-dialog-btn");
const confirmDemoBtn = document.getElementById("confirm-demo-btn");

let selectedCategory = "All";
let cart = loadCart();

/**
 * Format a numeric price in Indian Rupees (INR).
 */
function formatINR(amount) {
  return Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}

/**
 * Safely load cart object ({ [id]: qty }) from localStorage.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const sanitized = {};
    Object.keys(parsed).forEach((key) => {
      const id = Number(key);
      const qty = Number(parsed[key]);
      const exists = products.some((p) => p.id === id);
      if (exists && Number.isInteger(qty) && qty > 0) {
        sanitized[id] = qty;
      }
    });
    return sanitized;
  } catch (err) {
    return {};
  }
}

/**
 * Persist cart state to localStorage and re-render UI.
 */
function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    // Ignore storage quota or private-mode errors
  }
  renderCart();
}

/**
 * Find a product by its id (never by array index).
 */
function findProductById(id) {
  return products.find((item) => item.id === Number(id));
}

/**
 * Add one unit of a product by id to the cart.
 */
function addToCart(id) {
  const product = findProductById(id);
  if (!product) return;

  cart[product.id] = (cart[product.id] || 0) + 1;
  cartFeedback.hidden = true;
  saveCart();
}

/**
 * Adjust quantity of an item by delta; delete if quantity <= 0.
 */
function changeQuantity(id, delta) {
  const product = findProductById(id);
  if (!product || !cart[product.id]) return;

  const nextQty = cart[product.id] + delta;
  if (nextQty <= 0) {
    delete cart[product.id];
  } else {
    cart[product.id] = nextQty;
  }
  saveCart();
}

/**
 * Remove a product completely from the cart by id.
 */
function removeItem(id) {
  const numericId = Number(id);
  if (!cart[numericId]) return;

  delete cart[numericId];
  saveCart();
}

/**
 * Compute subtotal using .reduce(), apply delivery rule, and return totals.
 */
function calculateTotals() {
  const subtotal = Object.keys(cart).reduce((sum, key) => {
    const product = findProductById(key);
    if (!product) return sum;
    return sum + product.price * cart[key];
  }, 0);

  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;
  const itemCount = Object.keys(cart).reduce((count, key) => count + cart[key], 0);

  return { subtotal, delivery, total, itemCount };
}

/**
 * Render product cards dynamically from the `products` array.
 */
function renderCatalog() {
  const visibleProducts =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const fragment = document.createDocumentFragment();

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";
    const visualTag = document.createElement("span");
    visualTag.className = "product-visual-tag";
    visualTag.textContent = product.category;
    const visualText = document.createElement("p");
    visualText.className = "product-visual-text";
    visualText.textContent = product.imageText;
    visual.append(visualTag, visualText);

    const body = document.createElement("div");
    body.className = "product-body";

    const catEl = document.createElement("p");
    catEl.className = "product-category";
    catEl.textContent = product.category;

    const nameEl = document.createElement("h3");
    nameEl.className = "product-name";
    nameEl.textContent = product.name;

    const priceEl = document.createElement("p");
    priceEl.className = "product-price";
    priceEl.textContent = formatINR(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-to-cart-btn";
    addBtn.dataset.id = String(product.id);
    addBtn.textContent = "Add to cart";

    body.append(catEl, nameEl, priceEl, addBtn);
    card.append(visual, body);
    fragment.append(card);
  });

  catalogGrid.replaceChildren(fragment);

  categoryFilters.querySelectorAll("[data-category]").forEach((btn) => {
    const active = btn.dataset.category === selectedCategory;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

/**
 * Render the shopping cart table, totals, and empty-cart state.
 */
function renderCart() {
  const keys = Object.keys(cart);
  const { subtotal, delivery, total, itemCount } = calculateTotals();

  headerCartCount.textContent = String(itemCount);
  cartItemsLabel.textContent = itemCount === 1 ? "1 item" : `${itemCount} items`;

  if (keys.length === 0) {
    emptyCartEl.hidden = false;
    cartTableWrap.hidden = true;
    cartBody.replaceChildren();
    checkoutBtn.disabled = true;
    deliveryHint.classList.remove("is-free");
    deliveryHint.textContent = `Add items worth ${formatINR(FREE_DELIVERY_THRESHOLD)} for free delivery.`;
  } else {
    emptyCartEl.hidden = true;
    cartTableWrap.hidden = false;
    checkoutBtn.disabled = false;

    const fragment = document.createDocumentFragment();
    keys.forEach((key) => {
      const product = findProductById(key);
      if (!product) return;
      const qty = cart[key];
      const lineTotal = product.price * qty;

      const row = document.createElement("tr");

      // Item column
      const itemCell = document.createElement("td");
      itemCell.dataset.label = "Item";
      const itemName = document.createElement("span");
      itemName.className = "cart-item-name";
      itemName.textContent = product.name;
      const itemUnit = document.createElement("span");
      itemUnit.className = "cart-item-unit";
      itemUnit.textContent = `${formatINR(product.price)} each`;
      itemCell.append(itemName, itemUnit);

      // Quantity column
      const qtyCell = document.createElement("td");
      qtyCell.dataset.label = "Qty";
      const controls = document.createElement("div");
      controls.className = "qty-controls";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.dataset.action = "decrease";
      minusBtn.dataset.id = String(product.id);
      minusBtn.textContent = "-";
      minusBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

      const qtySpan = document.createElement("span");
      qtySpan.className = "qty-val";
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.dataset.action = "increase";
      plusBtn.dataset.id = String(product.id);
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);

      controls.append(minusBtn, qtySpan, plusBtn);
      qtyCell.append(controls);

      // Line total column
      const totalCell = document.createElement("td");
      totalCell.dataset.label = "Total";
      totalCell.className = "line-total";
      totalCell.textContent = formatINR(lineTotal);

      // Remove column
      const actionCell = document.createElement("td");
      actionCell.dataset.label = "Action";
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-btn";
      removeBtn.dataset.action = "remove";
      removeBtn.dataset.id = String(product.id);
      removeBtn.textContent = "Remove";
      removeBtn.setAttribute("aria-label", `Remove ${product.name} from cart`);
      actionCell.append(removeBtn);

      row.append(itemCell, qtyCell, totalCell, actionCell);
      fragment.append(row);
    });

    cartBody.replaceChildren(fragment);

    if (delivery === 0) {
      deliveryHint.classList.add("is-free");
      deliveryHint.textContent = "Free delivery unlocked on this order!";
    } else {
      const remainingForFree = FREE_DELIVERY_THRESHOLD - subtotal;
      deliveryHint.classList.remove("is-free");
      deliveryHint.textContent = `Add ${formatINR(remainingForFree)} more for free delivery (otherwise ${formatINR(DELIVERY_FEE)}).`;
    }
  }

  summarySubtotal.textContent = formatINR(subtotal);
  summaryDelivery.textContent = subtotal > 0 && delivery === 0 ? "Free" : formatINR(delivery);
  summaryTotal.textContent = formatINR(total);
}

/**
 * Populate and open the <dialog> checkout preview modal.
 */
function openCheckoutPreview() {
  const keys = Object.keys(cart);
  if (keys.length === 0) return;

  const { subtotal, delivery, total } = calculateTotals();
  const fragment = document.createDocumentFragment();

  keys.forEach((key) => {
    const product = findProductById(key);
    if (!product) return;
    const qty = cart[key];

    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `${product.name} x ${qty}`;
    const right = document.createElement("strong");
    right.textContent = formatINR(product.price * qty);
    li.append(left, right);
    fragment.append(li);
  });

  dialogItems.replaceChildren(fragment);
  dialogSubtotal.textContent = formatINR(subtotal);
  dialogDelivery.textContent = delivery === 0 ? "Free" : formatINR(delivery);
  dialogTotal.textContent = formatINR(total);

  checkoutDialog.showModal();
}

/* Event Delegation: Catalog Add to Cart */
catalogGrid.addEventListener("click", (event) => {
  const btn = event.target.closest(".add-to-cart-btn");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

/* Event Delegation: Category Filters */
categoryFilters.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-category]");
  if (!btn) return;
  selectedCategory = btn.dataset.category;
  renderCatalog();
});

/* Event Delegation: Cart Quantity & Remove Actions */
cartBody.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "increase") {
    changeQuantity(id, 1);
  } else if (action === "decrease") {
    changeQuantity(id, -1);
  } else if (action === "remove") {
    removeItem(id);
  }
});

/* Checkout Preview Dialog Controls */
checkoutBtn.addEventListener("click", openCheckoutPreview);
closeDialogX.addEventListener("click", () => checkoutDialog.close());
closeDialogBtn.addEventListener("click", () => checkoutDialog.close());

checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) {
    checkoutDialog.close();
  }
});

confirmDemoBtn.addEventListener("click", () => {
  cart = {};
  checkoutDialog.close();
  cartFeedback.hidden = false;
  cartFeedback.textContent = "Demo order preview confirmed! No payment was charged.";
  saveCart();
});

/* Initial Render */
renderCatalog();
renderCart();
