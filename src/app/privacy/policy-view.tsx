import Link from "next/link";

import { currentPolicy, policyBlocks, type PolicyDocument } from "@/content/policies";
import type { Inline } from "@/lib/policies/markdown";

import { Footer } from "../footer";

const inline = (parts: Inline[]) =>
  parts.map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>));

/** A published Privacy Policy version: title, date and version, then the approved text. */
export function PolicyView({ doc }: { doc: PolicyDocument }) {
  const current = doc.version === currentPolicy().version;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <nav className="site-bar" aria-label="Site">
        <Link href="/">← Social 67</Link>
      </nav>
      <main id="main" className="section policy">
        <h1>{doc.title}</h1>
        <p className="policy-meta">
          Last updated: {doc.updated} · Version {doc.version}
        </p>
        {!current && (
          <p role="note" className="policy-note">
            This is an earlier version of our Privacy Policy.{" "}
            <Link href="/privacy">Read the current version</Link>.
          </p>
        )}
        {policyBlocks(doc).map((block, i) => {
          if (block.type === "heading") {
            return block.level === 2 ? (
              <h2 key={i}>{block.text}</h2>
            ) : (
              <h3 key={i}>{block.text}</h3>
            );
          }
          if (block.type === "list") {
            return (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{inline(item)}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={i}>
              {block.lines.map((line, j) => (
                <span key={j}>
                  {j > 0 && <br />}
                  {inline(line)}
                </span>
              ))}
            </p>
          );
        })}
      </main>
      <Footer />
    </>
  );
}
