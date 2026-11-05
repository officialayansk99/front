import { useCallback, useEffect, useState } from "react";

/**
 * Diwali campaign for Equiti Capitals — from the offer's opening day (which can
 * lead Dhanteras) through Bhai Dooj, on both the
 * landing site and the client portal.
 *
 * Two bonus tiers, from the client brief:
 *   $1,000 – $4,999   → 100% credit bonus
 *   $5,000 and above  → 100% credit bonus + 5% cashback
 * `diwaliReward()` is the single source of truth for that maths. The landing
 * calculator, the dashboard card and the deposit form all read it, so the
 * numbers a visitor sees can never disagree between pages.
 *
 * Same rules as the other seasonal skins:
 *  - LUNAR dates live in a table; a year with no entry never switches on.
 *  - TIME-BOXED: everything removes itself after Bhai Dooj.
 *  - TRUTHFUL TEASER: before the offer opens the copy says when it does, so
 *    nobody deposits early thinking they qualify.
 *  - Reduced-motion visitors get no animation unless they opt in by hand.
 *
 * NOTE: the backend has no bonus automation. These components only display the
 * offer; the credit and cashback are applied by the team after approval, and
 * the copy says so.
 */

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

export interface DiwaliTier {
  /** Minimum deposit in USD. */
  min: number;
  /** Credit bonus, percent of the deposit. */
  bonusPct: number;
  /** Cashback, percent of the deposit. */
  cashbackPct: number;
  /** "$1,000 – $4,999". */
  label: string;
  /** "100% credit bonus". */
  perk: string;
}

/** Ordered lowest first. */
export const DIWALI_TIERS: DiwaliTier[] = [
  {
    min: 1000,
    bonusPct: 100,
    cashbackPct: 0,
    label: "$1,000 – $4,999",
    perk: "100% credit bonus",
  },
  {
    min: 5000,
    bonusPct: 100,
    cashbackPct: 5,
    label: "$5,000 and above",
    perk: "100% credit bonus + 5% cashback",
  },
];

export interface DiwaliReward {
  /** The tier this deposit qualifies for, or null below $1,000. */
  tier: DiwaliTier | null;
  /** Credit bonus in USD. */
  bonus: number;
  /** Cashback in USD. */
  cashback: number;
  /** The next tier up and how much more it takes, or null at the top. */
  next: { tier: DiwaliTier; gap: number } | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** What a deposit of `amount` USD earns during the offer. */
export function diwaliReward(amount: number): DiwaliReward {
  const a = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const tier = [...DIWALI_TIERS].reverse().find((t) => a >= t.min) ?? null;
  const nextTier = DIWALI_TIERS.find((t) => a < t.min) ?? null;

  return {
    tier,
    bonus: tier ? round2((a * tier.bonusPct) / 100) : 0,
    cashback: tier ? round2((a * tier.cashbackPct) / 100) : 0,
    next: nextTier ? { tier: nextTier, gap: round2(nextTier.min - a) } : null,
  };
}

/** "$5,000" or "$1,234.50". */
export function formatUsd(n: number): string {
  const whole = Math.abs(n % 1) < 0.005;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** India is UTC+5:30 year round (no DST), so a fixed offset is exact. */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
/** Teaser window before the offer opens. */
const LEAD_IN_DAYS = 7;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function istMidnightMs(isoDay: string): number {
  return Date.parse(`${isoDay}T00:00:00Z`) - IST_OFFSET_MS;
}

function dayLabel(isoDay: string): string {
  const [, month, day] = isoDay.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

function rangeLabel(from: string, to: string): string {
  const [, m1, d1] = from.split("-").map(Number);
  const [, m2, d2] = to.split("-").map(Number);
  return m1 === m2
    ? `${d1}–${d2} ${MONTHS[m1 - 1]}`
    : `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]}`;
}

export type DiwaliPhase = "teaser" | "live" | "last-day";

export interface DiwaliFestival {
  year: number;
  phase: DiwaliPhase;
  /** 00:00 IST on the offer's opening day. */
  startsAtMs: number;
  /** 00:00 IST the day after Bhai Dooj — the offer closes. */
  endsAtMs: number;
  /** "6 November". */
  opensLabel: string;
  /** "6–11 November". */
  rangeLabel: string;
}

/** The festival as it stands at `date`, or null outside the window. */
export function diwaliFestival(date = new Date()): DiwaliFestival | null {
  const now = date.getTime();
  const year = new Date(now + IST_OFFSET_MS).getUTCFullYear();
  const dates = DIWALI_DATES[year];
  if (!dates) return null;

  const startsAtMs = istMidnightMs(dates.offerOpens);
  const endsAtMs = istMidnightMs(dates.bhaiDooj) + DAY_MS;
  if (now < startsAtMs - LEAD_IN_DAYS * DAY_MS || now >= endsAtMs) return null;

  const phase: DiwaliPhase =
    now < startsAtMs
      ? "teaser"
      : endsAtMs - now <= DAY_MS
        ? "last-day"
        : "live";

  return {
    year,
    phase,
    startsAtMs,
    endsAtMs,
    opensLabel: dayLabel(dates.offerOpens),
    rangeLabel: rangeLabel(dates.offerOpens, dates.bhaiDooj),
  };
}

export interface OfferClock {
  opening: boolean;
  lastDay: boolean;
  closed: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Ticking countdown to the next offer boundary, from the live clock so the
 * copy flips as midnight passes. Call it from a small leaf component: it
 * re-renders its caller once a second.
 */
export function useOfferClock(
  startsAtMs: number,
  endsAtMs: number,
): OfferClock {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endsAtMs) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [endsAtMs]);

  const opening = now < startsAtMs;
  const ms = Math.max(0, (opening ? startsAtMs : endsAtMs) - now);
  const total = Math.floor(ms / 1000);

  return {
    opening,
    lastDay: !opening && endsAtMs - now <= DAY_MS,
    closed: ms <= 0,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "3d 04:12:09". */
export function formatClock(c: OfferClock): string {
  return `${c.days}d ${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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
