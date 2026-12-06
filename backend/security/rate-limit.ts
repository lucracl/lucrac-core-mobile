
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requests = new Map<string, RateLimitEntry>();

let operations = 0;

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();

  let entry = requests.get(key);

  if (!entry || now >= entry.resetAt) {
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

  operations++;

  // Limpiar registros vencidos periódicamente
  if (operations % 100 === 0) {
    for (const [storedKey, storedEntry] of requests) {
      if (now >= storedEntry.resetAt) {
        requests.delete(storedKey);
      }
    }
  }

  return {
    allowed: true,
    retryAfterSeconds: 0
  };
      }
