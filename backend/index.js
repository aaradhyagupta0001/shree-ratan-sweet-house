import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import pool from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


// CRUD API for items
// GET all items
app.get("/api/items", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM items ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single item
app.get("/api/items/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM items WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE item
app.post("/api/items", async (req, res) => {
  const { name, image, pricePerUnit, unit } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO items (name, image, pricePerUnit, unit) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, image, pricePerUnit, unit]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE item
app.put("/api/items/:id", async (req, res) => {
  const { name, image, pricePerUnit, unit } = req.body;
  try {
    const result = await pool.query(
      "UPDATE items SET name=$1, image=$2, pricePerUnit=$3, unit=$4 WHERE id=$5 RETURNING *",
      [name, image, pricePerUnit, unit, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE item
app.delete("/api/items/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM items WHERE id = $1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Serve static images
app.use("/items", express.static(path.join(__dirname, "../frontend/public/items")));

// Serve frontend build (production)
const frontendDist = path.join(__dirname, "../frontend/dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // SPA fallback
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
