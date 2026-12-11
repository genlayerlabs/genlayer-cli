/**
 * Retry for read calls that an RPC rejected for rate limiting.
 *
 * GenLayer nodes limit eth_* per IP and answer -32005 "rate limit exceeded";
 * Conduit answers -32017 "Rate Limit Exceeded". Both come back as a JSON-RPC
 * error in an HTTP 200, which the genlayer-js transport does not retry (it
 * retries HTTP 429 only), so one limited call used to fail a whole listing.
 */

const RATE_LIMIT_CODES = new Set([-32005, -32017, 429]);
const RATE_LIMIT_MESSAGE = /rate.?limit/i;

export interface RateLimitRetryOptions {
  /** Retries after the first attempt. */
  retries?: number;
  /** Delay before the first retry; doubles on each retry, with jitter. */
  baseDelayMs?: number;
  maxDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
}

const DEFAULTS = {retries: 6, baseDelayMs: 500, maxDelayMs: 8_000};

export function isRateLimited(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: any = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if (RATE_LIMIT_CODES.has(Number(current.code)) || RATE_LIMIT_CODES.has(Number(current.status))) return true;
    for (const text of [current.message, current.details, current.shortMessage]) {
      if (typeof text === "string" && RATE_LIMIT_MESSAGE.test(text)) return true;
    }
    current = current.cause;
  }
  return false;
}

export async function retryOnRateLimit<T>(fn: () => Promise<T>, options: RateLimitRetryOptions = {}): Promise<T> {
  const {retries, baseDelayMs, maxDelayMs} = {...DEFAULTS, ...options};
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)));
  const random = options.random ?? Math.random;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= retries || !isRateLimited(error)) throw error;
      const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
      // Full jitter so concurrent callers that were limited together do not retry together.
      await sleep(Math.round(ceiling / 2 + random() * (ceiling / 2)));
    }
  }
}

/**
 * Wraps a read-only client so every method call that returns a promise is
 * retried on rate limiting. Only for clients that do not send transactions:
 * a whole method is re-run, which is safe for reads only.
 */
export function withRateLimitRetry<T extends object>(client: T, options: RateLimitRetryOptions = {}): T {
  silenceRateLimitLogs();
  return new Proxy(client, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        const first = Reflect.apply(value, target, args);
        if (!(first instanceof Promise)) return first;
        let used = false;
        return retryOnRateLimit(() => {
          if (!used) {
            used = true;
            return first;
          }
          return Reflect.apply(value, target, args);
        }, options);
      };
    },
  });
}

/**
 * The genlayer-js transport prints every RPC error to stderr before throwing
 * it. Rate-limit errors are retried here, so their lines are dropped; if the
 * retries run out, the command reports the error itself.
 */
export function dropRateLimitLogs(log: (...args: unknown[]) => void): (...args: unknown[]) => void {
  return (...args: unknown[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].startsWith("GenLayer RPC error") &&
      args.slice(1).some(arg => (typeof arg === "string" && RATE_LIMIT_MESSAGE.test(arg)) || isRateLimited(arg))
    ) {
      return;
    }
    log(...args);
  };
}

let silenced = false;

function silenceRateLimitLogs(): void {
  if (silenced) return;
  silenced = true;
  console.error = dropRateLimitLogs(console.error.bind(console));
}
