import {
  istYear,
  promoWindow,
  useReducedMotionPref,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Black Friday campaign — Black Friday through Cyber Monday, on the landing
 * site and the client portal. Same bonus tiers as Diwali (see promo.ts).
 *
 * Black Friday is the day after US Thanksgiving (the fourth Thursday of
 * November), so it moves every year: add the next year's row here.
 */
export const BLACK_FRIDAY_DATES: Record<
  number,
  { blackFriday: string; cyberMonday: string }
> = {
  2026: { blackFriday: "2026-11-27", cyberMonday: "2026-11-30" },
};

/** Teaser the day before, so the offer can be promoted ahead of time. */
const LEAD_IN_DAYS = 1;

/** The campaign at `date`, or null outside the window. */
export function blackFridayWindow(date = new Date()): PromoWindow | null {
  const now = date.getTime();
  const dates = BLACK_FRIDAY_DATES[istYear(now)];
  if (!dates) return null;
  return promoWindow(now, {
    opens: dates.blackFriday,
    lastDay: dates.cyberMonday,
    leadInDays: LEAD_IN_DAYS,
  });
}

export interface BlackFridayState {
  /** Campaign details, or null outside the window. */
  promo: PromoWindow | null;
  /** Whether the scrolling ribbon may move (off for reduced motion). */
  motion: boolean;
}

export function useBlackFriday(): BlackFridayState {
  const reduced = useReducedMotionPref();
  return { promo: blackFridayWindow(), motion: !reduced };
}
