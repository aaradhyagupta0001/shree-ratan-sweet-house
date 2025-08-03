#!/bin/sh
# Run backend tests in isolated Docker Compose test environment, print report, and clean up
set -e
cd "$(dirname "$0")"
echo "[INFO] Spinning up test environment..."
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit
TEST_EXIT_CODE=$(docker inspect backend-test --format='{{.State.ExitCode}}')
echo "[INFO] Test container exit code: $TEST_EXIT_CODE"
echo "[INFO] Printing test logs:"
docker logs backend-test || true
echo "[INFO] Tearing down test environment..."
docker compose -f docker-compose.test.yml down -v
exit $TEST_EXIT_CODE
