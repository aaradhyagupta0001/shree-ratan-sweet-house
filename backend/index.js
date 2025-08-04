import upload from "./upload.js";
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
// GET all items (only not deleted)
app.get("/api/items", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM items WHERE deleted = false ORDER BY id");
    // Map DB rows to API format (camelCase)
    const items = result.rows.map(row => {
      const { priceperunit: dbPricePerUnit, ...rest } = row;
      return {
        ...rest,
        pricePerUnit: dbPricePerUnit
      };
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single item (only not deleted)
app.get("/api/items/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM items WHERE id = $1 AND deleted = false", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    const row = result.rows[0];
    const { priceperunit: dbPricePerUnit, ...rest } = row;
    res.json({
      ...rest,
      pricePerUnit: dbPricePerUnit
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE item with image upload and duplicate check
app.post("/api/items", upload.single("image"), async (req, res) => {
  const { name, priceperunit, unit } = req.body;
  let image = null; // Default to null for optional images
  if (req.file) {
    image = `/items/${req.file.filename}`;
  } else if (req.body.image && req.body.image.trim() !== "") {
    // Allow setting image via form data (for existing images)
    image = req.body.image;
  }
  // If image is null or empty string, keep it as null
  try {
    // Check for duplicate (by name, not deleted)
    const dup = await pool.query("SELECT * FROM items WHERE LOWER(name) = LOWER($1) AND deleted = false", [name]);
    if (dup.rows.length > 0) {
      return res.status(409).json({ error: "Item with this name already exists." });
    }
    const result = await pool.query(
      "INSERT INTO items (name, image, priceperunit, unit, enabled, deleted) VALUES ($1, $2, $3, $4, true, false) RETURNING *",
      [name, image, priceperunit, unit]
    );
    const row = result.rows[0];
    const { priceperunit: dbPricePerUnit, ...rest } = row;
    res.status(201).json({
      ...rest,
      pricePerUnit: dbPricePerUnit
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE item with image upload, partial field update, and duplicate check
app.put("/api/items/:id", upload.single("image"), async (req, res) => {
  try {
    // Get old item
    const oldResult = await pool.query("SELECT * FROM items WHERE id = $1", [req.params.id]);
    if (oldResult.rows.length === 0 || oldResult.rows[0].deleted) {
      return res.status(404).json({ error: "Item not found" });
    }
    const oldItem = oldResult.rows[0];

    // If name is being changed, check for duplicate
    let name = req.body.name !== undefined ? req.body.name : oldItem.name;
    if (name !== oldItem.name) {
      const dup = await pool.query("SELECT * FROM items WHERE LOWER(name) = LOWER($1) AND id != $2 AND deleted = false", [name, req.params.id]);
      if (dup.rows.length > 0) {
        return res.status(409).json({ error: "Item with this name already exists." });
      }
    }
    const priceperunit = req.body.priceperunit !== undefined ? req.body.priceperunit : oldItem.priceperunit;
    const unit = req.body.unit !== undefined ? req.body.unit : oldItem.unit;
    let image = oldItem.image;
    if (req.file) {
      // New image uploaded
      image = `/items/${req.file.filename}`;
      // Delete old image if it exists and is not a placeholder
      if (oldItem.image && oldItem.image !== "/items/placeholder.jpg" && oldItem.image !== null) {
        const publicDir = fs.existsSync('/app/public') ? '/app/public' : 
          path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/public");
        const imgPath = path.join(publicDir, oldItem.image);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      }
    } else if (req.body.image !== undefined) {
      // Image field is being explicitly set/removed
      if (req.body.image === "" || req.body.image === null) {
        // Image is being removed - delete old file if it exists
        if (oldItem.image && oldItem.image !== "/items/placeholder.jpg" && oldItem.image !== null) {
          const publicDir = fs.existsSync('/app/public') ? '/app/public' : 
            path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/public");
          const imgPath = path.join(publicDir, oldItem.image);
          if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
        }
        image = null; // Set to null in database
      } else {
        // Image is being set to a specific value
        image = req.body.image;
      }
    }

    // Allow enable/disable
    const enabled = req.body.enabled !== undefined ? req.body.enabled : oldItem.enabled;

    const result = await pool.query(
      "UPDATE items SET name=$1, image=$2, priceperunit=$3, unit=$4, enabled=$5 WHERE id=$6 RETURNING *",
      [name, image, priceperunit, unit, enabled, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    const row = result.rows[0];
    const { priceperunit: dbPricePerUnit, ...rest } = row;
    res.json({
      ...rest,
      pricePerUnit: dbPricePerUnit
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SOFT DELETE item
app.delete("/api/items/:id", async (req, res) => {
  try {
    const result = await pool.query("UPDATE items SET deleted = true WHERE id = $1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted (soft)" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Serve static images
const publicItemsDir = fs.existsSync('/app/public') ? '/app/public/items' : 
  path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/public/items");
app.use("/items", express.static(publicItemsDir));

// Serve frontend build (production)
const frontendDist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // SPA fallback
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}


if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

export default app;
