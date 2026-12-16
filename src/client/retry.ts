/**
 * Retrying of GET requests that failed for a transient reason.
 *
 * The Duolingo API sometimes answers with a 5xx or resets the connection,
 * and the same request works a few seconds later.
 */

import axios from 'axios';

/** Waits before the second and the third attempt; their count sets the retries. */
const RETRY_DELAYS_MS = [1000, 3000];

/** Random extra wait, so parallel requests do not retry in lockstep. */
const MAX_JITTER_MS = 500;

/** Upper bound for a wait the server asks for with `Retry-After`. */
const MAX_RETRY_AFTER_MS = 5000;

const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);

/**
 * Whether a failed request may succeed when sent again: a 429 or 5xx gateway
 * answer, or no answer at all (connection reset, timeout).
 */
export function isTransientError(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return false;
  if (!err.response) return true;
  return TRANSIENT_STATUSES.has(err.response.status);
}

/**
 * How long to wait before the next attempt: what `Retry-After` asks for
 * (capped), otherwise the given delay plus jitter.
 */
export function retryDelayMs(err: unknown, delayMs: number): number {
  const retryAfter = retryAfterMs(err);
  if (retryAfter !== undefined) return Math.min(retryAfter, MAX_RETRY_AFTER_MS);
  return delayMs + Math.floor(Math.random() * MAX_JITTER_MS);
}

/** The wait a `Retry-After` header asks for, in seconds or as a date. */
function retryAfterMs(err: unknown): number | undefined {
  if (!axios.isAxiosError(err)) return undefined;
  const headers = err.response?.headers as Record<string, unknown> | undefined;
  const value = headers?.['retry-after'];
  if (typeof value !== 'string' || value.trim() === '') return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Run a request, and run it again after a transient failure until
 * RETRY_DELAYS_MS is used up. Throws the last error unchanged.
 */
export async function withRetries<T>(request: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request();
    } catch (err) {
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay === undefined || !isTransientError(err)) throw err;
      await sleep(retryDelayMs(err, delay));
    }
  }
}
