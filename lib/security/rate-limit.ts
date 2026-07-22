/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * This is intentionally simple and process-local — adequate for a single-region
 * demo deployment and for local development. For multi-instance production,
 * swap the backing store for Upstash Redis / Supabase without changing callers.
 */

import { safetyLimits } from "@/lib/config";

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetInSeconds: number;
}

export function checkRateLimit(
  identifier: string,
  options?: { max?: number; windowSeconds?: number },
): RateLimitResult {
  const max = options?.max ?? safetyLimits.rateLimitMaxRequests;
  const windowMs = (options?.windowSeconds ?? safetyLimits.rateLimitWindowSeconds) * 1000;
  const now = Date.now();
  const windowStart = now - windowMs;

  const bucket = buckets.get(identifier) ?? { timestamps: [] };
  // Drop timestamps outside the current window.
  bucket.timestamps = bucket.timestamps.filter((t) => t > windowStart);

  const allowed = bucket.timestamps.length < max;
  if (allowed) {
    bucket.timestamps.push(now);
  }
  buckets.set(identifier, bucket);

  const oldest = bucket.timestamps[0] ?? now;
  const resetInSeconds = Math.max(
    0,
    Math.ceil((oldest + windowMs - now) / 1000),
  );

  return {
    allowed,
    remaining: Math.max(0, max - bucket.timestamps.length),
    limit: max,
    resetInSeconds,
  };
}

/** Best-effort client identifier from request headers. */
export function clientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") || "anonymous";
}
