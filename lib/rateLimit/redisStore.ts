import "server-only";
import { z } from "zod";
import type { WindowCount } from "./memoryStore";

const TIMEOUT_MS = 1000;

// One script, so a counter can never be created without its expiry.
const COUNT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
return {count, redis.call('PTTL', KEYS[1])}`;

const Reply = z.object({ result: z.tuple([z.number(), z.number()]) });

// Counts a request in Upstash Redis through its REST API, so every server instance shares the count.
export async function countInRedis(redis: { url: string; token: string }, key: string, windowMs: number): Promise<WindowCount> {
  const res = await fetch(redis.url, {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${redis.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", COUNT_SCRIPT, "1", key, String(windowMs)]),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Upstash replied ${res.status}`);

  const [count, resetInMs] = Reply.parse(await res.json()).result;
  return { count, resetInMs };
}
