"use client";

type ApiRequestOptions = {
  auth?: boolean;
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
};

const API_BASE_URL = "/api/proxy";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}) {
  const headers = new Headers();

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: "same-origin",
    headers,
    method: options.method ?? "GET"
  });

  const rawText = await response.text();
  const parsedBody = rawText ? (JSON.parse(rawText) as { data?: T; message?: string | string[] }) : null;

  if (!response.ok) {
    const message = Array.isArray(parsedBody?.message)
      ? parsedBody?.message[0]
      : parsedBody?.message;

    if (response.status === 401 && typeof window !== "undefined" && options.auth !== false) {
      window.location.replace("/auth/login");
    }

    throw new ApiError(message ?? "Request failed", response.status);
  }

  if (parsedBody && "data" in parsedBody) {
    return parsedBody.data as T;
  }

  return parsedBody as T;
}
