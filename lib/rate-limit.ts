const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_CLIENT = 10;
const MAX_REQUESTS_GLOBAL = 60;
const MAX_BUCKETS = 5_000;

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let globalBucket: Bucket = { count: 0, resetAt: 0 };

function prune(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size < MAX_BUCKETS) return;
  const oldest = buckets.keys().next().value;
  if (oldest) buckets.delete(oldest);
}

function hit(bucket: Bucket, now: number, max: number): { allowed: boolean; bucket: Bucket } {
  if (bucket.resetAt <= now) {
    return { allowed: true, bucket: { count: 1, resetAt: now + WINDOW_MS } };
  }
  if (bucket.count >= max) {
    return { allowed: false, bucket };
  }
  return { allowed: true, bucket: { count: bucket.count + 1, resetAt: bucket.resetAt } };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 128);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 128);
  return "unknown";
}

export function allowRequest(key: string): boolean {
  const now = Date.now();
  prune(now);

  const globalHit = hit(globalBucket, now, MAX_REQUESTS_GLOBAL);
  globalBucket = globalHit.bucket;
  if (!globalHit.allowed) return false;

  const current = buckets.get(key) ?? { count: 0, resetAt: 0 };
  const clientHit = hit(current, now, MAX_REQUESTS_PER_CLIENT);
  buckets.set(key, clientHit.bucket);
  return clientHit.allowed;
}
