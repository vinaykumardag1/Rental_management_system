import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/jwt";
import { checkRateLimit } from "./lib/rateLimit";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate Limiting Enforcement for key sensitive endpoints
  if (pathname.startsWith("/api/")) {
    let rateLimitResult: NextResponse | null = null;

    if (pathname.startsWith("/api/auth/login") || pathname.startsWith("/api/auth/register")) {
      rateLimitResult = checkRateLimit(request, "auth");
    } else if (pathname.startsWith("/api/notifications")) {
      rateLimitResult = checkRateLimit(request, "notifications");
    } else if (pathname.startsWith("/api/public/webhooks/whatsapp")) {
      rateLimitResult = null;
    } else if (pathname.includes("/remind") || pathname.includes("/whatsapp")) {
      rateLimitResult = checkRateLimit(request, "messaging");
    } else if (pathname.includes("/payment")) {
      rateLimitResult = checkRateLimit(request, "payments");
    } else {
      rateLimitResult = checkRateLimit(request, "apiDefault");
    }

    if (rateLimitResult) {
      return rateLimitResult;
    }
  }

  // Define public paths that bypass auth checks
  const isPublicPath =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/register/") || // Public tenant registration pages
    (pathname.startsWith("/api/auth") && pathname !== "/api/auth/me") ||
    pathname.startsWith("/api/public") ||
    pathname.startsWith("/api/voice/webhook") ||
    pathname === "/" ||
    pathname === "/favicon.ico" ||
    pathname.includes("_next");

  if (isPublicPath) {
    return NextResponse.next();
  }

  // Extract token from cookies or Authorization header
  let token = request.cookies.get("accessToken")?.value;
  const authHeader = request.headers.get("authorization");

  if (!token && authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  // Unauthorized access
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized access, token missing" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Verify token
  const payload = await verifyToken(token);
  if (!payload) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Session expired, please login again" }, { status: 401 });
    }
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("accessToken");
    return response;
  }

  // Enforce role-based dashboard access
  const userRole = payload.role as string;

  // Forward user information to downstream API routes in headers
  // Sanitize headers to prevent client header spoofing
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-user-id", (payload.id as string) || "");
  requestHeaders.set("x-user-role", userRole || "");
  requestHeaders.set("x-user-email", (payload.email as string) || "");

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images|next.svg|vercel.svg).*)",
  ],
};
