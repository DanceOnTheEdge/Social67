import { EVENTBRITE, SITE_URL, socialLinks } from "@/lib/site";

/**
 * What search engines read about the night (schema.org). Only owner-confirmed facts
 * (CLAUDE.md "Current facts"): every Wednesday, lesson 7:30 PM, social until 11:30 PM, $12 with
 * the lesson, The Press Club. It describes the weekly schedule, not dated nights: Google shows
 * event listings only for dated events, which come with the monthly calendar (Slice S2).
 */
export const structuredData = {
  "@context": "https://schema.org",
  "@type": "DanceEvent",
  name: "Social 67: salsa & bachata every Wednesday",
  description:
    "Salsa and bachata every Wednesday at The Press Club in Midtown Sacramento. Lesson at 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/opengraph-image.jpg`,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  eventSchedule: {
    "@type": "Schedule",
    repeatFrequency: "P1W",
    byDay: "https://schema.org/Wednesday",
    startTime: "19:30",
    endTime: "23:30",
    scheduleTimezone: "America/Los_Angeles",
  },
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
  },
};
