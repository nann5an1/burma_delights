import "server-only";
import { z } from "zod";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, readJson } from "./http";

// Builds a POST handler that validates input and forwards it to one Cognito call.
export function passThroughPost<S extends z.ZodTypeAny>(opts: {
  schema: S;
  call: (input: z.infer<S>) => Promise<unknown>;
  success: Record<string, unknown>;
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
