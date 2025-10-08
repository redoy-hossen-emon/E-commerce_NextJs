import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import {
  admin_dashboard,
  user_dashboard,
  web_login,
  web_home, // ✅ Added
} from "./routes/websiteRoute";

export async function middleware(request) {
  try {
    const pathname = request.nextUrl.pathname;
    const hasToken = request.cookies.has("access_token");

    // No token → allow /auth, otherwise redirect
    if (!hasToken) {
      if (!pathname.startsWith("/auth")) {
        return NextResponse.redirect(new URL(web_login, request.nextUrl)); // ✅ or web_home if you prefer
      }
      return NextResponse.next();
    }

    // Verify token
    const access_token = request.cookies.get("access_token")?.value; // ✅ fixed
    const { payload } = await jwtVerify(
      access_token,
      new TextEncoder().encode(process.env.SECRET_KEY)
    );

    const role = payload.role;

    // Logged-in user trying to access auth routes → redirect to their dashboard
    if (pathname.startsWith("/auth")) {
      return NextResponse.redirect(
        new URL(
          role === "admin" ? admin_dashboard : user_dashboard,
          request.nextUrl
        )
      );
    }

    // Admin access control
    if (pathname.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL(web_login, request.nextUrl)); // ✅ fixed slash
    }

    // User access control
    if (pathname.startsWith("/my-account") && role !== "user") {
      return NextResponse.redirect(new URL(web_login, request.nextUrl));
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Middleware error:", error);
    return NextResponse.redirect(new URL(web_login, request.nextUrl));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/my-account/:path*", "/auth/:path*"],
};
