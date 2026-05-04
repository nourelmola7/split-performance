import { isUserRole, type AuthUser, type UserRole } from "@/lib/auth/types";

export const AUTH_SESSION_COOKIE = "split_performance_session";
export const ACCESS_TOKEN_COOKIE = "split_performance_access_token";
export const DEFAULT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

type BackendRole = "ADMIN" | "COACH" | "PLAYER";

type SessionPayload = {
  exp: number;
  iat: number;
  user: AuthUser;
};

const roleDashboardPaths: Record<UserRole, string> = {
  Admin: "/dashboard/admin",
  Coach: "/dashboard/coach",
  Player: "/dashboard/player"
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function getRoleDashboardPath(role: UserRole) {
  return roleDashboardPaths[role];
}

export function getRequiredRoleFromPath(pathname: string): UserRole | null {
  if (pathname.startsWith("/dashboard/admin")) {
    return "Admin";
  }

  if (pathname.startsWith("/dashboard/coach")) {
    return "Coach";
  }

  if (pathname.startsWith("/dashboard/player")) {
    return "Player";
  }

  return null;
}

export function mapBackendRole(role: BackendRole | UserRole | undefined): UserRole | null {
  if (!role) {
    return null;
  }

  if (isUserRole(role)) {
    return role;
  }

  if (role === "ADMIN") {
    return "Admin";
  }

  if (role === "COACH") {
    return "Coach";
  }

  if (role === "PLAYER") {
    return "Player";
  }

  return null;
}

export function getSessionMaxAgeSeconds() {
  const rawValue = process.env.AUTH_SESSION_MAX_AGE_SECONDS;

  if (!rawValue) {
    return DEFAULT_SESSION_MAX_AGE_SECONDS;
  }

  const parsedValue = Number.parseInt(rawValue, 10);
  return Number.isFinite(parsedValue) && parsedValue > 0
    ? parsedValue
    : DEFAULT_SESSION_MAX_AGE_SECONDS;
}

export function getAuthCookieOptions(maxAge = getSessionMaxAgeSeconds()) {
  return {
    httpOnly: true,
    maxAge,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production"
  };
}

export async function createSignedSessionValue(
  user: AuthUser,
  maxAge = getSessionMaxAgeSeconds()
) {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const payload = bytesToBase64Url(
    encoder.encode(
      JSON.stringify({
        exp: nowInSeconds + maxAge,
        iat: nowInSeconds,
        user
      } satisfies SessionPayload)
    )
  );
  const signature = await signValue(payload);

  return `${payload}.${signature}`;
}

export async function parseAuthSession(value: string | null | undefined): Promise<AuthUser | null> {
  if (!value) {
    return null;
  }

  const [payloadSegment, signatureSegment] = value.split(".");

  if (!payloadSegment || !signatureSegment) {
    return null;
  }

  const isSignatureValid = await verifySignature(payloadSegment, signatureSegment);

  if (!isSignatureValid) {
    return null;
  }

  try {
    const payload = JSON.parse(
      decoder.decode(base64UrlToBytes(payloadSegment))
    ) as Partial<SessionPayload>;

    if (
      typeof payload.exp !== "number" ||
      payload.exp <= Math.floor(Date.now() / 1000) ||
      !payload.user ||
      typeof payload.user.id !== "string" ||
      typeof payload.user.name !== "string" ||
      !isUserRole(payload.user.role)
    ) {
      return null;
    }

    return {
      id: payload.user.id,
      name: payload.user.name,
      role: payload.user.role
    };
  } catch {
    return null;
  }
}

async function signValue(value: string) {
  const key = await getSigningKey();
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

async function verifySignature(value: string, signature: string) {
  const key = await getSigningKey();
  return crypto.subtle.verify(
    "HMAC",
    key,
    base64UrlToBytes(signature),
    encoder.encode(value)
  );
}

async function getSigningKey() {
  const sessionSecret = process.env.SESSION_SECRET;

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters");
  }

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(sessionSecret),
    { hash: "SHA-256", name: "HMAC" },
    false,
    ["sign", "verify"]
  );
}

function bytesToBase64Url(value: Uint8Array) {
  let binary = "";

  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }

  const base64 = btoa(binary);

  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/u, "");
}

function base64UrlToBytes(value: string) {
  const normalizedValue = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalizedValue.length % 4)) % 4);
  const base64 = `${normalizedValue}${padding}`;
  const binary = atob(base64);

  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
