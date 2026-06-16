import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const isAuthPage = 
    pathname === "/login" || 
    pathname === "/register" ||
    pathname === "/company/login" ||
    pathname === "/company/register" ||
    pathname === "/admin/login";
  
  // Define protected page routes
  const isProtectedPage = 
    pathname.startsWith("/dashboard") || 
    pathname.startsWith("/profile") || 
    pathname.startsWith("/applications") || 
    (pathname.startsWith("/admin") && pathname !== "/admin/login") ||
    (pathname.startsWith("/company") && pathname !== "/company/login" && pathname !== "/company/register");

  if (isAuthPage && refreshToken) {
    let redirectPath = "/dashboard";
    if (pathname.startsWith("/admin")) {
      redirectPath = "/admin";
    } else if (pathname.startsWith("/company")) {
      redirectPath = "/company";
    }
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  if (isProtectedPage && !refreshToken) {
    let redirectPath = "/login";
    if (pathname.startsWith("/admin")) {
      redirectPath = "/admin/login";
    } else if (pathname.startsWith("/company")) {
      redirectPath = "/company/login";
    }
    const loginUrl = new URL(redirectPath, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/profile/:path*",
    "/applications/:path*",
    "/admin/:path*",
    "/company/:path*",
  ],
};
