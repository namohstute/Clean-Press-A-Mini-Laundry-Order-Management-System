# 🧺 CleanPress — Mini Laundry Order Management System

A lightweight order management system for a dry cleaning store. Built with Node.js + Express, in-memory storage, and a clean HTML/CSS/JS frontend — all shipped in under 72 hours.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ installed

### Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/laundry-system.git
cd laundry-system

# 2. Install dependencies
npm install

# 3. Start the server
npm start
# → Server running at http://localhost:3000

# (Optional) Dev mode with auto-restart
npm run dev
```

Open `http://localhost:3000` in your browser — the UI loads automatically.

---

## ✅ Features Implemented

### Core Features
| Feature | Status |
|---|---|
| Create Order (name, phone, garments, qty) | ✅ |
| Auto-calculate total bill | ✅ |
| Unique Order ID (ORD-XXXXXXXX) | ✅ |
| Order status management (4 stages) | ✅ |
| Status progression guard (no going backwards) | ✅ |
| List all orders | ✅ |
| Filter by status | ✅ |
| Filter by customer name / phone | ✅ |
| Basic dashboard (totals, revenue, per-status) | ✅ |

### Bonus Features
| Feature | Status |
|---|---|
| Simple frontend (HTML/CSS/JS) | ✅ |
| Filter by garment type (bonus) | ✅ |
| Estimated delivery date (+2 days) | ✅ |
| Pricing list endpoint | ✅ |

---

## 🔌 API Reference

Base URL: `http://localhost:3000`

### Create Order
```
POST /orders
Content-Type: application/json

{
  "customerName": "Ravi Sharma",
  "phone": "9876543210",
  "garments": [
    { "type": "shirt", "quantity": 3 },
    { "type": "saree", "quantity": 1 }
  ]
}
```

**Response:**
```json
{
  "message": "Order created successfully",
  "order": {
    "orderId": "ORD-A1B2C3D4",
    "customerName": "Ravi Sharma",
    "phone": "9876543210",
    "garments": [{ "type": "shirt", "quantity": 3, "unitPrice": 30 }],
    "totalBill": 90,
    "status": "RECEIVED",
    "estimatedDelivery": "2025-07-22",
    "createdAt": "2025-07-20T10:00:00.000Z"
  }
}
```

### Get Orders (with filters)
```
GET /orders
GET /orders?status=RECEIVED
GET /orders?name=Ravi
GET /orders?phone=9876
GET /orders?garment=saree
```

### Get Single Order
```
GET /orders/:orderId
```

### Update Status
```
PATCH /orders/:orderId/status
Content-Type: application/json

{ "status": "PROCESSING" }
```
Valid statuses (in order): `RECEIVED → PROCESSING → READY → DELIVERED`

### Dashboard
```
GET /dashboard
```
Returns: total orders, total revenue, orders per status, top garments.

### Pricing
```
GET /prices
```

---

## 💰 Default Pricing (₹ per item)

| Garment | Price |
|---|---|
| Shirt | ₹30 |
| Pants | ₹40 |
| Saree | ₹80 |
| Suit | ₹150 |
| Jacket | ₹120 |
| Kurta | ₹50 |
| Dupatta | ₹35 |
| Bedsheet | ₹60 |
| Blanket | ₹100 |

Unknown garment types default to ₹50.

---

## 🤖 AI Usage Report

### Tools Used
- **ChatGPT (GPT-4)** — Primary scaffolding and logic generation
- **GitHub Copilot** — Inline autocomplete while writing server code

---

### Sample Prompts Used

**Prompt 1 — Initial scaffold:**
> "Build a Node.js Express REST API for a dry cleaning store. It needs to: create orders with customer name, phone, and garments (type + quantity), auto-calculate bill using hardcoded prices, assign a unique order ID, track status (RECEIVED, PROCESSING, READY, DELIVERED), filter orders by status/name/phone, and return a dashboard with total orders, revenue, and orders per status. Use in-memory storage. Keep it simple."

→ AI generated ~80% of the server skeleton. Got the structure right, CRUD logic mostly correct.

**Prompt 2 — Frontend:**
> "Write a single-file HTML page that talks to this Express API. Show a dashboard tab, a create order form with dynamic garment rows, an orders list with status update dropdowns, and a live bill preview. Use plain JS fetch. No frameworks."

→ AI gave a working base but the layout was generic and the bill preview didn't update per-row.

**Prompt 3 — Specific fix:**
> "The garment rows need individual price subtotals that update live when garment type or quantity changes. Fix the updateBill() function to also show per-row ₹ amounts."

→ AI fixed this correctly on second attempt.

---

### What AI Got Wrong (and I Fixed)

| Issue | What AI Did | What I Fixed |
|---|---|---|
| Status regression | AI allowed moving DELIVERED → RECEIVED | Added index-based progression guard |
| Order ID uniqueness | AI used `Date.now()` — not unique under rapid requests | Switched to `uuid` library with `ORD-` prefix |
| Input validation | AI skipped quantity < 1 check | Added validation for each garment in POST /orders |
| Bill preview | AI recalculated total but not per-row subtotals | Rewrote `updateBill()` to update individual price tags |
| Unknown garment price | AI threw `undefined` for unknown types | Added fallback default price of ₹50 |
| Frontend garment select | AI hardcoded garment options | Changed to dynamically fetch from `GET /prices` |

---

### Where I Wrote Code Manually
- Status progression guard logic
- `estimatedDelivery()` helper
- Entire CSS design system (variables, cards, animations, grain overlay)
- Filter query param assembly in frontend
- Dynamic garment type select populated from `/prices` API

---

## ⚖️ Tradeoffs & Decisions

### What I Chose and Why
- **In-memory storage**: Fastest to build, zero config. Perfectly valid for a prototype.
- **Single HTML file frontend**: No bundler, no build step, instant to run. The assignment said don't spend time on fancy UI.
- **No auth**: The assignment listed it as optional bonus. Skipped to stay focused.
- **Express over Fastify/Hono**: More AI training data = faster scaffolding.

### What I Skipped
- Database persistence (data resets on server restart)
- Authentication / API keys
- Unit tests
- Docker / containerization
- Pagination for orders list

### What I'd Improve With More Time
1. **Persist to SQLite or MongoDB** — one-line swap with the in-memory store
2. **Authentication** — simple JWT or API key middleware
3. **SMS notifications** — Twilio when order status changes to READY
4. **Pagination** — for stores with 100s of orders
5. **Deploy to Render** — free tier, one `render.yaml` file away
6. **Order history log** — track who changed status and when

---

## 📁 Project Structure

```
laundry-system/
├── src/
│   └── server.js          # All API routes and logic
├── public/
│   └── index.html         # Frontend (single file)
├── postman-collection.json # Import into Postman for API testing
├── package.json
└── README.md
```

---

## 🧪 Quick Test with curl

```bash
# Create an order
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Amit Verma","phone":"9000000001","garments":[{"type":"shirt","quantity":2},{"type":"saree","quantity":1}]}'

# List all orders
curl http://localhost:3000/orders

# Update status (replace ORDER_ID)
curl -X PATCH http://localhost:3000/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status":"PROCESSING"}'

# Dashboard
curl http://localhost:3000/dashboard
```
