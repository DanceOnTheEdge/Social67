import { CONTACTS_SEGMENT_ID } from "@/content/email-contacts";
import {
  calendarEmail,
  draftReadyNotice,
  FROM,
  REPLY_TO,
  sheetUnreadableNotice,
} from "@/content/emails/calendar";
import { loadCalendar } from "@/lib/calendar/load";
import { nextMonthKey, nightsInMonth } from "@/lib/calendar/nights";
import type { SheetNight } from "@/lib/calendar/parse";

import { type ResendRequest, resendClient } from "./resend";

/**
 * Saves next month's calendar email as a draft broadcast in Resend, then tells the owner at
 * info@social67.com (decision 0009, slice S4.2). Runs on the 25th from a Vercel schedule.
 * It never sends the broadcast: the owner reviews it and presses Send.
 *
 * Only the live site talks to Resend. At most one draft per month: if that month's broadcast
 * already exists (even sent), it stops. Logs only the month, statuses and ids.
 */
export type DraftResult = "skipped" | "created" | "exists" | "no-sheet" | "error";

type Env = Record<string, string | undefined>;

interface Options {
  env?: Env;
  makeClient?: (apiKey: string) => ResendRequest;
  load?: () => Promise<SheetNight[] | null>;
}

const OWNER = "info@social67.com";
const NOTICE_FROM = "Social 67 website <info@social67.com>";

export async function createCalendarDraft(
  now: Date,
  {
    env = process.env,
    makeClient = resendClient,
    load = () => loadCalendar(undefined, { fresh: true }),
  }: Options = {},
): Promise<DraftResult> {
  const key = nextMonthKey(now);
  if (env.VERCEL_ENV !== "production") {
    console.info(`calendar draft ${key}: not the live site, skipped`);
    return "skipped";
  }
  const { RESEND_API_KEY, RESEND_TOPIC_ID } = env;
  if (!RESEND_API_KEY || !RESEND_TOPIC_ID) {
    console.error(`calendar draft ${key}: a RESEND_ setting is missing`);
    return "error";
  }
  const resend = makeClient(RESEND_API_KEY);
  const notify = async (notice: { subject: string; text: string }) => {
    const sent = await resend("/emails", {
      method: "POST",
      body: { from: NOTICE_FROM, to: [OWNER], subject: notice.subject, text: notice.text },
    });
    if (!sent.ok) console.error(`calendar draft ${key}: owner notice failed`, sent.status);
    return sent.ok;
  };

  try {
    const rows = await load();
    if (!rows) {
      await notify(sheetUnreadableNotice(key));
      return "no-sheet";
    }
    const nights = nightsInMonth(rows, key);
    const email = calendarEmail(key, nights);

    const list = await resend("/broadcasts", { method: "GET" });
    if (!list.ok) {
      console.error(`calendar draft ${key}: listing broadcasts failed`, list.status);
      return "error";
    }
    const existing = (list.data as { data?: { name?: string }[] } | null)?.data ?? [];
    if (existing.some((b) => b.name === email.name)) {
      console.info(`calendar draft ${key}: already exists, nothing to do`);
      return "exists";
    }

    const created = await resend("/broadcasts", {
      method: "POST",
      body: {
        name: email.name,
        segment_id: CONTACTS_SEGMENT_ID,
        topic_id: RESEND_TOPIC_ID,
        from: FROM,
        reply_to: REPLY_TO,
        subject: email.subject,
        preview_text: email.previewText,
        html: email.html,
        text: email.text,
      },
    });
    if (!created.ok) {
      console.error(`calendar draft ${key}: creating the draft failed`, created.status);
      return "error";
    }
    console.info(`calendar draft ${key}: saved`, (created.data as { id?: string } | null)?.id);
    await notify(draftReadyNotice(key, nights));
    return "created";
  } catch (error) {
    console.error(`calendar draft ${key}: request failed`, (error as Error).name);
    return "error";
  }
}
