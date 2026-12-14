import Link from "next/link";

/** The footer on every page, with the link to the Privacy Policy (decision 0006). */
export function Footer() {
  return (
    <footer className="footer">
      <p>
        © Social 67 · Sacramento, California · <Link href="/privacy">Privacy</Link>
      </p>
    </footer>
  );
}
