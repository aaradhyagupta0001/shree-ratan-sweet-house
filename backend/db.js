import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.POSTGRES_USER || 'postgres',
  host: process.env.POSTGRES_HOST || 'db',
  database: process.env.POSTGRES_DB || 'sweetshop',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  port: 5432,
});

export default pool;
