import { useCallback, useState } from "react";
import {
  type BonusTier,
  istYear,
  promoWindow,
  useReducedMotionPref,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Christmas & New Year (year-end) campaign, on the landing site and the client
 * portal.
 *
 * Brokers run their holiday offers through December and most close on 31 Dec,
 * so this one ends on New Year's Eve: "the year-end bonus" reads true right up
 * to the last day.
 */
export const HOLIDAY_DATES: Record<number, { opens: string; lastDay: string }> =
  {
    2026: { opens: "2026-12-11", lastDay: "2026-12-31" },
  };

/**
 * Client brief for the year-end offer (no cashback this time):
 *   $1,000 – $4,999   → 100% credit bonus
 *   $5,000 and above  → 125% credit bonus
 */
export const YEAR_END_TIERS: BonusTier[] = [
  {
    min: 1000,
    bonusPct: 100,
    cashbackPct: 0,
    label: "$1,000 – $4,999",
    perk: "100% credit bonus",
  },
  {
    min: 5000,
    bonusPct: 125,
    cashbackPct: 0,
    label: "$5,000 and above",
    perk: "125% credit bonus",
  },
];

/** Teaser window before the offer opens. */
const LEAD_IN_DAYS = 5;

const STORAGE_KEY = "equiti.holiday.snow";

/** The campaign at `date`, or null outside the window. */
export function holidayWindow(date = new Date()): PromoWindow | null {
  const now = date.getTime();
  const dates = HOLIDAY_DATES[istYear(now)];
  if (!dates) return null;
  return promoWindow(now, {
    opens: dates.opens,
    lastDay: dates.lastDay,
    leadInDays: LEAD_IN_DAYS,
    tiers: YEAR_END_TIERS,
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

export interface HolidayState {
  /** Campaign details, or null outside the window. */
  promo: PromoWindow | null;
  /** Whether the snow layer runs (off by default for reduced motion). */
  snow: boolean;
  /** Flip the snow on/off; remembered across visits. */
  toggleSnow: () => void;
}

export function useHoliday(): HolidayState {
  const promo = holidayWindow();
  const reduced = useReducedMotionPref();
  const [choice, setChoice] = useState<Choice>(() => readStored());

  const snow = promo !== null && (choice === null ? !reduced : choice === "on");

  const toggleSnow = useCallback(() => {
    const next = snow ? "off" : "on";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage may be blocked (private mode) — non-fatal */
    }
    setChoice(next);
  }, [snow]);

  return { promo, snow, toggleSnow };
}
