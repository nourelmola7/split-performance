import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  AUTH_SESSION_COOKIE,
  getAuthCookieOptions
} from "@/lib/auth/session";
import { getBackendApiBaseUrl } from "@/lib/server/env";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  if (accessToken) {
    try {
      await fetch(`${getBackendApiBaseUrl()}/auth/logout`, {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${accessToken}`
        },
        method: "POST"
      });
    } catch {
      // Clear cookies even if backend logout telemetry fails.
    }
  }

  const response = NextResponse.json({
    data: {
      loggedOut: true
    }
  });
  const expiredCookieOptions = {
    ...getAuthCookieOptions(),
    maxAge: 0
  };

  response.cookies.set(AUTH_SESSION_COOKIE, "", expiredCookieOptions);
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", expiredCookieOptions);

  return response;
}
