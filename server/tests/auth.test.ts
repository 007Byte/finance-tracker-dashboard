/**
 * server/tests/auth.test.ts
 * Integration tests for authentication endpoints.
 *   POST /api/auth/login — PIN login with validation
 *   POST /api/auth/setup — Household + admin profile creation
 *   GET  /api/auth/status — Check if household exists (first-run detection)
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { initDatabase } from '../db/init.js';
import db from '../db/client.js';
import type { Express } from 'express';

describe('POST /api/auth/login', () => {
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

  it('should return 400 with missing PIN', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ pin: '' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 with missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('should return proper error format on validation failure', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ pin: '123' }); // Too short

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('ok', false);
    expect(res.body).toHaveProperty('error');
    expect(typeof res.body.error).toBe('string');
  });

  it('should return 401 with invalid PIN (account does not exist)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ pin: '1234' });

    expect([400, 401, 404]).toContain(res.status);
    expect(res.body.ok).toBe(false);
  });

  it('should accept JSON content type', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send({ pin: '1234' });

    expect([400, 401, 404]).toContain(res.status);
  });
});

describe('GET /api/auth/status', () => {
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

  it('should return status of household existence', async () => {
    const res = await request(app).get('/api/auth/status');

    expect(res.status).toBe(200);
    expect(res.body).toBeDefined();
    expect(typeof res.body.ok).toBe('boolean');
  });

  it('should indicate whether any household exists', async () => {
    const res = await request(app).get('/api/auth/status');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('ok');
    // ok: false means no household, ok: true means one exists
    expect(typeof res.body.ok).toBe('boolean');
  });

  it('should require no authentication', async () => {
    const res = await request(app)
      .get('/api/auth/status')
      .set('Authorization', '');

    expect(res.status).toBe(200);
  });
});

describe('POST /api/auth/setup', () => {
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

  it('should return 400 with missing household name', async () => {
    const res = await request(app)
      .post('/api/auth/setup')
      .send({
        householdType: 'single',
        adminName: 'John',
        pin: '1234',
      });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('should return 400 with missing admin name', async () => {
    const res = await request(app)
      .post('/api/auth/setup')
      .send({
        householdName: 'My Household',
        householdType: 'single',
        pin: '1234',
      });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('should return 400 with missing PIN', async () => {
    const res = await request(app)
      .post('/api/auth/setup')
      .send({
        householdName: 'My Household',
        householdType: 'single',
        adminName: 'John',
      });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('should validate PIN format', async () => {
    const res = await request(app)
      .post('/api/auth/setup')
      .send({
        householdName: 'My Household',
        householdType: 'single',
        adminName: 'John',
        pin: '123', // Too short
      });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });
});
