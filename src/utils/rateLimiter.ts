interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory IP registry Map
const ipRegistry = new Map<string, RateLimitRecord>();

/**
 * Validates request threshold. Returns true if IP has breached rate limits.
 */
export function checkRateLimit(
  ipAddress: string, 
  maxRequests: number = 10, 
  windowDurationMs: number = 60000
): boolean {
  const now = Date.now();
  const record = ipRegistry.get(ipAddress);

  if (!record) {
    ipRegistry.set(ipAddress, {
      count: 1,
      resetTime: now + windowDurationMs,
    });
    return false;
  }

  // If time window has fully elapsed, reset IP counter record
  if (now > record.resetTime) {
    ipRegistry.set(ipAddress, {
      count: 1,
      resetTime: now + windowDurationMs,
    });
    return false;
  }

  record.count++;
  
  if (record.count > maxRequests) {
    console.warn(`🚨 [Rate Limiter] Blocked spam requests from IP: ${ipAddress}`);
    return true;
  }

  return false;
}
