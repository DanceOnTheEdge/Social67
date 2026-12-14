import { afterEach, describe, expect, it, vi } from "vitest";

import { emailDomainAcceptsMail, type DnsLookups } from "./email-domain";

const dnsError = (code: string) => Object.assign(new Error(code), { code });

function lookups(mx: DnsLookups["mx"], hasAddress = false): DnsLookups {
  return { mx, hasAddress: async () => hasAddress };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("emailDomainAcceptsMail", () => {
  it("accepts a domain with a mail server", async () => {
    const dns = lookups(async () => [{ exchange: "mx.example.net", priority: 10 }]);
    expect(await emailDomainAcceptsMail("ana@school.org", dns)).toBe(true);
  });

  it("refuses a domain that publishes 'no mail here' (gmail.co)", async () => {
    const dns = lookups(async () => [{ exchange: "", priority: 0 }], true);
    expect(await emailDomainAcceptsMail("ana@gmail.co", dns)).toBe(false);
  });

  it("refuses a domain that doesn't exist", async () => {
    const dns = lookups(async () => {
      throw dnsError("ENOTFOUND");
    });
    expect(await emailDomainAcceptsMail("ana@nowhere-at-all.com", dns)).toBe(false);
  });

  it("falls back to the domain's address when it has no mail server record", async () => {
    const noMx = async () => {
      throw dnsError("ENODATA");
    };
    expect(await emailDomainAcceptsMail("ana@small.biz", lookups(noMx, true))).toBe(true);
    expect(await emailDomainAcceptsMail("ana@parked.biz", lookups(noMx, false))).toBe(false);
  });

  it("lets the address through when DNS has trouble, rather than turn away a customer", async () => {
    const broken = lookups(async () => {
      throw dnsError("ESERVFAIL");
    });
    expect(await emailDomainAcceptsMail("ana@school.org", broken)).toBe(true);
  });

  it("lets the address through when DNS is too slow", async () => {
    vi.useFakeTimers();
    const slow = lookups(() => new Promise(() => {}));
    const result = emailDomainAcceptsMail("ana@school.org", slow);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await result).toBe(true);
  });

  it("allows reserved test domains everywhere except production", async () => {
    const never = lookups(async () => {
      throw new Error("should not look up test domains");
    });
    expect(await emailDomainAcceptsMail("ana@e2e.pasounido.local", never)).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await emailDomainAcceptsMail("ana@e2e.pasounido.local", never)).toBe(false);
  });
});
