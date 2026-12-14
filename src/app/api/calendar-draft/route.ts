import { handleSchedule } from "@vercel/schedules";

import { createCalendarDraft } from "@/lib/email/calendar-draft";

/**
 * Vercel runs this on the 25th at 9 AM Pacific (schedule "calendar-draft" in vercel.json). It's
 * a private function: only Vercel's scheduler can call it, so it has no public address. A
 * failure throws, so it shows as failed in Vercel → Schedules.
 */
export const POST = handleSchedule(async (metadata) => {
  const result = await createCalendarDraft(metadata.scheduledAt);
  if (result === "error") throw new Error("calendar draft failed; see the logs");
});
