import "server-only";
import { cookies } from "next/headers";
import { env } from "./env";

export const ACCESS_COOKIE = "bd_access";
export const REFRESH_COOKIE = "bd_refresh";
export const USER_COOKIE = "bd_user";

const AUTH_PATH = "/api/auth";
const SECONDS_PER_DAY = 60 * 60 * 24;

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

// Sets the httpOnly auth cookies.
export async function setAuthCookies(t: {
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
  username?: string;
}) {
  const jar = await cookies();
  const refreshMaxAge = env.refreshTtlDays * SECONDS_PER_DAY;

  jar.set(ACCESS_COOKIE, t.accessToken, { ...base, path: "/", maxAge: t.expiresIn });

  if (t.refreshToken) {
    jar.set(REFRESH_COOKIE, t.refreshToken, { ...base, path: AUTH_PATH, maxAge: refreshMaxAge });
  }
  if (t.username) {
    jar.set(USER_COOKIE, t.username, { ...base, path: AUTH_PATH, maxAge: refreshMaxAge });
  }
}

// Clears the auth cookies.
export async function clearAuthCookies() {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, "", { ...base, path: "/", maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...base, path: AUTH_PATH, maxAge: 0 });
  jar.set(USER_COOKIE, "", { ...base, path: AUTH_PATH, maxAge: 0 });
}

export async function readRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

export async function readUsername(): Promise<string | undefined> {
  return (await cookies()).get(USER_COOKIE)?.value;
}
