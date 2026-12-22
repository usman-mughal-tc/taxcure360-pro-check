const ALLOWED_ORIGINS = new Set([
  "https://api.taxcure360.com",
  "https://app.taxcure360.com",
  "https://taxcure360.com",
  "https://www.taxcure360.com",
]);

export function corsHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-checkout-key",
    Vary: "Origin",
  };

  const origin = request.headers.get("origin")?.trim();
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}
