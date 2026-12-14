import { promises as dns } from "node:dns";

type MxRecord = { exchange: string; priority: number };
export interface DnsLookups {
  mx: (domain: string) => Promise<MxRecord[]>;
  /** Any A/AAAA address: mail falls back to it when there's no MX record (RFC 5321 §5.1). */
  hasAddress: (domain: string) => Promise<boolean>;
}

const systemDns: DnsLookups = {
  mx: (domain) => dns.resolveMx(domain),
  hasAddress: async (domain) => {
    const found = await Promise.allSettled([dns.resolve4(domain), dns.resolve6(domain)]);
    return found.some((r) => r.status === "fulfilled" && r.value.length > 0);
  },
};

/** Reserved test domains (RFC 2606/6761), allowed outside production for tests and demos. */
const TEST_TLDS = [".test", ".local", ".localhost", ".invalid", ".example"];
const TIMEOUT_MS = 3000;

/**
 * Whether an email's domain can receive mail at all, so mistakes like "gmail.co" (which
 * publishes "no mail here") or a made-up domain are caught before sign-up. Ported from Paso
 * Unido's src/lib/registration/email-domain.ts (decision 0009 there). Lookalike domains that
 * do exist (gmial.com) still get through.
 *
 * Fails open: if DNS is slow or unavailable we allow the address rather than turn away a
 * real person. This does not prove the mailbox exists.
 */
export async function emailDomainAcceptsMail(
  email: string,
  lookups: DnsLookups = systemDns,
): Promise<boolean> {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  if (TEST_TLDS.some((tld) => domain.endsWith(tld))) {
    return process.env.VERCEL_ENV !== "production";
  }
  try {
    return await withTimeout(check(domain, lookups));
  } catch {
    return true; // timeouts and resolver trouble: don't turn away a real person
  }
}

async function check(domain: string, lookups: DnsLookups): Promise<boolean> {
  try {
    const records = await lookups.mx(domain);
    // A "null MX" (RFC 7505: a record pointing at ".") means "this domain takes no mail".
    if (records.length > 0) return records.some((r) => r.exchange !== "" && r.exchange !== ".");
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ENOTFOUND") return false; // the domain doesn't exist
    if (code !== "ENODATA") throw error;
  }
  // No MX record: mail goes to the domain's own address, if it has one.
  return lookups.hasAddress(domain);
}

function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("DNS timeout")), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}
