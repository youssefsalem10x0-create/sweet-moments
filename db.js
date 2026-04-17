/**
 * db.js — Lightweight JSON file database helper
 * Provides synchronous read/write helpers for JSON data files.
 * In production, swap these for a real DB adapter (MongoDB, PostgreSQL, etc.).
 */

const fs   = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "../data");

/**
 * Read a JSON data file and return its parsed contents.
 * @param {string} filename  e.g. "orders.json"
 * @returns {Array|Object}
 */
function readFile(filename) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    // Return sensible defaults when the file is missing or empty
    return [];
  }
}

/**
 * Overwrite a JSON data file with the supplied data.
 * @param {string}       filename  e.g. "orders.json"
 * @param {Array|Object} data
 */
function writeFile(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

module.exports = { readFile, writeFile };
