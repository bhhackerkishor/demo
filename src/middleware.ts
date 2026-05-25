import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose"; // We use jose because standard jsonwebtoken lacks edge runtime compatibility in Next.js middleware!

const JWT_SECRET_STRING = process.env.JWT_SECRET || "edu_startup_space_secret_key_2026_glow";
const encodedSecret = new TextEncoder().encode(JWT_SECRET_STRING);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Define protected path patterns
  const isDashboardPage = pathname.startsWith("/dashboard");
  const isAdminPage = pathname.startsWith("/admin");
  const isApiAdmin = pathname.startsWith("/api/admin") || pathname.startsWith("/api/upload");

  // Skip validation if not trying to access protected paths
  if (!isDashboardPage && !isAdminPage && !isApiAdmin) {
    return NextResponse.next();
  }

  const tokenCookie = req.cookies.get("token");
  const token = tokenCookie?.value;

  // 1. Missing session token
  if (!token) {
    if (isApiAdmin) {
      return NextResponse.json({ error: "Access denied. Token missing." }, { status: 401 });
    }
    // Redirect web page visitors to login
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // 2. Decode & verify token using edge-compatible jose library
    const { payload } = await jose.jwtVerify(token, encodedSecret);
    const role = payload.role as string;

    // 3. Admin restrictions checking
    if (isAdminPage || isApiAdmin) {
      if (role !== "admin") {
        if (isApiAdmin) {
          return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
        }
        // Redirect standard students away from admin pages
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // 4. Set custom headers to propagate user metadata cleanly to downstream Route Handlers & Server Actions!
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-user-id", payload.userId as string);
    requestHeaders.set("x-user-email", payload.email as string);
    requestHeaders.set("x-user-role", role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    console.error("Middleware JWT verification failure:", error);
    // Invalid token, delete session and redirect
    if (isApiAdmin) {
      return NextResponse.json({ error: "Access forbidden. Invalid or expired token." }, { status: 401 });
    }
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete("token");
    return response;
  }
}

// Config to specify matching paths
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/upload/:path*",
  ],
};
