/**
 * routes/orders.js
 * POST /api/orders   — create a new order (called from Checkout page)
 * GET  /api/orders   — list all orders (admin)
 */

const express = require("express");
const router  = express.Router();
const { v4: uuidv4 } = require("uuid");
const { readFile, writeFile } = require("../middleware/db");

// ── POST /api/orders ──────────────────────────────────────────────────────────
router.post("/", (req, res, next) => {
  try {
    const { customer, items, total } = req.body;

    // ── Validate required fields ──────────────────────────────────────────────
    const errors = {};

    if (!customer)                        errors.customer  = "Customer details are required";
    else {
      if (!customer.fullName?.trim())     errors.fullName  = "Full name is required";
      if (!customer.email?.trim())        errors.email     = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(customer.email))
                                          errors.email     = "Invalid email format";
      if (!customer.phone?.trim())        errors.phone     = "Phone number is required";
      if (!customer.address?.trim())      errors.address   = "Delivery address is required";
      if (!customer.city?.trim())         errors.city      = "City is required";
      if (!customer.zip?.trim())          errors.zip       = "ZIP / postal code is required";
    }

    if (!Array.isArray(items) || items.length === 0)
                                          errors.items     = "Cart is empty";

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // ── Build and persist the order ───────────────────────────────────────────
    const newOrder = {
      id:        uuidv4(),
      createdAt: new Date().toISOString(),
      status:    "pending",          // pending | processing | delivered
      customer: {
        fullName: customer.fullName.trim(),
        email:    customer.email.trim(),
        phone:    customer.phone.trim(),
        address:  customer.address.trim(),
        city:     customer.city.trim(),
        zip:      customer.zip.trim(),
      },
      items: items.map((item) => ({
        id:       item.id,
        name:     item.name,
        price:    Number(item.price),
        quantity: Number(item.quantity),
        subtotal: Number((item.price * item.quantity).toFixed(2)),
      })),
      total: Number(total) || items.reduce(
        (sum, i) => sum + i.price * i.quantity, 0
      ),
    };

    const orders = readFile("orders.json");
    orders.push(newOrder);
    writeFile("orders.json", orders);

    console.log(`[ORDER] #${newOrder.id} placed by ${newOrder.customer.email} — $${newOrder.total}`);

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      data: { orderId: newOrder.id, status: newOrder.status },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders ───────────────────────────────────────────────────────────
// Admin endpoint — in production, guard this with auth middleware
router.get("/", (req, res, next) => {
  try {
    const orders = readFile("orders.json");

    // Optional ?status= filter
    const { status } = req.query;
    const filtered = status
      ? orders.filter((o) => o.status === status)
      : orders;

    res.json({
      success: true,
      count: filtered.length,
      data:  filtered,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
