import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting by key
const memoryStore = new Map<string, RateLimitRecord>();

// Cleanup stale keys every 5 minutes to avoid memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of memoryStore.entries()) {
    if (now > record.resetTime) {
      memoryStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests allowed per window
}

// Default presets for different security tiers
export const RATE_LIMIT_PRESETS: Record<string, RateLimitConfig> = {
  // Strict rate limit for authentication (login, registration)
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 15, // Max 15 attempts per 15 minutes
  },
  // Moderate rate limit for notification polling
  notifications: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 60, // Max 60 requests per minute
  },
  // Rate limit for WhatsApp reminders & messaging triggers
  messaging: {
    windowMs: 10 * 60 * 1000, // 10 minutes
    maxRequests: 20, // Max 20 reminders per 10 minutes
  },
  // Financial payments & invoice updates
  payments: {
    windowMs: 10 * 60 * 1000, // 10 minutes
    maxRequests: 20, // Max 20 transaction calls per 10 mins
  },
  // Standard API protection fallback
  apiDefault: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 120, // Max 120 calls per minute
  },
};

/**
  Check rate limit for a request. Returns null if allowed, or a 429 NextResponse if rate limit exceeded.
 */
export function checkRateLimit(
  request: NextRequest,
  tier: keyof typeof RATE_LIMIT_PRESETS = "apiDefault"
): NextResponse | null {
  const config = RATE_LIMIT_PRESETS[tier] || RATE_LIMIT_PRESETS.apiDefault;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const path = request.nextUrl.pathname;
  const key = `${tier}:${ip}:${path}`;
  const now = Date.now();

  let record = memoryStore.get(key);

  if (!record || now > record.resetTime) {
    record = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    memoryStore.set(key, record);
    return null;
  }

  record.count += 1;

  if (record.count > config.maxRequests) {
    const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);
    return NextResponse.json(
      {
        error: "Too many requests. Rate limit exceeded.",
        message: `Please wait ${retryAfterSeconds} seconds before trying again.`,
        retryAfter: retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": retryAfterSeconds.toString(),
          "X-RateLimit-Limit": config.maxRequests.toString(),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": Math.ceil(record.resetTime / 1000).toString(),
        },
      }
    );
  }

  return null;
}
