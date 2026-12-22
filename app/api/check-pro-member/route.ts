import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/cors";
import { checkProMember } from "@/lib/ghl";
import { allowRequest, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

async function respond(email: unknown, request: Request) {
  if (!allowRequest(clientKey(request))) {
    return json({ error: "Too many requests" }, 429);
  }

  const result = await checkProMember(email);
  if (!result.ok) {
    return json({ error: result.error }, result.status);
  }
  if (result.isProMember) {
    return json({ isProMember: true, couponCode: result.couponCode });
  }
  return json({ isProMember: false });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  return respond(request.nextUrl.searchParams.get("email"), request);
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > 2048) {
    return json({ error: "Request too large" }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const email =
    body && typeof body === "object" && "email" in body
      ? (body as { email: unknown }).email
      : undefined;
  return respond(email, request);
}
