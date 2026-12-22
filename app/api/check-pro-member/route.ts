import { NextRequest, NextResponse } from "next/server";
import { authorizeCheckout } from "@/lib/auth";
import { corsHeaders } from "@/lib/cors";
import { checkProMember } from "@/lib/ghl";
import { allowRequest, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function json(request: Request, body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: corsHeaders(request) });
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function GET(request: NextRequest) {
  return json(request, { error: "Method not allowed" }, 405);
}

export async function POST(request: NextRequest) {
  if (!allowRequest(clientKey(request))) {
    return json(request, { error: "Too many requests" }, 429);
  }

  const auth = authorizeCheckout(request);
  if (auth === "missing-config") {
    return json(request, { error: "Service not configured" }, 503);
  }
  if (auth === "unauthorized") {
    return json(request, { error: "Unauthorized" }, 401);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > 2048) {
    return json(request, { error: "Request too large" }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(request, { error: "Invalid JSON body" }, 400);
  }

  const email =
    body && typeof body === "object" && "email" in body
      ? (body as { email: unknown }).email
      : undefined;

  const result = await checkProMember(email);
  if (!result.ok) {
    return json(request, { error: result.error }, result.status);
  }
  if (result.isProMember) {
    return json(request, { isProMember: true, couponCode: result.couponCode });
  }
  return json(request, { isProMember: false });
}
