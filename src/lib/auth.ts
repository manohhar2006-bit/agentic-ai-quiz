import * as jose from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || 'default-super-secret-key-that-is-very-long-and-secure';
const JWT_SECRET = new TextEncoder().encode(SECRET_KEY);

export interface SessionPayload {
  userId: string;
  email: string;
  role: 'ADMIN' | 'STUDENT';
  name: string;
}

/**
 * Sign a JWT token with user details. Expire in 1 day.
 */
export async function signToken(payload: SessionPayload): Promise<string> {
  return await new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

/**
 * Verify a JWT token and return its payload.
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}
