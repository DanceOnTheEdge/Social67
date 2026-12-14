"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";

import {
  browserAllowed,
  GA_ID,
  installTools,
  META_ID,
  subscribeConsent,
  trackClick,
  trackPage,
} from "@/lib/measure/track";

/**
 * Loads Google Analytics and the Meta Pixel only when configured and allowed (decision 0006),
 * reports each page view, and listens for clicks on RSVP, directions and Paso Unido links.
 */
export function Analytics() {
  const allowed = useSyncExternalStore(subscribeConsent, browserAllowed, () => false);
  const pathname = usePathname();
  const configured = Boolean(GA_ID || META_ID);

  useEffect(() => {
    if (allowed && configured) installTools();
  }, [allowed, configured]);
  useEffect(() => {
    if (allowed && configured) trackPage();
  }, [allowed, configured, pathname]);
  useEffect(() => {
    if (!allowed || !configured) return;
    const onClick = (event: MouseEvent) => trackClick(event.target);
    // Capture phase, so the click is reported before the browser leaves the page.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [allowed, configured]);

  if (!allowed || !configured) return null;
  return (
    <>
      {GA_ID && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
      )}
      {META_ID && (
        <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />
      )}
    </>
  );
}
