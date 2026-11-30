import { createNeonAuth } from "@neondatabase/auth/next/server";

export function accountEnabled() {
  return Boolean(process.env.NEON_AUTH_BASE_URL && (process.env.NEON_AUTH_COOKIE_SECRET?.length ?? 0) >= 32 && process.env.DATABASE_URL);
}

export function getAccountAuth() {
  if (!accountEnabled()) return null;
  return createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  });
}
