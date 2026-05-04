type EnvConfig = {
  AUTH_RATE_LIMIT_MAX: number;
  AUTH_RATE_LIMIT_WINDOW_MS: number;
  CORS_ALLOWED_ORIGINS?: string;
  DATABASE_URL: string;
  LEAD_RATE_LIMIT_MAX: number;
  LEAD_RATE_LIMIT_WINDOW_MS: number;
  PORT: number;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  TRUST_PROXY: boolean;
};

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const authRateLimitMax = config.AUTH_RATE_LIMIT_MAX;
  const authRateLimitWindowMs = config.AUTH_RATE_LIMIT_WINDOW_MS;
  const corsAllowedOrigins = config.CORS_ALLOWED_ORIGINS;
  const databaseUrl = config.DATABASE_URL;
  const leadRateLimitMax = config.LEAD_RATE_LIMIT_MAX;
  const leadRateLimitWindowMs = config.LEAD_RATE_LIMIT_WINDOW_MS;
  const port = config.PORT;
  const jwtSecret = config.JWT_SECRET;
  const jwtExpiresIn = config.JWT_EXPIRES_IN;
  const trustProxy = config.TRUST_PROXY;

  if (typeof databaseUrl !== "string" || databaseUrl.length === 0) {
    throw new Error("DATABASE_URL is required");
  }

  if (typeof jwtSecret !== "string" || jwtSecret.length < 16) {
    throw new Error("JWT_SECRET must be set and at least 16 characters");
  }

  if (typeof jwtExpiresIn !== "string" || jwtExpiresIn.length === 0) {
    throw new Error("JWT_EXPIRES_IN is required");
  }

  const normalizedPort =
    typeof port === "string" && port.length > 0 ? Number.parseInt(port, 10) : 4000;

  if (Number.isNaN(normalizedPort)) {
    throw new Error("PORT must be a valid number");
  }

  const normalizedAuthRateLimitMax = normalizePositiveInteger(authRateLimitMax, 5);
  const normalizedAuthRateLimitWindowMs = normalizePositiveInteger(
    authRateLimitWindowMs,
    60_000
  );
  const normalizedLeadRateLimitMax = normalizePositiveInteger(leadRateLimitMax, 5);
  const normalizedLeadRateLimitWindowMs = normalizePositiveInteger(
    leadRateLimitWindowMs,
    300_000
  );

  return {
    AUTH_RATE_LIMIT_MAX: normalizedAuthRateLimitMax,
    AUTH_RATE_LIMIT_WINDOW_MS: normalizedAuthRateLimitWindowMs,
    CORS_ALLOWED_ORIGINS:
      typeof corsAllowedOrigins === "string" && corsAllowedOrigins.trim().length > 0
        ? corsAllowedOrigins
        : undefined,
    DATABASE_URL: databaseUrl,
    LEAD_RATE_LIMIT_MAX: normalizedLeadRateLimitMax,
    LEAD_RATE_LIMIT_WINDOW_MS: normalizedLeadRateLimitWindowMs,
    PORT: normalizedPort,
    JWT_SECRET: jwtSecret,
    JWT_EXPIRES_IN: jwtExpiresIn,
    TRUST_PROXY:
      trustProxy === "1" ||
      trustProxy === "true" ||
      trustProxy === true
  };
}

function normalizePositiveInteger(value: unknown, fallbackValue: number) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return fallbackValue;
  }

  const parsedValue = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    throw new Error("Expected a positive integer environment value");
  }

  return parsedValue;
}
