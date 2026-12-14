/**
 * Whether Vercel BotID runs (decision 0009). It only works on Vercel: elsewhere its browser
 * script can't load and the sign-up would hang. The browser and the server must agree, or
 * every sign-up would look like a bot, so both read this one value. NEXT_PUBLIC_VERCEL_ENV is
 * set by Vercel at build time (its system environment variables) and is inlined into both.
 */
export const BOTID_ENABLED = Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV);

/** The protected request: the sign-up's server action, posted to the home page. */
export const BOTID_PROTECT = [{ path: "/", method: "POST" as const }];
