import { describe, expect, it } from "vitest";

import { nightsInMonth } from "@/lib/calendar/nights";

import {
  broadcastName,
  calendarEmail,
  draftReadyNotice,
  POSTAL_ADDRESS,
  sheetUnreadableNotice,
} from "./calendar";

const january = nightsInMonth(
  [
    { date: "2027-01-13", off: false, theme: "White party", dj: "Rafa" },
    { date: "2027-01-27", off: true, note: "Venue closed" },
  ],
  "2027-01",
);

describe("the monthly calendar email (decision 0009)", () => {
  const email = calendarEmail("2027-01", january);

  it("names the month and lists every Wednesday, nights off included", () => {
    expect(email.name).toBe(broadcastName("2027-01"));
    expect(email.subject).toBe("Your January at Social 67");
    expect(email.previewText).toBe("Wed, Jan 13: White party, and every Wednesday's lineup.");
    for (const line of [
      "Wed, Jan 6: Salsa & bachata night",
      "Wed, Jan 13: White party · DJ Rafa",
      "Wed, Jan 20: Salsa & bachata night",
      "Wed, Jan 27: No social · Venue closed",
    ]) {
      expect(email.text).toContain(line);
    }
    expect(email.html).toContain("White party · DJ Rafa");
  });

  it("carries what the law and the list need: unsubscribe, postal address, who we are", () => {
    for (const body of [email.html, email.text]) {
      expect(body).toContain("{{{RESEND_UNSUBSCRIBE_URL}}}");
      expect(body).toContain("{{{contact.first_name|there}}}");
      expect(body).toContain("1119 21st St, Sacramento, CA 95811");
      expect(body).toContain("501(c)(3)");
    }
    expect(email.html).toContain("Social 67 · The Press Club, 1119 21st St");
    expect(POSTAL_ADDRESS).toContain("The Press Club");
  });

  it("tags its links for this month's email", () => {
    expect(email.text).toContain(
      "https://www.pasounido.com/classes?utm_source=social67&utm_medium=email&utm_campaign=calendar-2027-01&utm_content=calendar-email",
    );
    expect(email.html).toContain("utm_campaign=calendar-2027-01");
  });

  it("escapes Sheet text and never lets it add placeholders", () => {
    const tricky = calendarEmail(
      "2027-01",
      nightsInMonth(
        [
          {
            date: "2027-01-06",
            off: false,
            theme: '<b>Hot</b> & "spicy" {{{RESEND_UNSUBSCRIBE_URL}}}',
          },
        ],
        "2027-01",
      ),
    );
    expect(tricky.html).toContain(
      "&lt;b&gt;Hot&lt;/b&gt; &amp; &quot;spicy&quot; RESEND_UNSUBSCRIBE_URL",
    );
    expect(tricky.html).not.toContain("<b>Hot");
    expect(tricky.html.match(/\{\{\{RESEND_UNSUBSCRIBE_URL\}\}\}/g)).toHaveLength(1);
  });

  it("says so when a whole month is off", () => {
    const off = nightsInMonth(
      ["2027-01-06", "2027-01-13", "2027-01-20", "2027-01-27"].map((date) => ({ date, off: true })),
      "2027-01",
    );
    expect(calendarEmail("2027-01", off).text).toContain("There are no socials in January.");
  });
});

describe("the notes to the owner", () => {
  it("says the draft is waiting and hasn't been sent", () => {
    const notice = draftReadyNotice("2027-01", january);
    expect(notice.subject).toBe("Your January 2027 calendar email is ready to check");
    expect(notice.text).toContain("Nothing has been sent.");
    expect(notice.text).toContain("4 Wednesdays: 3 on (1 with a theme), 1 off.");
  });

  it("says when the Sheet couldn't be read", () => {
    expect(sheetUnreadableNotice("2027-01").subject).toBe(
      "No January 2027 calendar email yet: the Sheet couldn't be read",
    );
  });
});
