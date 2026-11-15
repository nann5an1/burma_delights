// lib/cookies.ts
import "server-only";
import { cookies } from "next/headers";
import { env } from "./env";

export const ACCESS_COOKIE = "bd_access";
export const REFRESH_COOKIE = "bd_refresh";
export const USER_COOKIE = "bd_user"; // Cognito username, needed to compute SECRET_HASH on refresh

// Options shared by every auth cookie.
const base = {
  httpOnly: true,                                   // JavaScript in the page can't read it
  secure: process.env.NODE_ENV === "production",    // HTTPS only in production
  sameSite: "lax" as const,                         // not sent on most cross-site requests
};

export async function setAuthCookies(t: {
  accessToken: string;
  expiresIn: number;      // seconds, from Cognito
  refreshToken?: string;  // present at sign-in (and on refresh if rotation is on)
  username?: string;      // present at sign-in
}) {
  const jar = await cookies(); // Next.js 15+: cookies() is async

  // Expires together with the token, so "no cookie" means "time to refresh".
  jar.set(ACCESS_COOKIE, t.accessToken, { ...base, path: "/", maxAge: t.expiresIn });

  // Scoped to /api/auth: the browser only sends these two to the auth routes.
  if (t.refreshToken) {
    jar.set(REFRESH_COOKIE, t.refreshToken, { ...base, path: "/api/auth", maxAge: env.refreshTtlDays });
  }
  if (t.username) {
    jar.set(USER_COOKIE, t.username, { ...base, path: "/api/auth", maxAge: env.refreshTtlDays });
  }
}

export async function getAuthCookies(){
  const jar = await cookies();
  jar.get(ACCESS_COOKIE)
}

export async function clearAuthCookies() {
  const jar = await cookies();
  // maxAge 0 deletes a cookie, but ONLY if name AND path match how it was set.
  jar.set(ACCESS_COOKIE, "", { ...base, path: "/", maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...base, path: "/api/auth", maxAge: 0 });
  jar.set(USER_COOKIE, "", { ...base, path: "/api/auth", maxAge: 0 });
}

export async function readRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

export async function readUsername(): Promise<string | undefined> {
  return (await cookies()).get(USER_COOKIE)?.value;
}