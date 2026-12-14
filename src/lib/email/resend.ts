/**
 * A small client for Resend's REST API (decision 0009), with plain fetch like Paso Unido's
 * src/lib/email/resend.ts. Server only: it needs RESEND_API_KEY. Never logs personal data.
 */
export interface ResendResponse {
  ok: boolean;
  status: number;
  data: unknown;
}

export type ResendRequest = (
  path: string,
  init: { method: "GET" | "POST" | "PATCH"; body?: unknown; idempotencyKey?: string },
) => Promise<ResendResponse>;

const TIMEOUT_MS = 8000;

export function resendClient(apiKey: string): ResendRequest {
  return async (path, { method, body, idempotencyKey }) => {
    const response = await fetch(`https://api.resend.com${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Same key within 24 hours: Resend sends the email only once.
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data: unknown = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  };
}
