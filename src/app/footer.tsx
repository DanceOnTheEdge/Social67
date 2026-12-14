import Link from "next/link";

/** The footer on every page: the Privacy Policy and the measurement opt-out (decision 0006). */
export function Footer() {
  return (
    <footer className="footer">
      <p>© Social 67 · Sacramento, California</p>
      <p>
        <Link href="/privacy">Privacy</Link> ·{" "}
        <Link href="/privacy-choices">Your privacy choices</Link>
      </p>
    </footer>
  );
}
