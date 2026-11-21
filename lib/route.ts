// lib/route.ts
// Base template for POST routes that validate input and forward it to ONE Cognito call. (Currently unused.)
import "server-only";
import { z } from "zod";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, readJson } from "./http";

/**
 * Builds a POST handler for routes that just validate input and forward it to ONE Cognito call.
 * Steps are fixed: origin check -> validate -> call -> respond (errors mapped to stable codes).
 */
export function passThroughPost<S extends z.ZodTypeAny>(opts: {
  schema: S;                                  // shape of the request body
  call: (input: z.infer<S>) => Promise<unknown>; // the one Cognito call
  success: Record<string, unknown>;           // JSON sent back on success
}) {
  return async function POST(req: Request) {
    if (!isSameOrigin(req)) return forbidden();

    const parsed = opts.schema.safeParse(await readJson(req));
    if (!parsed.success) return invalid();

    try {
      await opts.call(parsed.data);
      return Response.json(opts.success, { headers: NO_STORE });
    } catch (e) {
      return cognitoErrorResponse("passThroughPost", e);
    }
  };
}