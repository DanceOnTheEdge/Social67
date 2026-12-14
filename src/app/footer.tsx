import Link from "next/link";

/** Dance On The Edge's own site (owner, December 14, 2026), tagged like our Paso Unido links. */
const DOTE_URL =
  "https://www.danceontheedge.com/?utm_source=social67&utm_medium=referral&utm_content=footer";

/**
 * The footer on every page: who runs Social 67 (decision 0008: Google Ad Grants asks for the
 * nonprofit and its EIN) with a link to its site, the Privacy Policy and the measurement opt-out (decision 0006).
 */
export function Footer() {
  return (
    <footer className="footer">
      <p>© Social 67 · Sacramento, California</p>
      <p>
        A program of <a href={DOTE_URL}>Dance On The Edge</a>, a{" "}
        <span className="nowrap">501(c)(3)</span> nonprofit ·{" "}
        <span className="nowrap">EIN 35-2862774</span>
      </p>
      <p>
        <Link href="/privacy">Privacy</Link> ·{" "}
        <Link href="/privacy-choices">Your privacy choices</Link>
      </p>
    </footer>
  );
}
