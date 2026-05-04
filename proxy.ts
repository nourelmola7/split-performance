import { NextResponse, type NextRequest } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  AUTH_SESSION_COOKIE,
  getRequiredRoleFromPath,
  getRoleDashboardPath,
  parseAuthSession
} from "@/lib/auth/session";

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const session = await parseAuthSession(request.cookies.get(AUTH_SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete(AUTH_SESSION_COOKIE);
      response.cookies.delete(ACCESS_TOKEN_COOKIE);
      return response;
    }

    if (pathname === "/dashboard") {
      return NextResponse.redirect(new URL(getRoleDashboardPath(session.role), request.url));
    }

    const requiredRole = getRequiredRoleFromPath(pathname);

    if (requiredRole && requiredRole !== session.role) {
      return NextResponse.redirect(new URL(getRoleDashboardPath(session.role), request.url));
    }
  }

  if (pathname === "/auth/login" && request.method === "GET" && session) {
    return NextResponse.redirect(new URL(getRoleDashboardPath(session.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/login"]
};
