import { NextResponse } from "next/server";

import { type AuthUser } from "@/lib/auth/types";
import {
  ACCESS_TOKEN_COOKIE,
  AUTH_SESSION_COOKIE,
  createSignedSessionValue,
  getAuthCookieOptions,
  mapBackendRole
} from "@/lib/auth/session";
import {
  appendForwardedRequestHeaders,
  createProxiedResponseHeaders
} from "@/lib/server/proxy-headers";
import { getBackendApiBaseUrl } from "@/lib/server/env";

type BackendLoginResponse = {
  access_token?: string;
  user?: {
    id?: string;
    name?: string;
    role?: "ADMIN" | "COACH" | "PLAYER";
  };
};

export async function POST(request: Request) {
  const headers = new Headers({
    "Content-Type": request.headers.get("content-type") ?? "application/json"
  });

  appendForwardedRequestHeaders(request.headers, headers);

  const backendResponse = await fetch(`${getBackendApiBaseUrl()}/auth/login`, {
    body: await request.text(),
    cache: "no-store",
    headers,
    method: "POST"
  });

  const rawBody = await backendResponse.text();

  if (!backendResponse.ok) {
    return new NextResponse(rawBody, {
      headers: createProxiedResponseHeaders(backendResponse.headers),
      status: backendResponse.status
    });
  }

  const parsedBody = JSON.parse(rawBody) as BackendLoginResponse;
  const normalizedRole = mapBackendRole(parsedBody.user?.role);

  if (
    typeof parsedBody.access_token !== "string" ||
    typeof parsedBody.user?.id !== "string" ||
    typeof parsedBody.user?.name !== "string" ||
    !normalizedRole
  ) {
    return NextResponse.json(
      {
        message: "Authentication service returned an invalid response"
      },
      {
        status: 502
      }
    );
  }

  const user: AuthUser = {
    id: parsedBody.user.id,
    name: parsedBody.user.name,
    role: normalizedRole
  };
  const response = NextResponse.json({
    data: {
      user
    }
  });
  const sessionCookieOptions = getAuthCookieOptions();

  response.cookies.set(
    AUTH_SESSION_COOKIE,
    await createSignedSessionValue(user),
    sessionCookieOptions
  );
  response.cookies.set(
    ACCESS_TOKEN_COOKIE,
    parsedBody.access_token,
    sessionCookieOptions
  );

  return response;
}
