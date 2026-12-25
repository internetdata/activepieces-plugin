import { afterEach, expect, test, vi } from 'vitest';
import { internetdataAuth } from '../src/lib/auth';
import { API_KEY, stubApi } from './helpers';

afterEach(() => vi.restoreAllMocks());

const saved = () => internetdataAuth.validate?.({ auth: ` ${API_KEY} ` } as never);

test('saves a key the API answers for', async () => {
  const seen = stubApi(() => ({ body: { plan: { id: 'free' } } }));
  expect(await saved()).toEqual({ valid: true });
  expect(seen.map((r) => `${r.path} ${r.headers.get('authorization')}`)).toEqual([`/api/v1/entitlement Bearer ${API_KEY}`]);
});

test('saves no key on what something else on the way answered with, though it was a 200', async () => {
  for (const body of ['<html>Sign in to the network</html>', '', [], { error: 'blocked by policy' }]) {
    stubApi(() => ({ body }));
    expect(await saved(), JSON.stringify(body)).toMatchObject({ valid: false, error: expect.stringContaining('Something other than InternetData') });
  }
});

test('says that the key was refused only where it was', async () => {
  stubApi(() => ({ status: 401, body: { error: 'unauthorized' } }));
  expect(await saved()).toEqual({ valid: false, error: 'InternetData did not accept this API key.' });
  stubApi(() => ({ status: 503, body: '' }));
  expect(await saved()).toEqual({ valid: false, error: 'InternetData answered 503: try again shortly.' });
});
