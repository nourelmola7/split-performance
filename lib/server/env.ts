const isProduction = process.env.NODE_ENV === "production";

export function getBackendApiBaseUrl() {
  const configuredUrl =
    process.env.BACKEND_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  if (!isProduction) {
    return "http://localhost:4000/api/v1";
  }

  throw new Error("BACKEND_API_BASE_URL must be configured in production");
}
