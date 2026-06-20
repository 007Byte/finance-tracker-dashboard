/**
 * server/auth/jwt.ts
 * Minimal JWT implementation using Node's built-in crypto module.
 * No external jwt library needed — avoids dependency risk.
 * Algorithm: HMAC-SHA256 (HS256)
 */

import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET;
const SESSION_TIMEOUT_MS =
  parseInt(process.env.SESSION_TIMEOUT_MINUTES ?? '30', 10) * 60 * 1000;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    '[Auth] JWT_SECRET environment variable is missing or too short. ' +
    'Minimum 32 characters required. Generate one with: openssl rand -hex 64'
  );
}

interface JwtPayload {
  sub: string;       // profile_id
  hid: string;       // household_id
  role: string;
  iat: number;       // issued at (ms)
  exp: number;       // expires at (ms)
}

function base64url(data: string): string {
  return Buffer.from(data)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function base64urlDecode(str: string): string {
  const padded = str + '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf-8');
}

function sign(header: string, payload: string): string {
  return base64url(
    crypto
      .createHmac('sha256', JWT_SECRET!)
      .update(`${header}.${payload}`)
      .digest('binary')
  );
}

export function createToken(profile_id: string, household_id: string, role: string): string {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Date.now();
  const payload = base64url(
    JSON.stringify({
      sub: profile_id,
      hid: household_id,
      role,
      iat: now,
      exp: now + SESSION_TIMEOUT_MS,
    } satisfies JwtPayload)
  );
  const signature = sign(header, payload);
  return `${header}.${payload}.${signature}`;
}

export interface VerifiedToken {
  profile_id: string;
  household_id: string;
  role: string;
  expires_at: number;
}

export function verifyToken(token: string): VerifiedToken {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid token format');

  const [header, payload, signature] = parts;
  const expectedSig = sign(header, payload);

  // Timing-safe comparison prevents timing attacks
  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSig);
  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    throw new Error('Invalid token signature');
  }

  const decoded: JwtPayload = JSON.parse(base64urlDecode(payload));

  if (Date.now() > decoded.exp) {
    throw new Error('Token expired');
  }

  return {
    profile_id: decoded.sub,
    household_id: decoded.hid,
    role: decoded.role,
    expires_at: decoded.exp,
  };
}
