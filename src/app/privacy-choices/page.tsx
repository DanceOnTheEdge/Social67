import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "../footer";
import { Choices } from "./choices";

const description = "Turn Google Analytics and the Meta Pixel off (or back on) for social67.com.";

export const metadata: Metadata = {
  title: "Your privacy choices | Social 67",
  description,
  alternates: { canonical: "/privacy-choices" },
  openGraph: { url: "/privacy-choices", title: "Your privacy choices | Social 67", description },
};

/** Turn measurement off or back on; Global Privacy Control always wins (decision 0006). */
export default function Page() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <nav className="site-bar" aria-label="Site">
        <Link href="/">← Social 67</Link>
      </nav>
      <main id="main" className="section policy">
        <h1>Your privacy choices</h1>
        <p>
          We use Google Analytics and the Meta Pixel to see which ads and links bring people to
          Social 67, so our ads reach more dancers and fewer people who&apos;d rather stay home. We
          never send them your name or email address.
        </p>
        <p>
          What we measure: pages viewed, and clicks on our tickets, directions and Paso Unido links.
        </p>
        <Choices />
        <p className="policy-meta">
          Your choice is saved in this browser. On another browser or device, set it there too.
        </p>
        <p>
          <Link href="/privacy">More in our Privacy Policy</Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
