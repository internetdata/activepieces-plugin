import { send, type Call } from './client';

export const INTERNETDATA_API_URL = 'https://api.internetdata.io';

// The piece's own version, held to package.json's by a test. The User-Agent names the brand first, as every
// InternetData client does.
export const PIECE_VERSION = '0.0.6';
export const USER_AGENT = `internetdata-activepieces/${PIECE_VERSION}`;

// The most addresses POST /batch takes in one call.
export const MAX_BATCH = 1000;

// Flags a free key leaves out, each answered only on a plan that includes it. An answer missing any is partial, so
// a missing flag never reads as false. A bogon (a private or reserved address) is never partial: nothing to check.
const KEYED_FLAGS = ['is_vpn', 'is_hosting', 'is_cdn', 'is_resproxy', 'is_dcproxy', 'is_mobproxy', 'is_ispproxy', 'is_pubproxy'];

// An answer past the organization's quota carries `cap_reached: true` and the basics alone. It fails the step, so
// a flow built on the other fields never runs on without them.
export const CAPPED =
  "Your organization's quota is used up, so InternetData answered the basics alone. Lookups answer in full again " +
  'once the quota resets, or once the overage cap is raised in Billing.';

export type LookupResult = Record<string, unknown> & { ip: string };

export function withPartial(result: LookupResult): LookupResult & { partial: boolean } {
  return { ...result, partial: result['is_bogon'] !== true && KEYED_FLAGS.some((flag) => result[flag] === undefined) };
}

export function readKey(auth: { secret_text: string }): string {
  return auth.secret_text.trim();
}

async function call<T>(params: { method: Call['method']; path: string; apiKey: string; body?: unknown }): Promise<T> {
  const { status, body } = await send(`${INTERNETDATA_API_URL}${params.path}`, {
    method: params.method,
    headers: headersFor(params.apiKey),
    body: params.body,
  });
  if (status < 200 || status > 299) {
    const message = (body as { error?: unknown } | null)?.error;
    throw new Error(`InternetData answered ${status}: ${typeof message === 'string' ? message : JSON.stringify(body)}`);
  }
  // A proxy's own page sent as a 200 is no lookup: a flow would read it as an address with nothing against it.
  if (typeof body !== 'object' || body === null) {
    throw new Error('InternetData could not be reached: the answer was not JSON');
  }
  if ((body as { cap_reached?: unknown }).cap_reached === true) {
    throw new Error(CAPPED);
  }
  return body as T;
}

export function headersFor(apiKey: string): Record<string, string> {
  return { Authorization: `Bearer ${apiKey}`, 'User-Agent': USER_AGENT };
}

// A field mapped from an earlier step can resolve empty when the flow runs, which the builder's required check never
// sees. Sent as is, it would reach the API as GET / and fail with a 404 that says nothing about the field.
function pathPart(value: string | undefined, what: string): string {
  const trimmed = (value ?? '').trim();
  if (trimmed === '') {
    throw new Error(`${what} is empty. If it's mapped from an earlier step, that step's output didn't hold one.`);
  }
  return encodeURIComponent(trimmed);
}

// The API's GET /{target} answers a domain too, and /myip for whoever asks, which is Activepieces' server. A flow that
// checks a visitor's address must not take either for one. What passes this and is no address, the API refuses.
const ADDRESS = /^(?:\d{1,3}(?:\.\d{1,3}){3}|[\da-f.]*:[\da-f.:]*(?:%\S+)?)$/i;

export async function lookupIp(apiKey: string, ip: string): Promise<LookupResult> {
  const text = (ip ?? '').trim();
  if (text !== '' && !ADDRESS.test(text)) {
    throw new Error(`"${text}" is not an IP address`);
  }
  return call<LookupResult>({ method: 'GET', path: `/${pathPart(ip, 'The IP address')}`, apiKey });
}

export type BatchAnswer = {
  results: Record<string, LookupResult>;
  errors: Record<string, { status: number; error: string }>;
};

export async function lookupIps(apiKey: string, ips: string[]): Promise<BatchAnswer> {
  const answer = await call<BatchAnswer>({ method: 'POST', path: '/batch', apiKey, body: { ips } });
  if (Object.values(answer.results).some((result) => result['cap_reached'] === true)) {
    throw new Error(CAPPED);
  }
  return answer;
}

// Each address's answer, in the order asked. Read as maps, since `constructor` is "in" every object.
export function inOrder(ips: string[], answer: BatchAnswer) {
  const results = new Map(Object.entries(answer.results));
  const errors = new Map(Object.entries(answer.errors));
  return {
    results: ips.flatMap((ip) => {
      const result = results.get(ip);
      return result === undefined ? [] : [{ input: ip, ...withPartial(result) }];
    }),
    errors: ips.flatMap((ip) => {
      const error = errors.get(ip);
      return error === undefined ? [] : [{ input: ip, ...error }];
    }),
  };
}

// Takes AS15169 or 15169, as the API does.
export async function lookupAsn(apiKey: string, asn: string): Promise<Record<string, unknown>> {
  return call<Record<string, unknown>>({ method: 'GET', path: `/asn/${pathPart(asn, 'The AS number')}`, apiKey });
}

export async function lookupDomain(apiKey: string, domain: string): Promise<Record<string, unknown>> {
  return call<Record<string, unknown>>({ method: 'GET', path: `/domain/${pathPart(domain, 'The domain')}`, apiKey });
}

export function parseIps(input: unknown): string[] {
  const values = Array.isArray(input) ? input : typeof input === 'string' ? input.split(/[\s,]+/) : [];
  const ips = [...new Set(values.map((value) => String(value).trim()).filter((value) => value !== ''))];
  if (ips.length === 0) {
    throw new Error('Give at least one IP address.');
  }
  if (ips.length > MAX_BATCH) {
    throw new Error(`Lookup IPs takes at most ${MAX_BATCH} addresses in one call; ${ips.length} were given.`);
  }
  return ips;
}
