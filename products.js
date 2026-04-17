/**
 * routes/products.js
 * GET  /api/products       — list all products (supports ?category= filter)
 * GET  /api/products/:id   — single product by ID
 */

const express = require("express");
const router  = express.Router();
const { readFile } = require("../middleware/db");

// ── GET /api/products ─────────────────────────────────────────────────────────
// Optional query param: ?category=Cakes
router.get("/", (req, res, next) => {
  try {
    let products = readFile("products.json");

    const { category } = req.query;
    if (category && category !== "All") {
      products = products.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/products/:id ─────────────────────────────────────────────────────
router.get("/:id", (req, res, next) => {
  try {
    const products = readFile("products.json");
    const product  = products.find((p) => p.id === Number(req.params.id));

    if (!product) {
      const err = new Error("Product not found");
      err.statusCode = 404;
      return next(err);
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
