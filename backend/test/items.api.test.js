import request from "supertest";
import app from "../index.js";
import { Pool } from "pg";

// Safety check: abort if not running on a test database
if (!/test/i.test(process.env.POSTGRES_DB || "")) {
  throw new Error('Refusing to run tests on a non-test database! Set POSTGRES_DB to a test DB.');
}

// Setup a test database connection
const pool = new Pool({
  user: process.env.POSTGRES_USER || "postgres",
  host: process.env.POSTGRES_HOST || "db",
  database: process.env.POSTGRES_DB || "sweetshop",
  password: process.env.POSTGRES_PASSWORD || "postgres",
  port: process.env.POSTGRES_PORT || 5432,
});

// Helper to reset DB state before each test suite
async function resetDb() {
  await pool.query("DELETE FROM items");
  await pool.query("ALTER SEQUENCE items_id_seq RESTART WITH 1");
  await pool.query("INSERT INTO items (name, image, priceperunit, unit, enabled, deleted) VALUES ('Samosa', '/items/samosa.jpg', 10, 'piece', true, false)");
}

describe("/api/items REST API", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("should list all items", async () => {
    const res = await request(app).get("/api/items");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should get a single item by id", async () => {
    const res = await request(app).get("/api/items/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe("Samosa");
  });

  it("should return 404 for non-existent item", async () => {
    const res = await request(app).get("/api/items/9999");
    expect(res.statusCode).toBe(404);
  });

  it("should not allow duplicate item names", async () => {
    const res = await request(app)
      .post("/api/items")
      .field("name", "Samosa")
      .field("priceperunit", 20)
      .field("unit", "piece");
    expect(res.statusCode).toBe(409);
    expect(res.body.error).toMatch(/already exists/);
  });

  it("should create a new item", async () => {
    const res = await request(app)
      .post("/api/items")
      .field("name", "Kachori")
      .field("priceperunit", 15)
      .field("unit", "piece");
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe("Kachori");
  });

  it("should update an item (partial)", async () => {
    const res = await request(app)
      .put("/api/items/1")
      .field("priceperunit", 12);
    expect(res.statusCode).toBe(200);
    expect(res.body.pricePerUnit).toBe("12");
  });

  it("should soft delete an item", async () => {
    const res = await request(app).delete("/api/items/1");
    expect(res.statusCode).toBe(200);
    const getRes = await request(app).get("/api/items/1");
    expect(getRes.statusCode).toBe(404);
  });

  it("should enable/disable an item", async () => {
    let res = await request(app)
      .put("/api/items/1")
      .field("enabled", false);
    expect(res.statusCode).toBe(200);
    expect(res.body.enabled).toBe(false);
    res = await request(app)
      .put("/api/items/1")
      .field("enabled", true);
    expect(res.body.enabled).toBe(true);
  });

  it("should not update a deleted item", async () => {
    await request(app).delete("/api/items/1");
    const res = await request(app)
      .put("/api/items/1")
      .field("priceperunit", 99);
    expect(res.statusCode).toBe(404);
  });
});
