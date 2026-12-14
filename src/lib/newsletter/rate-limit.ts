/**
 * A small sliding-window rate limit for /api/newsletter (decision 0010): at most `limit`
 * sign-ups per visitor in `windowMs`. It is kept in the function's memory, so it slows a
 * single script hammering the form; the Vercel Firewall rule in docs/runbooks/newsletter.md
 * is the stronger, site-wide limit. The key is a one-way hash of the visitor's IP address,
 * which is never stored or logged as is.
 */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private limit: number,
    private windowMs: number,
    private now: () => number = Date.now,
  ) {}

  /** Records a try; false once the visitor has used up their tries in the window. */
  allow(key: string): boolean {
    const now = this.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > 10_000) this.forgetOld(now);
    return true;
  }

  private forgetOld(now: number) {
    for (const [key, times] of this.hits) {
      if (times.every((t) => now - t >= this.windowMs)) this.hits.delete(key);
    }
  }
}
