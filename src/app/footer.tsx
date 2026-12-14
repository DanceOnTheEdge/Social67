import Link from "next/link";

/**
 * The footer on every page: who runs Social 67 (decision 0008: Google Ad Grants asks for the
 * nonprofit and its EIN), the Privacy Policy and the measurement opt-out (decision 0006).
 */
export function Footer() {
  return (
    <footer className="footer">
      <p>© Social 67 · Sacramento, California</p>
      <p>
        A program of Dance On The Edge, a <span className="nowrap">501(c)(3)</span> nonprofit ·{" "}
        <span className="nowrap">EIN 35-2862774</span>
      </p>
      <p>
        <Link href="/privacy">Privacy</Link> ·{" "}
        <Link href="/privacy-choices">Your privacy choices</Link>
      </p>
    </footer>
  );
}
