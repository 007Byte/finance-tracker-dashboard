/**
 * server/tests/health.test.ts
 * Integration tests for the GET /api/health endpoint.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { initDatabase } from '../db/init.js';
import db from '../db/client.js';
import type { Express } from 'express';

describe('GET /api/health', () => {
  let app: Express;

  beforeAll(() => {
    // Initialize database and create app instance for testing
    try {
      initDatabase();
    } catch (err) {
      // Database may already be initialized
    }
    app = createApp();
  });

  afterAll(() => {
    // Close database connection
    try {
      db.close();
    } catch (err) {
      // Already closed
    }
  });

  it('should return 200 with healthy status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toBeDefined();
    expect(res.body.ok).toBe(true);
  });

  it('should return data object with status, db, and timestamp fields', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(typeof res.body.data.status).toBe('string');
    expect(res.body.data.status).toBe('healthy');
  });

  it('should include db connection status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.data.db).toBe('connected');
  });

  it('should include ISO timestamp', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(typeof res.body.data.timestamp).toBe('string');
    // Verify it's a valid ISO string
    const timestamp = new Date(res.body.data.timestamp);
    expect(timestamp.getTime()).toBeGreaterThan(0);
  });

  it('should have no authentication required', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Authorization', '');

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('should return consistent response structure across multiple calls', async () => {
    const res1 = await request(app).get('/api/health');
    const res2 = await request(app).get('/api/health');

    expect(res1.body).toHaveProperty('ok');
    expect(res2.body).toHaveProperty('ok');
    expect(res1.body.ok).toBe(res2.body.ok);
    expect(res1.body.data).toHaveProperty('status');
    expect(res2.body.data).toHaveProperty('status');
  });

  it('should handle rapid consecutive requests', async () => {
    const requests = Array.from({ length: 5 }, () =>
      request(app).get('/api/health')
    );

    const responses = await Promise.all(requests);

    responses.forEach((res) => {
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
    });
  });
});
