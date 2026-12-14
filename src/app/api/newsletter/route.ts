import { createHash } from "node:crypto";

import { newsletterMessages } from "@/content/newsletter";
import { emailDomainAcceptsMail } from "@/lib/signup/email-domain";
import { allowedOrigin, corsHeaders } from "@/lib/newsletter/cors";
import { RateLimiter } from "@/lib/newsletter/rate-limit";
import { parseNewsletterRequest } from "@/lib/newsletter/request";
import { subscribeNewsletter } from "@/lib/newsletter/subscribe";

/**
 * POST /api/newsletter: the Dance On The Edge newsletter sign-up (decision 0010), sent by the
 * form on https://www.danceontheedge.com (docs/newsletter/squarespace-snippet.html).
 *
 * Takes JSON { email, firstName?, topics: ["events" | "classes" | "social67" | "volunteer"],
 * website } and answers JSON { ok: true } or { ok: false, message }. "website" is a hidden
 * honeypot: people leave it empty, bots fill it in and get a fake "ok".
 */
export const dynamic = "force-dynamic";

const MAX_BODY = 4096;
// Five tries per visitor per ten minutes on the live site, in this function's memory (see
// rate-limit.ts). Elsewhere every test shares one address, so the limit is loose there.
const limiter = new RateLimiter(process.env.VERCEL_ENV === "production" ? 5 : 1000, 10 * 60 * 1000);

export function OPTIONS(request: Request) {
  const origin = allowedOrigin(request.headers.get("origin"));
  if (!origin) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export async function POST(request: Request) {
  const origin = allowedOrigin(request.headers.get("origin"));
  // Not from danceontheedge.com: refused, and without CORS headers the browser hides it.
  if (!origin) return Response.json({ ok: false }, { status: 403 });
  const answer = (status: number, body: object) =>
    Response.json(body, { status, headers: corsHeaders(origin) });

  if (!limiter.allow(visitorKey(request))) {
    return answer(429, { ok: false, message: newsletterMessages.tooMany });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) throw new Error("too large");
    body = JSON.parse(raw);
  } catch {
    return answer(400, { ok: false, message: newsletterMessages.invalid });
  }

  const parsed = parseNewsletterRequest(body);
  if (parsed.kind === "bot") return answer(200, { ok: true });
  if (parsed.kind === "invalid") return answer(400, { ok: false, message: parsed.message });

  const { signup } = parsed;
  if (!(await emailDomainAcceptsMail(signup.email))) {
    return answer(400, { ok: false, message: newsletterMessages.undeliverable(signup.email) });
  }
  const result = await subscribeNewsletter(signup);
  if (result !== "ok") return answer(500, { ok: false, message: newsletterMessages.error });
  return answer(200, { ok: true });
}

/** A one-way hash of the visitor's IP address: the IP itself is never kept or logged. */
function visitorKey(request: Request): string {
  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
