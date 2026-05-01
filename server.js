const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// ─── In-Memory Store ─────────────────────────────────────────────────────────
const orders = [];

// ─── Pricing Config ───────────────────────────────────────────────────────────
const PRICES = {
  shirt: 30,
  pants: 40,
  saree: 80,
  suit: 150,
  jacket: 120,
  kurta: 50,
  dupatta: 35,
  bedsheet: 60,
  blanket: 100,
};

const STATUS_FLOW = ["RECEIVED", "PROCESSING", "READY", "DELIVERED"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function calculateBill(garments) {
  return garments.reduce((total, g) => {
    const unitPrice = PRICES[g.type.toLowerCase()] || 50;
    return total + unitPrice * g.quantity;
  }, 0);
}

function estimatedDelivery() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().split("T")[0];
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /orders — Create Order
app.post("/orders", (req, res) => {
  const { customerName, phone, garments } = req.body;

  if (!customerName || !phone || !garments || !garments.length) {
    return res.status(400).json({ error: "customerName, phone, and garments are required." });
  }

  for (const g of garments) {
    if (!g.type || !g.quantity || g.quantity < 1) {
      return res.status(400).json({ error: "Each garment needs a valid type and quantity." });
    }
  }

  const enrichedGarments = garments.map((g) => ({
    type: g.type.toLowerCase(),
    quantity: g.quantity,
    unitPrice: PRICES[g.type.toLowerCase()] || 50,
  }));

  const totalBill = calculateBill(enrichedGarments);
  const order = {
    orderId: "ORD-" + uuidv4().slice(0, 8).toUpperCase(),
    customerName,
    phone,
    garments: enrichedGarments,
    totalBill,
    status: "RECEIVED",
    estimatedDelivery: estimatedDelivery(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.push(order);
  res.status(201).json({ message: "Order created successfully", order });
});

// GET /orders — List all orders with optional filters
app.get("/orders", (req, res) => {
  const { status, name, phone, garment } = req.query;
  let result = [...orders];

  if (status) {
    result = result.filter((o) => o.status === status.toUpperCase());
  }
  if (name) {
    result = result.filter((o) =>
      o.customerName.toLowerCase().includes(name.toLowerCase())
    );
  }
  if (phone) {
    result = result.filter((o) => o.phone.includes(phone));
  }
  if (garment) {
    result = result.filter((o) =>
      o.garments.some((g) => g.type.includes(garment.toLowerCase()))
    );
  }

  res.json({ count: result.length, orders: result });
});

// GET /orders/:id — Get single order
app.get("/orders/:id", (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  res.json(order);
});

// PATCH /orders/:id/status — Update order status
app.patch("/orders/:id/status", (req, res) => {
  const { status } = req.body;
  const order = orders.find((o) => o.orderId === req.params.id);

  if (!order) return res.status(404).json({ error: "Order not found." });
  if (!STATUS_FLOW.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUS_FLOW.join(", ")}` });
  }

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const newIdx = STATUS_FLOW.indexOf(status);
  if (newIdx < currentIdx) {
    return res.status(400).json({ error: "Cannot move order to a previous status." });
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  res.json({ message: "Status updated", order });
});

// GET /dashboard — Summary stats
app.get("/dashboard", (req, res) => {
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalBill, 0);
  const ordersPerStatus = STATUS_FLOW.reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {});

  const topGarments = {};
  orders.forEach((o) =>
    o.garments.forEach((g) => {
      topGarments[g.type] = (topGarments[g.type] || 0) + g.quantity;
    })
  );

  res.json({ totalOrders, totalRevenue, ordersPerStatus, topGarments, prices: PRICES });
});

// GET /prices — List available garments and prices
app.get("/prices", (req, res) => {
  res.json(PRICES);
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🧺 Laundry server running on http://localhost:${PORT}`));
