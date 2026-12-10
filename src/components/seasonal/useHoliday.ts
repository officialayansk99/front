import { useCallback, useState } from "react";
import {
  istYear,
  promoWindow,
  useReducedMotionPref,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Christmas & New Year (year-end) campaign, on the landing site and the client
 * portal. Same bonus tiers as Diwali and Black Friday (see promo.ts).
 *
 * Brokers run their holiday offers through December and most close on 31 Dec,
 * so this one ends on New Year's Eve: "the year-end bonus" reads true right up
 * to the last day.
 */
export const HOLIDAY_DATES: Record<number, { opens: string; lastDay: string }> =
  {
    2026: { opens: "2026-12-11", lastDay: "2026-12-31" },
  };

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
