/**
 * Tests for retrying transient API errors.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { DuolingoClient } from '../../src/client/duolingo.js';
import {
  DuolingoAuthError,
  DuolingoClientError,
  DuolingoNotFoundError,
} from '../../src/client/errors.js';
import { isTransientError, retryDelayMs } from '../../src/client/retry.js';

function httpError(status: number, headers: Record<string, string> = {}) {
  return Object.assign(new Error(`HTTP ${status}`), {
    isAxiosError: true,
    response: { status, data: '', headers },
  });
}

function networkError(code = 'ECONNRESET') {
  return Object.assign(new Error('socket hang up'), {
    isAxiosError: true,
    code,
  });
}

describe('isTransientError', () => {
  it.each([429, 500, 502, 503, 504])('retries status %i', (status) => {
    expect(isTransientError(httpError(status))).toBe(true);
  });

  it.each([400, 401, 403, 404, 501])('does not retry status %i', (status) => {
    expect(isTransientError(httpError(status))).toBe(false);
  });

  it('retries errors without a response', () => {
    expect(isTransientError(networkError())).toBe(true);
    expect(isTransientError(networkError('ECONNABORTED'))).toBe(true);
  });

  it('does not retry errors that are not from axios', () => {
    expect(isTransientError(new Error('boom'))).toBe(false);
  });
});

describe('retryDelayMs', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('adds jitter to the given delay', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(retryDelayMs(httpError(503), 1000)).toBe(1250);
  });

  it('uses Retry-After in seconds', () => {
    expect(retryDelayMs(httpError(429, { 'retry-after': '2' }), 1000)).toBe(
      2000,
    );
  });

  it('caps Retry-After', () => {
    expect(retryDelayMs(httpError(503, { 'retry-after': '120' }), 1000)).toBe(
      5000,
    );
  });

  it('uses Retry-After as an HTTP date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    const err = httpError(503, {
      'retry-after': 'Wed, 16 Dec 2026 12:00:03 GMT',
    });
    expect(retryDelayMs(err, 1000)).toBe(3000);
  });

  it('never waits a negative time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    const past = httpError(503, {
      'retry-after': 'Wed, 16 Dec 2026 11:00:00 GMT',
    });
    expect(retryDelayMs(past, 1000)).toBe(0);
    expect(retryDelayMs(httpError(503, { 'retry-after': '-1' }), 1000)).toBe(0);
  });

  it('ignores a missing or invalid Retry-After', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(retryDelayMs(httpError(503, { 'retry-after': '' }), 1000)).toBe(
      1000,
    );
    expect(retryDelayMs(httpError(503, { 'retry-after': 'soon' }), 1000)).toBe(
      1000,
    );
    const noHeaders = Object.assign(new Error('HTTP 503'), {
      isAxiosError: true,
      response: { status: 503, data: '' },
    });
    expect(retryDelayMs(noHeaders, 1000)).toBe(1000);
    expect(retryDelayMs(networkError(), 3000)).toBe(3000);
    expect(retryDelayMs(new Error('boom'), 3000)).toBe(3000);
  });
});

describe('DuolingoClient retries', () => {
  const SHOP = { shopItems: [{ id: 'streak_freeze' }] };

  function clientWith(http: {
    get?: ReturnType<typeof vi.fn>;
    post?: ReturnType<typeof vi.fn>;
    patch?: ReturnType<typeof vi.fn>;
  }): DuolingoClient {
    const client = new DuolingoClient('testuser', 'test-jwt');
    (client as unknown as { http: typeof http }).http = http;
    return client;
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('succeeds when a later attempt does', async () => {
    vi.useFakeTimers();
    const get = vi
      .fn()
      .mockRejectedValueOnce(httpError(503))
      .mockRejectedValueOnce(networkError())
      .mockResolvedValueOnce({ data: SHOP });
    const result = clientWith({ get }).getShopItems();
    await vi.runAllTimersAsync();
    await expect(result).resolves.toEqual(SHOP.shopItems);
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('throws the last error after the last attempt', async () => {
    vi.useFakeTimers();
    const get = vi.fn().mockRejectedValue(httpError(500));
    const result = clientWith({ get }).getShopItems();
    const assertion = expect(result).rejects.toThrow(
      new DuolingoClientError('Duolingo API error 500: ""'),
    );
    await vi.runAllTimersAsync();
    await assertion;
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('throws a network error unchanged after the last attempt', async () => {
    vi.useFakeTimers();
    const err = networkError();
    const get = vi.fn().mockRejectedValue(err);
    const result = clientWith({ get }).getShopItems();
    const assertion = expect(result).rejects.toBe(err);
    await vi.runAllTimersAsync();
    await assertion;
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('does not retry 401 or 404', async () => {
    const get401 = vi.fn().mockRejectedValue(httpError(401));
    await expect(clientWith({ get: get401 }).getShopItems()).rejects.toThrow(
      DuolingoAuthError,
    );
    expect(get401).toHaveBeenCalledTimes(1);

    const get404 = vi.fn().mockRejectedValue(httpError(404));
    await expect(clientWith({ get: get404 }).getShopItems()).rejects.toThrow(
      DuolingoNotFoundError,
    );
    expect(get404).toHaveBeenCalledTimes(1);
  });

  it('does not retry POST or PATCH', async () => {
    const post = vi.fn().mockRejectedValue(httpError(503));
    const patch = vi.fn().mockRejectedValue(httpError(503));
    const get = vi.fn().mockResolvedValue({ data: { id: 1 } });
    const client = clientWith({ get, post, patch });

    await expect(
      (
        client as unknown as {
          makePostRequest: (u: string, b: unknown) => Promise<unknown>;
        }
      ).makePostRequest('https://example.com', {}),
    ).rejects.toThrow(DuolingoClientError);
    await expect(
      (
        client as unknown as {
          makePatchRequest: (u: string, b: unknown) => Promise<unknown>;
        }
      ).makePatchRequest('https://example.com', {}),
    ).rejects.toThrow(DuolingoClientError);
    expect(post).toHaveBeenCalledTimes(1);
    expect(patch).toHaveBeenCalledTimes(1);
  });
});
