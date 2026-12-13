import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Social 67",
};

export default function NotFound() {
  return (
    <main id="main" className="section">
      <h1>This page sat this one out</h1>
      <p>There’s nothing at this address. The dance floor is this way:</p>
      <p className="actions">
        <Link className="btn btn-primary" href="/">
          Back to Social 67
        </Link>
      </p>
    </main>
  );
}
