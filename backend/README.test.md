# Backend Testing Guide

## How to Run Backend Tests

1. **Navigate to the backend directory:**
   ```sh
   cd backend
   ```

2. **Run the automated test workflow:**
   ```sh
   ./test.sh
   ```
   This will:
   - Build and start a dedicated test database and backend container
   - Run all migrations automatically
   - Execute all Jest test suites
   - Print the test results
   - Tear down the test environment and clean up

3. **View test results:**
   - The script prints the full test output and exit code.
   - If any test fails, check the logs printed after `[INFO] Printing test logs:`

---

## Example: Add a New Test

1. Add a new test file in `backend/test/`, e.g. `myfeature.api.test.js`:
   ```js
   import request from "supertest";
   import app from "../index.js";

   describe("/api/myfeature", () => {
     it("should return 200", async () => {
       const res = await request(app).get("/api/myfeature");
       expect(res.statusCode).toBe(200);
     });
   });
   ```
2. Run `./test.sh` to verify your new test runs and passes.

---

## Common Problems & Solutions

### 1. **Database Connection Errors**
- **Symptom:** `psql: error: connection to server ... failed: ... no password supplied` or `ECONNREFUSED`
- **Solution:**
  - Ensure `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `POSTGRES_HOST` are set correctly in `docker-compose.test.yml`.
  - The test DB service and backend-test service must use the same credentials.
  - Example:
    ```yaml
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=sweetshop_test
      - POSTGRES_HOST=test-db
    ```

### 2. **Migrations Not Running**
- **Symptom:** Tests fail with missing table/column errors.
- **Solution:**
  - Make sure all migration SQL files are in `backend/migrations/`.
  - The `entrypoint.test.sh` script runs all `.sql` files in order before tests.
  - Example migration file: `001-init.sql`

### 3. **Test DB Not Resetting**
- **Symptom:** Tests fail because IDs are not as expected or data is not clean.
- **Solution:**
  - Use a `resetDb` helper in your test files to clear tables and reset sequences before each test suite.
  - Example:
    ```js
    async function resetDb() {
      await pool.query("DELETE FROM items");
      await pool.query("ALTER SEQUENCE items_id_seq RESTART WITH 1");
    }
    beforeEach(async () => { await resetDb(); });
    ```

### 4. **npm error Missing script: "test"**
- **Symptom:** Test container fails with this error.
- **Solution:**
  - Add a `"test": "jest"` script to your `backend/package.json`:
    ```json
    "scripts": {
      "start": "node index.js",
      "dev": "nodemon index.js",
      "test": "jest"
    }
    ```

### 5. **Password Prompts During Migration**
- **Symptom:** Migration step hangs or asks for a password.
- **Solution:**
  - The `entrypoint.test.sh` script uses `PGPASSWORD` to supply the password to `psql`:
    ```sh
    PGPASSWORD="$POSTGRES_PASSWORD" psql ...
    ```

### 6. **Test Safety: Never Run Tests on Production DB**
- **Symptom:** Data loss or corruption in production.
- **Solution:**
  - The test setup aborts if `POSTGRES_DB` does not contain `test`.
  - Always use a dedicated test DB, e.g. `sweetshop_test`.

---

## References
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/ladjs/supertest)
- [Docker Compose Docs](https://docs.docker.com/compose/)
- [PostgreSQL Environment Variables](https://www.postgresql.org/docs/current/libpq-envars.html)
- [Node.js ESM Modules](https://nodejs.org/api/esm.html)

---

For further help, check the logs printed by `./test.sh` or ask your team for guidance.
