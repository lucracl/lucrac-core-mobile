
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requests = new Map<string, RateLimitEntry>();

const MAX_TRACKED_KEYS = 10_000;

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  if (
    !key.trim() ||
    !Number.isInteger(maxRequests) ||
    maxRequests < 1 ||
    !Number.isFinite(windowMs) ||
    windowMs <= 0
  ) {
    throw new Error("Parámetros de rate limit inválidos.");
  }

  const now = Date.now();
  let entry = requests.get(key);

  if (!entry || now >= entry.resetAt) {
    if (!entry && requests.size >= MAX_TRACKED_KEYS) {
      for (const [storedKey, storedEntry] of requests) {
        if (now >= storedEntry.resetAt) {
          requests.delete(storedKey);
        }
      }

      if (requests.size >= MAX_TRACKED_KEYS) {
        return {
          allowed: false,
          retryAfterSeconds: 1
        };
      }
    }

    entry = {
      count: 1,
      resetAt: now + windowMs
    };

    requests.set(key, entry);
  } else if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((entry.resetAt - now) / 1000)
      )
    };
  } else {
    entry.count++;
  }

  return {
    allowed: true,
    retryAfterSeconds: 0
  };
}
