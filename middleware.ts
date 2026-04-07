import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login"];

function isAuthBypassEnabled() {
  const raw = process.env.NEXT_PUBLIC_AUTH_BYPASS;
  if (!raw) return false;
  return ["1", "true", "yes", "on"].includes(raw.toLowerCase());
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Test mode: allow all routes without login.
  if (isAuthBypassEnabled()) {
    return NextResponse.next();
  }

  // Allow public paths and Next.js internals
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Check for auth session cookie set by Firebase Auth
  const session = request.cookies.get("session")?.value;
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
