import { request } from 'node:https';

export type Answer = { status: number; body: unknown };

export type Call = { method: 'GET' | 'POST'; headers: Record<string, string>; body?: unknown };

// How long a connection may say nothing.
const QUIET_MS = 60_000;

// Every request carries the API key, so it asks for the server's certificate to be checked itself, rather than go by
// what the process is set to. Rejects when no answer came: any status is an answer.
export function send(url: string, call: Call): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const fail = (error: Error) => reject(new Error(`InternetData could not be reached: ${error.message}`));
    const payload = call.body === undefined ? undefined : JSON.stringify(call.body);
    const headers = payload === undefined ? call.headers : { ...call.headers, 'Content-Type': 'application/json' };
    const sent = request(url, { method: call.method, headers, rejectUnauthorized: true, timeout: QUIET_MS }, (response) => {
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('error', fail);
      response.on('end', () => resolve({ status: response.statusCode ?? 0, body: read(Buffer.concat(chunks).toString('utf8')) }));
    });
    sent.on('timeout', () => sent.destroy(new Error('no answer within a minute')));
    sent.on('error', fail);
    sent.end(payload);
  });
}

// What a proxy on the way answers may be no JSON.
function read(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
