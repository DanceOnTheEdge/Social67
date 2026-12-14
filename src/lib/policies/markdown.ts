/**
 * A deliberately tiny Markdown reader for our published policies (decision 0006; copied from Paso Unido), so their
 * text can be kept exactly as approved. Supports headings (##, ###), paragraphs, "- " lists,
 * **bold** and hard line breaks (two trailing spaces). It returns plain data; React escapes
 * everything when rendering, and no HTML is ever passed through.
 *
 * A paragraph that is only a bold numbered title ("**1. Release of Liability**") becomes a
 * heading, so the owner's formatting reads correctly with a screen reader.
 */
export interface Inline {
  text: string;
  bold: boolean;
}

export type PolicyBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; lines: Inline[][] }
  | { type: "list"; items: Inline[][] };

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), bold: false });
    parts.push({ text: match[1], bold: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false });
  return parts;
}

const NUMBERED_TITLE = /^\*\*(\d+\.\s.+)\*\*$/;

export function parsePolicy(markdown: string): PolicyBlock[] {
  const blocks: PolicyBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const lines = paragraph.map((l) => l.trimEnd());
    const single = lines.length === 1 ? lines[0].match(NUMBERED_TITLE) : null;
    blocks.push(
      single
        ? { type: "heading", level: 2, text: single[1] }
        : { type: "paragraph", lines: joinHardBreaks(paragraph).map(parseInline) },
    );
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: "list", items: list.map((item) => parseInline(item.trim())) });
    list = null;
  };

  for (const raw of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.replace(/\s+$/, (spaces) => (spaces.length >= 2 ? "  " : ""));
    if (line.trim() === "") {
      flushParagraph();
      flushList();
    } else if (/^#{2,3} /.test(line)) {
      flushParagraph();
      flushList();
      const level = line.startsWith("### ") ? 3 : 2;
      blocks.push({ type: "heading", level, text: line.replace(/^#{2,3} /, "").trim() });
    } else if (line.startsWith("- ")) {
      flushParagraph();
      (list ??= []).push(line.slice(2));
    } else if (list && /^\s{2,}\S/.test(line)) {
      list[list.length - 1] += ` ${line.trim()}`; // continuation of a list item
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

/** Paragraph lines join with spaces, except after a hard break (two trailing spaces). */
function joinHardBreaks(lines: string[]): string[] {
  const out: string[] = [""];
  for (const line of lines) {
    const hard = line.endsWith("  ");
    const text = line.trim();
    out[out.length - 1] = out[out.length - 1] ? `${out[out.length - 1]} ${text}` : text;
    if (hard) out.push("");
  }
  return out.filter((l, i) => l !== "" || i === 0);
}

/** All the words in a policy, without formatting (for tests and search). */
export function policyText(blocks: PolicyBlock[]): string {
  const words = (parts: Inline[]) => parts.map((p) => p.text).join("");
  return blocks
    .map((b) =>
      b.type === "heading"
        ? b.text
        : b.type === "paragraph"
          ? b.lines.map(words).join("\n")
          : b.items.map(words).join("\n"),
    )
    .join("\n\n");
}
