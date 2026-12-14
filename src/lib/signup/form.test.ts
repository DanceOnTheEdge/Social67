import { describe, expect, it } from "vitest";

import { parseSignupForm } from "./form";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

describe("the calendar sign-up form (decision 0009)", () => {
  it("tidies the name and email", () => {
    expect(
      parseSignupForm(form({ firstName: "  Maria   José ", email: " Maria@Gmail.COM " })),
    ).toEqual({ firstName: "Maria José", email: "maria@gmail.com" });
  });

  it("needs a first name and an email address", () => {
    expect(parseSignupForm(form({ firstName: "", email: "maria@gmail.com" }))).toBeNull();
    expect(parseSignupForm(form({ firstName: "Maria", email: "" }))).toBeNull();
    expect(parseSignupForm(form({ firstName: "Maria", email: "maria@gmail" }))).toBeNull();
    expect(parseSignupForm(form({ firstName: "Maria", email: "maria gmail.com" }))).toBeNull();
    expect(parseSignupForm(new FormData())).toBeNull();
  });

  it("refuses names that are really links, addresses or markup", () => {
    for (const firstName of ["https://spam.example", "www.spam.example", "a@b.c", "<b>Hi</b>"]) {
      expect(parseSignupForm(form({ firstName, email: "maria@gmail.com" }))).toBeNull();
    }
  });

  it("keeps names and addresses to a sensible length", () => {
    expect(parseSignupForm(form({ firstName: "M".repeat(51), email: "m@gmail.com" }))).toBeNull();
    expect(
      parseSignupForm(form({ firstName: "Maria", email: `${"m".repeat(250)}@gmail.com` })),
    ).toBeNull();
  });
});
