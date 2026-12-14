import { type Night, djLabel, pacificOffset } from "@/lib/calendar/nights";
import { EVENTBRITE, SITE_URL, socialLinks } from "@/lib/site";

/**
 * What search engines read about the night (schema.org). Facts are owner-confirmed
 * (CLAUDE.md "Current facts"): every Wednesday, lesson 7:30 PM, social until 11:30 PM, $12 with
 * the lesson, The Press Club. Dated events come only from rows in the owner's calendar Sheet
 * (decision 0005); without the Sheet, the weekly schedule is described instead.
 */

const description =
  "Salsa and bachata every Wednesday at The Press Club in Midtown Sacramento. Lesson at 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.";

const shared = {
  description,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/opengraph-image.jpg`,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  location: {
    "@type": "Place",
    name: "The Press Club",
    address: {
      "@type": "PostalAddress",
      streetAddress: "1119 21st St",
      addressLocality: "Sacramento",
      addressRegion: "CA",
      postalCode: "95811",
      addressCountry: "US",
    },
  },
  offers: {
    "@type": "Offer",
    price: "12",
    priceCurrency: "USD",
    description: "Lesson included",
    url: EVENTBRITE,
  },
  organizer: {
    "@type": "Organization",
    name: "Social 67",
    url: `${SITE_URL}/`,
    email: "info@social67.com",
    sameAs: socialLinks,
    // Owner-confirmed December 13, 2026 (decision 0008). No address is published.
    parentOrganization: {
      "@type": "NGO",
      name: "Dance On The Edge",
      nonprofitStatus: "https://schema.org/Nonprofit501c3",
      taxID: "35-2862774",
    },
  },
};

const weekly = {
  "@context": "https://schema.org",
  "@type": "DanceEvent",
  name: "Social 67: salsa & bachata every Wednesday",
  eventSchedule: {
    "@type": "Schedule",
    repeatFrequency: "P1W",
    byDay: "https://schema.org/Wednesday",
    startTime: "19:30",
    endTime: "23:30",
    scheduleTimezone: "America/Los_Angeles",
  },
  ...shared,
};

function dated(night: Night) {
  const offset = pacificOffset(night.date);
  return {
    "@context": "https://schema.org",
    "@type": "DanceEvent",
    name: night.theme ? `Social 67: ${night.theme}` : "Social 67: salsa & bachata night",
    startDate: `${night.date}T19:30:00${offset}`,
    endDate: `${night.date}T23:30:00${offset}`,
    ...(night.dj ? { performer: { "@type": "Person", name: djLabel(night.dj) } } : {}),
    ...shared,
  };
}

/**
 * One dated event per upcoming night that's on and listed in the Sheet; the weekly schedule
 * when the Sheet can't be read or lists none of the coming nights.
 */
export function structuredData(nights: readonly Night[] | null) {
  const listed = (nights ?? []).filter((n) => n.listed && !n.off);
  return listed.length > 0 ? listed.map(dated) : [weekly];
}
