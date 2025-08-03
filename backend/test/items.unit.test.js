import { Pool } from "pg";

const pool = new Pool({
  user: process.env.POSTGRES_USER || "postgres",
  host: process.env.POSTGRES_HOST || "localhost",
  database: process.env.POSTGRES_DB || "sweetshop",
  password: process.env.POSTGRES_PASSWORD || "postgres",
  port: process.env.POSTGRES_PORT || 5432,
});

describe("DB: items table", () => {
  it("should have enabled and deleted columns", async () => {
    const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'items'");
    const columns = res.rows.map(r => r.column_name);
    expect(columns).toEqual(expect.arrayContaining(["enabled", "deleted"]));
  });

  it("should default enabled=true, deleted=false", async () => {
    const res = await pool.query("INSERT INTO items (name, image, priceperunit, unit) VALUES ('TestItem', '/items/test.jpg', 1, 'piece') RETURNING *");
    expect(res.rows[0].enabled).toBe(true);
    expect(res.rows[0].deleted).toBe(false);
    await pool.query("DELETE FROM items WHERE name='TestItem'");
  });
});
