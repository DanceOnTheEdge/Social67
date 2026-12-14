"use client";

import { useSyncExternalStore } from "react";

import {
  browserAllowed,
  browserSignal,
  setMeasurementChoice,
  subscribeConsent,
} from "@/lib/measure/track";

/** The on/off switch for measurement; the browser's privacy signal always wins. */
export function Choices() {
  const allowed = useSyncExternalStore(subscribeConsent, browserAllowed, () => true);
  const signal = useSyncExternalStore(subscribeConsent, browserSignal, () => false);

  if (signal) {
    return (
      <p role="status" className="choice">
        Your browser asks sites not to track you (Global Privacy Control), so measurement stays off.
        You don&apos;t need to do anything else.
      </p>
    );
  }
  return (
    <div className="choice">
      <p role="status" aria-live="polite">
        <strong>
          {allowed
            ? "Measurement is on."
            : "Measurement is off. Google Analytics and the Meta Pixel won't run in this browser."}
        </strong>
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setMeasurementChoice(!allowed)}
      >
        {allowed ? "Turn measurement off" : "Turn measurement on"}
      </button>
    </div>
  );
}
