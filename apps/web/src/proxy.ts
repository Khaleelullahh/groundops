import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { REQUEST_PATH_HEADER } from "@/lib/request-path";

// Optimistic check only: redirects visitors without a session cookie. Every page, action and route
// handler still validates the session and organization membership on the server.
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname + request.nextUrl.search;
  if (getSessionCookie(request, { cookiePrefix: "groundops" })) {
    // Lets server components send users with an expired session back to the exact page after sign-in.
    const headers = new Headers(request.headers);
    headers.set(REQUEST_PATH_HEADER, path);
    return NextResponse.next({ request: { headers } });
  }
  const url = new URL("/sign-in", request.url);
  url.searchParams.set("next", path);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard", "/onboarding", "/o/:path*"],
};
