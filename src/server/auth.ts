import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { claimAdminPasscodeHash, getStoredAdminPasscodeHash } from './db.ts';

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function verifyPlaintextEnvPasscode(candidate: string, envPasscode: string): boolean {
  const candidateBuf = Buffer.from(candidate, 'utf8');
  const expectedBuf = Buffer.from(envPasscode, 'utf8');
  if (candidateBuf.length !== expectedBuf.length) {
    // Compare dummy equal-length buffers to keep constant-time behavior
    crypto.timingSafeEqual(
      crypto.createHash('sha256').update(candidateBuf).digest(),
      crypto.createHash('sha256').update(expectedBuf).digest(),
    );
    return false;
  }
  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

export function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8',
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const signature = token.slice(dotIdx + 1);
  if (!payload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAdminSetupStatus(): Promise<{
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
}> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    return { configured: true, source: 'env' };
  }
  const storedHash = await getStoredAdminPasscodeHash();
  if (storedHash) {
    return { configured: true, source: 'claimed' };
  }
  return { configured: false, source: 'unclaimed' };
}

export async function setupInitialAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  error?: string;
  token?: string;
}> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    return { ok: false, error: 'Admin passcode is already managed via server configuration.' };
  }
  if (passcode.length < 6 || passcode.length > 64) {
    return { ok: false, error: 'Passcode must be between 6 and 64 characters.' };
  }

  const passcodeHash = hashPasscode(passcode);
  const claimed = await claimAdminPasscodeHash(passcodeHash);
  if (!claimed) {
    return { ok: false, error: 'Admin passcode has already been set. Please sign in instead.' };
  }

  return { ok: true, token: signAdminToken() };
}

export async function authenticateAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  error?: string;
  token?: string;
}> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!verifyPlaintextEnvPasscode(passcode, envPasscode)) {
      return { ok: false, error: 'Incorrect admin passcode.' };
    }
    return { ok: true, token: signAdminToken() };
  }

  const storedHash = await getStoredAdminPasscodeHash();
  if (!storedHash) {
    return { ok: false, error: 'Admin passcode is not configured yet.' };
  }

  if (!verifyPasscodeHash(passcode, storedHash)) {
    return { ok: false, error: 'Incorrect admin passcode.' };
  }

  return { ok: true, token: signAdminToken() };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }

  next();
}
