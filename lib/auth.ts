import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function secretsEqual(provided: string, expected: string): boolean {
  return timingSafeEqual(digest(provided), digest(expected));
}

export function readCheckoutKey(request: Request): string {
  const headerKey = request.headers.get("x-checkout-key")?.trim();
  if (headerKey) return headerKey;

  const authorization = request.headers.get("authorization")?.trim() ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? "";
}

export function checkoutKeyConfigured(): boolean {
  return Boolean(process.env.CHECKOUT_API_KEY?.trim());
}

export function authorizeCheckout(request: Request): "ok" | "missing-config" | "unauthorized" {
  const expected = process.env.CHECKOUT_API_KEY?.trim() ?? "";
  if (!expected) return "missing-config";

  const provided = readCheckoutKey(request);
  if (!provided || !secretsEqual(provided, expected)) {
    return "unauthorized";
  }
  return "ok";
}
