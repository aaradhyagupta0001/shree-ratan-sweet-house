#!/bin/sh
# Entrypoint for backend-test: wait for DB, run migrations, then run tests
set -e

# Wait for test-db to be ready
until pg_isready -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do
  echo "Waiting for test-db..."
  sleep 1
done

# Run all SQL migrations in order
for f in /app/migrations/*.sql; do
  echo "Running migration: $f"
  PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f "$f"
done

# Run tests
npm test
