import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: redirects visitors without a session cookie. Every page, action and route
// handler still validates the session and organization membership on the server.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request, { cookiePrefix: "groundops" })) return NextResponse.next();
  const url = new URL("/sign-in", request.url);
  url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard", "/onboarding", "/o/:path*"],
};
