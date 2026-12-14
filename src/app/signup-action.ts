"use server";

import { checkBotId } from "botid/server";

import { signup } from "@/content/signup";
import { BOTID_ENABLED } from "@/lib/signup/botid";
import { emailDomainAcceptsMail } from "@/lib/signup/email-domain";
import { parseSignupForm } from "@/lib/signup/form";
import { subscribe } from "@/lib/signup/subscribe";

export type SignupState = { ok: true; firstName: string } | { ok: false; message: string };

/**
 * "Get the calendar by email" (decision 0009): checks the form, the bot check and the email
 * domain, then adds the person to the monthly calendar email. Nothing is emailed now.
 */
export async function joinCalendarEmail(
  _: SignupState | null,
  formData: FormData,
): Promise<SignupState> {
  const person = parseSignupForm(formData);
  if (!person) return { ok: false, message: signup.invalid };

  // Vercel BotID: invisible, and only on Vercel (local runs and CI skip it).
  if (BOTID_ENABLED) {
    const verdict = await checkBotId();
    if (verdict.isBot) return { ok: false, message: signup.error };
  }

  if (!(await emailDomainAcceptsMail(person.email))) {
    return { ok: false, message: signup.undeliverable(person.email) };
  }

  const result = await subscribe(person);
  if (result !== "ok") return { ok: false, message: signup.error };
  return { ok: true, firstName: person.firstName };
}
