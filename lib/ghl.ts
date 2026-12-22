const LOCATION_ID = "xvog8xzoz2M7MlTSlyLd";
const GHL_BASE = "https://services.leadconnectorhq.com";
const PRO_MEMBER_TAG = "pro member";
const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ProCheckResult =
  | { ok: true; isProMember: true; couponCode: "PROMEMBER50" }
  | { ok: true; isProMember: false }
  | { ok: false; status: 400 | 502 | 503; error: string };

type GhlContact = {
  email?: unknown;
  emailLowerCase?: unknown;
  tags?: unknown;
};

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function parseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = normalizeEmail(raw);
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return null;
  }
  return email;
}

function contactEmail(contact: GhlContact): string {
  if (typeof contact.email === "string" && contact.email.trim()) {
    return normalizeEmail(contact.email);
  }
  if (typeof contact.emailLowerCase === "string") {
    return normalizeEmail(contact.emailLowerCase);
  }
  return "";
}

function tagName(tag: unknown): string {
  if (typeof tag === "string") return tag;
  if (tag && typeof tag === "object") {
    const record = tag as { name?: unknown; tag?: unknown };
    if (typeof record.name === "string") return record.name;
    if (typeof record.tag === "string") return record.tag;
  }
  return "";
}

export function hasProMemberTag(tags: unknown): boolean {
  if (!Array.isArray(tags)) return false;
  return tags.some((tag) => tagName(tag).toLowerCase().trim() === PRO_MEMBER_TAG);
}

function ghlHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Version: "2021-07-28",
    Accept: "application/json",
  };
}

async function fetchJson(
  url: string,
  init: RequestInit,
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(10_000),
  });
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { ok: response.ok, status: response.status, data };
}

function contactsFrom(data: unknown): GhlContact[] {
  if (!data || typeof data !== "object") return [];
  const contacts = (data as { contacts?: unknown }).contacts;
  return Array.isArray(contacts) ? (contacts as GhlContact[]) : [];
}

async function lookupByQuery(email: string, token: string): Promise<GhlContact[] | null> {
  const url = `${GHL_BASE}/contacts/?locationId=${encodeURIComponent(LOCATION_ID)}&query=${encodeURIComponent(email)}&limit=20`;
  const result = await fetchJson(url, { headers: ghlHeaders(token) });
  if (!result.ok) return null;
  return contactsFrom(result.data);
}

async function lookupBySearch(email: string, token: string): Promise<GhlContact[] | null> {
  const result = await fetchJson(`${GHL_BASE}/contacts/search`, {
    method: "POST",
    headers: {
      ...ghlHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      locationId: LOCATION_ID,
      pageLimit: 20,
      query: email,
    }),
  });
  if (!result.ok) return null;
  return contactsFrom(result.data);
}

function findMatchingContact(contacts: GhlContact[], email: string): GhlContact | undefined {
  return contacts.find((contact) => contactEmail(contact) === email);
}

export async function checkProMember(rawEmail: unknown): Promise<ProCheckResult> {
  const token = process.env.TAXCURE360_GHL_TOKEN?.trim();
  if (!token) {
    return { ok: false, status: 503, error: "Service not configured" };
  }

  const email = parseEmail(rawEmail);
  if (!email) {
    return { ok: false, status: 400, error: "A valid email is required" };
  }

  try {
    const queried = await lookupByQuery(email, token);
    const contacts = queried ?? (await lookupBySearch(email, token));
    if (!contacts) {
      return { ok: false, status: 502, error: "Lookup failed" };
    }

    const match = findMatchingContact(contacts, email);
    if (match && hasProMemberTag(match.tags)) {
      return { ok: true, isProMember: true, couponCode: "PROMEMBER50" };
    }
    return { ok: true, isProMember: false };
  } catch {
    return { ok: false, status: 502, error: "Lookup failed" };
  }
}

export function isConfigured(): boolean {
  return Boolean(process.env.TAXCURE360_GHL_TOKEN?.trim());
}
