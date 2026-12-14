"use client";

import Link from "next/link";
import { useActionState, useEffect, useId } from "react";

import { signup } from "@/content/signup";
import { trackSignup } from "@/lib/measure/track";

import { joinCalendarEmail, type SignupState } from "./signup-action";

/** "Get the calendar by email" on the home page (Slice S4.1, decision 0009). */
export function SignupSection() {
  const [state, formAction, pending] = useActionState<SignupState | null, FormData>(
    joinCalendarEmail,
    null,
  );
  const id = useId();
  const succeeded = state?.ok === true;

  useEffect(() => {
    if (succeeded) trackSignup();
  }, [succeeded]);

  return (
    <section id="signup" className="section" aria-labelledby="signup-title">
      <h2 id="signup-title">{signup.heading}</h2>
      <p>{signup.intro}</p>
      {succeeded ? (
        <p className="signup-status signup-done" role="status">
          {signup.success(state.firstName)}
        </p>
      ) : (
        <form action={formAction} className="signup">
          <div className="signup-fields">
            <label htmlFor={`${id}-name`}>
              {signup.firstName}
              <input
                id={`${id}-name`}
                name="firstName"
                type="text"
                autoComplete="given-name"
                maxLength={50}
                required
              />
            </label>
            <label htmlFor={`${id}-email`}>
              {signup.email}
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>
          </div>
          <p className="signup-consent">
            {signup.consent} <Link href="/privacy">{signup.privacyLink}</Link>.
          </p>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? signup.sending : signup.submit}
          </button>
          <p className="signup-status" role="status" aria-live="polite">
            {state && !state.ok ? state.message : ""}
          </p>
        </form>
      )}
    </section>
  );
}
