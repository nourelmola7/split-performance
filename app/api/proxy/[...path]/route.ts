import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  AUTH_SESSION_COOKIE,
  getAuthCookieOptions
} from "@/lib/auth/session";
import { getBackendApiBaseUrl } from "@/lib/server/env";
import {
  appendForwardedRequestHeaders,
  createProxiedResponseHeaders
} from "@/lib/server/proxy-headers";

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

export async function DELETE(request: Request, context: RouteContext) {
  return proxyRequest(request, context);
}

export async function GET(request: Request, context: RouteContext) {
  return proxyRequest(request, context);
}

export async function PATCH(request: Request, context: RouteContext) {
  return proxyRequest(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  return proxyRequest(request, context);
}

async function proxyRequest(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const requestUrl = new URL(request.url);
  const backendUrl = new URL(
    `${getBackendApiBaseUrl()}/${path.map(encodeURIComponent).join("/")}${requestUrl.search}`
  );
  const headers = new Headers();

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  appendForwardedRequestHeaders(request.headers, headers);

  const contentType = request.headers.get("content-type");

  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  const backendResponse = await fetch(backendUrl, {
    body:
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : await request.text(),
    cache: "no-store",
    headers,
    method: request.method
  });
  const response = new NextResponse(await backendResponse.text(), {
    headers: createProxiedResponseHeaders(backendResponse.headers),
    status: backendResponse.status
  });

  if (backendResponse.status === 401) {
    const expiredCookieOptions = {
      ...getAuthCookieOptions(),
      maxAge: 0
    };

    response.cookies.set(AUTH_SESSION_COOKIE, "", expiredCookieOptions);
    response.cookies.set(ACCESS_TOKEN_COOKIE, "", expiredCookieOptions);
  }

  return response;
}
