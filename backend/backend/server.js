const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// TEMP DB (later replace with MongoDB)
let PRODUCTS = [
  {
    id: 1,
    name: "Amul Full Cream Milk",
    price: 32,
    oldPrice: 38,
    emoji: "🥛",
    weight: "500 ml",
    brand: "Amul",
    cat: "Dairy & Eggs"
  },
  {
    id: 2,
    name: "Farm Fresh Eggs",
    price: 65,
    oldPrice: 72,
    emoji: "🥚",
    weight: "6 pcs",
    brand: "Country Delight",
    cat: "Dairy & Eggs"
  },
  {
    id: 3,
    name: "Britannia Bread",
    price: 42,
    emoji: "🍞",
    weight: "400 g",
    brand: "Britannia",
    cat: "Bakery"
  },
  {
    id: 4,
    name: "Lay's Chips",
    price: 30,
    oldPrice: 35,
    emoji: "🍟",
    weight: "90 g",
    brand: "Lay's",
    cat: "Snacks"
  },
  {
    id: 5,
    name: "Bananas",
    price: 45,
    emoji: "🍌",
    weight: "500 g",
    brand: "Local Farm",
    cat: "Fruits & Veggies"
  },
  {
    id: 6,
    name: "Orange Juice",
    price: 95,
    oldPrice: 110,
    emoji: "🧃",
    weight: "1 L",
    brand: "Tropicana",
    cat: "Beverages"
  },
  {
    id: 7,
    name: "Dettol Handwash",
    price: 78,
    oldPrice: 95,
    emoji: "🧴",
    weight: "250 ml",
    brand: "Dettol",
    cat: "Personal Care"
  },
  {
    id: 8,
    name: "Tomatoes",
    price: 28,
    emoji: "🍅",
    weight: "500 g",
    brand: "Local Farm",
    cat: "Fruits & Veggies"
  }
];

let ORDERS = [];

// ─── Routes ─────────────────────────

// Get products
app.get("/products", (req, res) => {
  res.json(PRODUCTS);
});

// Create order
app.post("/order", (req, res) => {
  const { items, total } = req.body;

  const order = {
    id: uuidv4(),
    items,
    total,
    status: "PLACED",
    createdAt: new Date()
  };

  ORDERS.push(order);

  res.json({ success: true, order });
});

// Get all orders
app.get("/orders", (req, res) => {
  res.json(ORDERS);
});

// ─── Start server ───────────────────

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});