const FORWARDED_REQUEST_HEADER_NAMES = [
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-port",
  "x-forwarded-proto",
  "x-real-ip"
] as const;

const PROXIED_RESPONSE_HEADER_NAMES = [
  "content-type",
  "retry-after",
  "www-authenticate",
  "x-rate-limit-limit",
  "x-rate-limit-remaining",
  "x-rate-limit-reset"
] as const;

export function appendForwardedRequestHeaders(source: Headers, target: Headers) {
  for (const headerName of FORWARDED_REQUEST_HEADER_NAMES) {
    const headerValue = source.get(headerName);

    if (headerValue) {
      target.set(headerName, headerValue);
    }
  }
}

export function createProxiedResponseHeaders(source: Headers) {
  const headers = new Headers();

  for (const headerName of PROXIED_RESPONSE_HEADER_NAMES) {
    const headerValue = source.get(headerName);

    if (headerValue) {
      headers.set(headerName, headerValue);
    }
  }

  if (!headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  return headers;
}
