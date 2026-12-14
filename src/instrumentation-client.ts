import { initBotId } from "botid/client/core";

import { BOTID_ENABLED, BOTID_PROTECT } from "@/lib/signup/botid";

/**
 * Vercel BotID (decision 0009): an invisible bot check on the calendar email sign-up. Only on
 * Vercel; see src/lib/signup/botid.ts.
 */
if (BOTID_ENABLED) initBotId({ protect: BOTID_PROTECT });
