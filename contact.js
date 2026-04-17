/**
 * routes/contact.js
 * POST /api/contact  — save an inbound customer message
 */

const express = require("express");
const router  = express.Router();
const { v4: uuidv4 } = require("uuid");
const { readFile, writeFile } = require("../middleware/db");

// ── POST /api/contact ─────────────────────────────────────────────────────────
router.post("/", (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    // ── Validate ──────────────────────────────────────────────────────────────
    const errors = {};
    if (!name?.trim())         errors.name    = "Name is required";
    if (!email?.trim())        errors.email   = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email))
                               errors.email   = "Invalid email format";
    if (!message?.trim())      errors.message = "Message is required";

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // ── Persist ───────────────────────────────────────────────────────────────
    const newMsg = {
      id:         uuidv4(),
      receivedAt: new Date().toISOString(),
      read:       false,
      name:       name.trim(),
      email:      email.trim(),
      message:    message.trim(),
    };

    const messages = readFile("messages.json");
    messages.push(newMsg);
    writeFile("messages.json", messages);

    console.log(`[CONTACT] New message from ${newMsg.email}`);

    res.status(201).json({
      success: true,
      message: "Your message has been received! We'll get back to you soon 💌",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
