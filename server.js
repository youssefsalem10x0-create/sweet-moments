/**
 * server.js — Sweet Moments Express Backend
 * ==========================================
 * Starts the REST API server that powers the Sweet Moments dessert shop.
 *
 * Routes:
 *   GET  /api/products        — list all products
 *   GET  /api/products/:id    — single product
 *   POST /api/orders          — place an order  (from Checkout page)
 *   GET  /api/orders          — list all orders (admin)
 *   POST /api/contact         — send a contact message
 *
 * Data is persisted to JSON files in /data for easy development.
 * Swap the db.js helpers for a real DB adapter before going to production.
 */

const express      = require("express");
const cors         = require("cors");
const path         = require("path");

// ── Route modules ─────────────────────────────────────────────────────────────
const productsRouter = require("./routes/products");
const ordersRouter   = require("./routes/orders");
const contactRouter  = require("./routes/contact");
const errorHandler   = require("./middleware/errorHandler");

// ── App setup ─────────────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

// ── Global middleware ─────────────────────────────────────────────────────────

// CORS — allow any origin by default (restrict in production via CORS_ORIGIN env var)
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Parse JSON bodies
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ── Serve frontend static files ───────────────────────────────────────────────
// When the backend is running, open http://localhost:3000 to view the site.
const FRONTEND_DIR = path.join(__dirname, "../frontend");
app.use(express.static(FRONTEND_DIR));

// ── API routes ────────────────────────────────────────────────────────────────
app.use("/api/products", productsRouter);
app.use("/api/orders",   ordersRouter);
app.use("/api/contact",  contactRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

// ── Catch-all: serve frontend for any non-API route ───────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

// ── Central error handler (must be last) ─────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🍰 Sweet Moments API is running!`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   API:     http://localhost:${PORT}/api/products`);
  console.log(`   Health:  http://localhost:${PORT}/api/health\n`);
});
