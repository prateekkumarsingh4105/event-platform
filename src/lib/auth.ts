import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { db } from '@/prisma/db';
import { connection } from 'next/server';

const COOKIE_NAME = 'org_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return process.env.SESSION_SECRET || 'dev-secret-change-in-production';
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSecret())
    .update(payloadB64)
    .digest('base64url');
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function setSessionCookie(orgId: string): Promise<void> {
  const payload = JSON.stringify({
    orgId,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  });
  const payloadB64 = Buffer.from(payload).toString('base64url');
  const sig = signPayload(payloadB64);
  const token = `${payloadB64}.${sig}`;

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionOrgId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { orgId?: string; exp?: number };

    await connection();
    if (!parsed.orgId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.orgId;
  } catch {
    return null;
  }
}

export async function getCurrentOrg() {
  const orgId = await getSessionOrgId();
  if (!orgId) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const org = await (db as any).orm.Organization.where({ id: orgId }).first();
  if (!org) return null;

  const { passwordHash: _omitted, ...safeOrg } = org;
  return safeOrg;
}