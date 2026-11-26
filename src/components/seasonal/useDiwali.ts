import { useCallback, useState } from "react";
import {
  istYear,
  promoWindow,
  useReducedMotionPref,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Diwali campaign for Equiti Capitals — from the offer's opening day (which can
 * lead Dhanteras) through Bhai Dooj, on both the landing site and the client
 * portal.
 *
 * The bonus maths, IST windows and countdown are shared with the other
 * campaigns in ./promo.ts. This file keeps the Diwali dates and the names the
 * Diwali components already use.
 *
 * Same rules as the other seasonal skins:
 *  - LUNAR dates live in a table; a year with no entry never switches on.
 *  - TIME-BOXED: everything removes itself after Bhai Dooj.
 *  - TRUTHFUL TEASER: before the offer opens the copy says when it does.
 *  - Reduced-motion visitors get no animation unless they opt in by hand.
 */

export {
  DEPOSIT_BONUS_TIERS as DIWALI_TIERS,
  bonusReward as diwaliReward,
  formatUsd,
  useOfferClock,
  formatClock,
} from "@/components/seasonal/promo";
export type {
  BonusTier as DiwaliTier,
  BonusReward as DiwaliReward,
  PromoPhase as DiwaliPhase,
  OfferClock,
} from "@/components/seasonal/promo";
export type DiwaliFestival = PromoWindow;

const STORAGE_KEY = "equiti.diwali";

/**
 * Dhanteras, Lakshmi Puja and Bhai Dooj as IST calendar days, plus the day the
 * offer itself opens — a business decision, so it can lead the festival.
 * Sources differ on Bhai Dooj (10 or 11 Nov 2026); the later date is used so
 * the offer never closes early. Add the next year's row before October.
 */
export const DIWALI_DATES: Record<
  number,
  {
    /** First day deposits qualify. Client opened the 2026 offer on 4 Nov. */
    offerOpens: string;
    dhanteras: string;
    lakshmiPuja: string;
    bhaiDooj: string;
  }
> = {
  2026: {
    offerOpens: "2026-11-04",
    dhanteras: "2026-11-06",
    lakshmiPuja: "2026-11-08",
    bhaiDooj: "2026-11-11",
  },
};

/** Teaser window before the offer opens. */
const LEAD_IN_DAYS = 7;

/** The festival as it stands at `date`, or null outside the window. */
export function diwaliFestival(date = new Date()): DiwaliFestival | null {
  const now = date.getTime();
  const dates = DIWALI_DATES[istYear(now)];
  if (!dates) return null;
  return promoWindow(now, {
    opens: dates.offerOpens,
    lastDay: dates.bhaiDooj,
    leadInDays: LEAD_IN_DAYS,
  });
}

type Choice = "on" | "off" | null;

function readStored(): Choice {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

export interface DiwaliState {
  /** Whether the animated sparkle layer should run right now. */
  enabled: boolean;
  /** True inside the window. */
  inSeason: boolean;
  /** Festival details, or null outside the window. */
  festival: DiwaliFestival | null;
  /** Flip the effects on/off; remembered across visits. */
  toggle: () => void;
}

export function useDiwali(): DiwaliState {
  const festival = diwaliFestival();
  const inSeason = festival !== null;

  const [choice, setChoice] = useState<Choice>(() => readStored());
  const reducedMotion = useReducedMotionPref();

  const enabled =
    inSeason && (choice === null ? !reducedMotion : choice === "on");

  const toggle = useCallback(() => {
    const next = enabled ? "off" : "on";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage may be blocked (private mode) — non-fatal */
    }
    setChoice(next);
  }, [enabled]);

  return { enabled, inSeason, festival, toggle };
}
