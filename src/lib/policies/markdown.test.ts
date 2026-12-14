import { describe, expect, it } from "vitest";

import { parseInline, parsePolicy, policyText } from "./markdown";

describe("policy Markdown", () => {
  it("reads headings, paragraphs, lists and bold", () => {
    expect(
      parsePolicy("## Who we are\n\nWe teach **salsa**\nand bachata.\n\n- One\n- Two\n  continued"),
    ).toEqual([
      { type: "heading", level: 2, text: "Who we are" },
      {
        type: "paragraph",
        lines: [
          [
            { text: "We teach ", bold: false },
            { text: "salsa", bold: true },
            { text: " and bachata.", bold: false },
          ],
        ],
      },
      {
        type: "list",
        items: [[{ text: "One", bold: false }], [{ text: "Two continued", bold: false }]],
      },
    ]);
  });

  it("turns a bold numbered title into a heading", () => {
    expect(parsePolicy("**3. Release of Liability**")).toEqual([
      { type: "heading", level: 2, text: "3. Release of Liability" },
    ]);
    expect(parsePolicy("**Paso Unido | A program of Dance On The Edge**")[0].type).toBe(
      "paragraph",
    );
  });

  it("keeps hard line breaks (an address)", () => {
    const [block] = parsePolicy("Dance on the Edge  \n887 57th Street  \nSacramento");
    expect(block.type === "paragraph" && block.lines.map((l) => l[0].text)).toEqual([
      "Dance on the Edge",
      "887 57th Street",
      "Sacramento",
    ]);
  });

  it("never interprets HTML", () => {
    expect(parseInline("<script>alert(1)</script>")).toEqual([
      { text: "<script>alert(1)</script>", bold: false },
    ]);
  });

  it("gives back the plain words", () => {
    expect(policyText(parsePolicy("## A\n\n**B** c\n\n- d"))).toBe("A\n\nB c\n\nd");
  });
});
