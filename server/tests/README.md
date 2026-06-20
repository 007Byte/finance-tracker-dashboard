# Server Integration Tests

This directory contains integration tests for the WealthUp Express API server.

## Running Tests

Server tests require the Node environment (not jsdom) to allow native modules like `better-sqlite3`.

```bash
# Run server tests only
npm run test:server

# Run all tests (frontend + server)
npm run test:all

# Run specific test file
vitest run --config vitest.server.config.ts server/tests/health.test.ts
```

## Test Files

- **health.test.ts** — Tests for the `/api/health` endpoint (database connectivity check)
- **auth.test.ts** — Tests for authentication endpoints (login, setup, status)
- **pillars.test.ts** — Tests for income pillar routes (CRUD operations with auth)

## Architecture

Tests use:
- **Supertest** for HTTP request simulation
- **Vitest** with Node environment (instead of jsdom)
- **better-sqlite3** for actual database operations

The tests verify:
1. ✅ Endpoint accessibility and HTTP status codes
2. ✅ Authentication requirements (401 without token)
3. ✅ Input validation (400 on invalid data)
4. ✅ Response structure and format
5. ✅ Database connectivity

## Notes

- Tests initialize the database with `initDatabase()` before each suite
- Database connection is closed in `afterAll()` to clean up
- Tests run against an actual SQLite database, not mocks
- Rate limiting is applied on all general routes
- CORS headers are validated on all requests
