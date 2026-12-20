import "server-only";
import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { env } from "@/lib/env";

// True when Cloudflare forwarded the request: only it knows the secret it adds to every request.
function isFromCloudflare(req: Request): boolean {
  const expected = env.cloudflareSecret;
  const sent = req.headers.get("x-cloudflare-secret");
  if (!expected || !sent) return false;
  const a = Buffer.from(sent);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// One home or phone usually gets a whole IPv6 /64, so its addresses count as one.
function groupIpv6(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  const [head, tail] = ip.toLowerCase().split("%")[0].split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? 0 : 8 - left.length - right.length;
  const groups = [...left, ...Array<string>(Math.max(0, zeros)).fill("0"), ...right];
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(":") + "::/64";
}

// The player's IP: Cloudflare's header only when the request provably came through it, otherwise the one Vercel sets.
export function readClientIp(req: Request): string | null {
  const raw = isFromCloudflare(req)
    ? req.headers.get("cf-connecting-ip")
    : req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0];
  const ip = raw?.trim() ?? "";
  const version = isIP(ip);
  if (version === 0) return null;
  return version === 6 ? groupIpv6(ip) : ip;
}
