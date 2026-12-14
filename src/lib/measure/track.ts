/**
 * Google Analytics 4 and the Meta Pixel in the browser (decision 0006), modelled on Paso
 * Unido's src/lib/attribution/track.ts. Nothing runs unless an ID is configured AND
 * measurement is allowed (no Global Privacy Control, not opted out). Addresses are cleaned
 * before they're reported, and no personal details are ever sent.
 */
import {
  CONSENT_COOKIE,
  CONSENT_EVENT,
  linkEvent,
  measurementAllowed,
  META_EVENT,
  META_SIGNUP_EVENT,
  readCookie,
  safeLocation,
  SIGNUP_EVENT,
  TRACKING_COOKIE,
} from "./consent";

const ga = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const meta = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";
export const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(ga) ? ga : undefined;
export const META_ID = /^\d{5,20}$/.test(meta) ? meta : undefined;
/** Also announced on the page (no data leaves it), which the end-to-end tests listen for. */
export const MEASURE_EVENT = "s67-measure";

type Gtag = (...args: unknown[]) => void;
interface Fbq {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
}
type MeasureWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
  fbq?: Fbq;
  _fbq?: Fbq;
} & Record<string, unknown>;
const w = () => window as unknown as MeasureWindow;

const gpcSignal = () =>
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export function browserAllowed(): boolean {
  if (typeof window === "undefined") return false;
  return measurementAllowed({
    gpc: gpcSignal(),
    choice: readCookie(document.cookie, CONSENT_COOKIE),
  });
}

export const browserSignal = () => typeof window !== "undefined" && gpcSignal();

export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

/** Sets up gtag and fbq (they queue until their scripts load). Safe to call repeatedly. */
export function installTools() {
  const win = w();
  if (GA_ID && !win.gtag) {
    win.dataLayer = win.dataLayer ?? [];
    win.gtag = function gtag() {
      // gtag.js reads the original arguments object.
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
    win.gtag("js", new Date());
    setGaPage();
    win.gtag("config", GA_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  }
  if (GA_ID) win[`ga-disable-${GA_ID}`] = false;
  if (META_ID && !win.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    fbq.disablePushState = true; // we report page views ourselves, with cleaned addresses
    win.fbq = fbq;
    win._fbq = fbq;
    fbq("set", "autoConfig", false, META_ID);
    fbq("init", META_ID);
  }
}

/** Points every following GA hit at a cleaned address. */
function setGaPage() {
  const win = w();
  if (!GA_ID || !win.gtag) return;
  win.gtag("set", {
    page_location: safeLocation(window.location.href),
    page_referrer: document.referrer ? safeLocation(document.referrer) : undefined,
  });
}

function announce(name: string) {
  window.dispatchEvent(new CustomEvent(MEASURE_EVENT, { detail: name }));
}

export function trackPage() {
  if (!browserAllowed()) return;
  installTools();
  const win = w();
  setGaPage();
  if (GA_ID && win.gtag) win.gtag("event", "page_view", { page_title: document.title });
  if (META_ID && win.fbq) win.fbq("track", "PageView");
  announce("page_view");
}

/** Reports a click on an RSVP, directions or Paso Unido link; ignores every other click. */
export function trackClick(target: EventTarget | null) {
  if (!(target instanceof Element) || !browserAllowed()) return;
  const link = target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  const name = linkEvent(link.href);
  if (!name) return;
  installTools();
  const win = w();
  setGaPage();
  // Sent with sendBeacon, so the hit survives the browser leaving for the other site.
  if (GA_ID && win.gtag) {
    win.gtag("event", name, { link_url: safeLocation(link.href), transport_type: "beacon" });
  }
  if (META_ID && win.fbq) win.fbq("trackCustom", META_EVENT[name]);
  announce(name);
}

/**
 * Reports a calendar email sign-up (decision 0009): the event name only, never the name or
 * email. A Google Analytics key event; a custom event in Meta.
 */
export function trackSignup() {
  if (!browserAllowed()) return;
  installTools();
  const win = w();
  setGaPage();
  if (GA_ID && win.gtag) win.gtag("event", SIGNUP_EVENT);
  if (META_ID && win.fbq) win.fbq("trackCustom", META_SIGNUP_EVENT);
  announce(SIGNUP_EVENT);
}

/** The visitor's choice on /privacy-choices. Turning it off also clears the tools' cookies. */
export function setMeasurementChoice(on: boolean) {
  const year = 365 * 24 * 60 * 60;
  document.cookie = `${CONSENT_COOKIE}=${on ? "on" : "off"}; Max-Age=${year}; Path=/; SameSite=Lax`;
  const win = w();
  if (!on) {
    if (GA_ID) win[`ga-disable-${GA_ID}`] = true;
    win.fbq?.("consent", "revoke");
    clearTrackingCookies();
  } else {
    win.fbq?.("consent", "grant");
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function clearTrackingCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (!name || !TRACKING_COOKIE.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}
