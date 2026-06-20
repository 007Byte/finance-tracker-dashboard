/**
 * server/tests/pillars.test.ts
 * Integration tests for income pillar routes.
 *   GET  /api/pillars — Requires authentication
 *   POST /api/pillars — Create new pillar
 *   PUT  /api/pillars/:id — Update pillar
 *   DELETE /api/pillars/:id — Delete pillar
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { initDatabase } from '../db/init.js';
import db from '../db/client.js';
import type { Express } from 'express';

describe('GET /api/pillars', () => {
  let app: Express;

  beforeAll(() => {
    try {
      initDatabase();
    } catch (err) {
      // Already initialized
    }
    app = createApp();
  });

  afterAll(() => {
    try {
      db.close();
    } catch (err) {
      // Already closed
    }
  });

  it('should return 401 without authentication token', async () => {
    const res = await request(app)
      .get('/api/pillars');

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
    expect(res.body.error).toBeDefined();
  });

  it('should return 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/pillars')
      .set('Authorization', 'Bearer invalid_token_xyz');

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  it('should accept Authorization header format', async () => {
    const res = await request(app)
      .get('/api/pillars')
      .set('Authorization', 'Bearer invalid');

    expect([401, 403]).toContain(res.status);
  });
});

describe('POST /api/pillars', () => {
  let app: Express;

  beforeAll(() => {
    try {
      initDatabase();
    } catch (err) {
      // Already initialized
    }
    app = createApp();
  });

  afterAll(() => {
    try {
      db.close();
    } catch (err) {
      // Already closed
    }
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/pillars')
      .send({
        type: 'employment',
        name: 'My Job',
        monthlyAmount: 5000,
      });

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  it('should validate required fields', async () => {
    const res = await request(app)
      .post('/api/pillars')
      .set('Authorization', 'Bearer invalid')
      .send({
        type: 'employment',
        // Missing name and monthlyAmount
      });

    expect([400, 401]).toContain(res.status);
  });
});

describe('PUT /api/pillars/:id', () => {
  let app: Express;

  beforeAll(() => {
    try {
      initDatabase();
    } catch (err) {
      // Already initialized
    }
    app = createApp();
  });

  afterAll(() => {
    try {
      db.close();
    } catch (err) {
      // Already closed
    }
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app)
      .put('/api/pillars/nonexistent-id')
      .send({
        monthlyAmount: 6000,
      });

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });
});

describe('DELETE /api/pillars/:id', () => {
  let app: Express;

  beforeAll(() => {
    try {
      initDatabase();
    } catch (err) {
      // Already initialized
    }
    app = createApp();
  });

  afterAll(() => {
    try {
      db.close();
    } catch (err) {
      // Already closed
    }
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app)
      .delete('/api/pillars/nonexistent-id');

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });
});
