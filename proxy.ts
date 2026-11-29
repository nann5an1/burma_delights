import { CognitoJwtVerifier } from "aws-jwt-verify";
import { NextResponse, type NextRequest } from "next/server";
import { DISH_LIST_HREF } from "@/lib/routes";

const ACCESS_COOKIE = "bd_access";

let verifier: ReturnType<typeof makeVerifier> | undefined;
function makeVerifier() {
  return CognitoJwtVerifier.create({
    userPoolId: process.env.COGNITO_USER_POOL_ID ?? "",
    clientId: process.env.COGNITO_CLIENT_ID ?? "",
    tokenUse: "access",
  });
}

// Checks the access cookie without throwing, so a bad or expired token just counts as signed out.
async function hasValidAccessToken(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return false;
  try {
    await (verifier ??= makeVerifier()).verify(token);
    return true;
  } catch {
    return false;
  }
}

// Sends / to the dish list for signed-in players and to the start game screen for everyone else.
export async function proxy(req: NextRequest) {
  const target = (await hasValidAccessToken(req)) ? DISH_LIST_HREF : "/login";
  return NextResponse.redirect(new URL(target, req.url));
}

export const config = { matcher: "/" };
