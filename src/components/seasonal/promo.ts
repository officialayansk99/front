import { useEffect, useState } from "react";

/**
 * Shared engine for deposit-bonus campaigns (Diwali, Black Friday, …).
 *
 * Each campaign owns its dates and copy; the maths, the IST date windows and
 * the countdown live here once, so two campaigns can never disagree about what
 * a deposit earns or when an offer closes.
 *
 * NOTE: the backend has no bonus automation. Campaign UIs only display the
 * offer; the credit and cashback are applied by the team after approval, and
 * the copy says so.
 */

// ── Bonus tiers ───────────────────────────────────────────────────────────

export interface BonusTier {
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

/**
 * Client brief, used for Diwali and Black Friday 2026:
 *   $1,000 – $4,999   → 100% credit bonus
 *   $5,000 and above  → 100% credit bonus + 5% cashback
 * Ordered lowest first.
 */
export const DEPOSIT_BONUS_TIERS: BonusTier[] = [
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

/** "100% credit bonus from $1,000; 125% credit bonus from $5,000". */
export function offerSummary(tiers: BonusTier[]): string {
  return tiers.map((t) => `${t.perk} from ${formatUsd(t.min)}`).join("; ");
}

/** The highest credit-bonus percent on offer ("up to 125%"). */
export function maxBonusPct(tiers: BonusTier[]): number {
  return Math.max(...tiers.map((t) => t.bonusPct));
}

export interface BonusReward {
  /** The tier this deposit qualifies for, or null below the first tier. */
  tier: BonusTier | null;
  /** Credit bonus in USD. */
  bonus: number;
  /** Cashback in USD. */
  cashback: number;
  /** The next tier up and how much more it takes, or null at the top. */
  next: { tier: BonusTier; gap: number } | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** What a deposit of `amount` USD earns under `tiers`. */
export function bonusReward(
  amount: number,
  tiers: BonusTier[] = DEPOSIT_BONUS_TIERS,
): BonusReward {
  const a = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const tier = [...tiers].reverse().find((t) => a >= t.min) ?? null;
  const nextTier = tiers.find((t) => a < t.min) ?? null;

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

// ── Date windows (IST) ────────────────────────────────────────────────────

export const DAY_MS = 24 * 60 * 60 * 1000;
/** India is UTC+5:30 year round (no DST), so a fixed offset is exact. */
export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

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

/** 00:00 IST on a "YYYY-MM-DD" day, as a UTC timestamp. */
export function istMidnightMs(isoDay: string): number {
  return Date.parse(`${isoDay}T00:00:00Z`) - IST_OFFSET_MS;
}

/** The IST calendar year at `ms`. */
export function istYear(ms: number): number {
  return new Date(ms + IST_OFFSET_MS).getUTCFullYear();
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

export type PromoPhase = "teaser" | "live" | "last-day";

export interface PromoWindow {
  year: number;
  phase: PromoPhase;
  /** 00:00 IST on the first day deposits qualify. */
  startsAtMs: number;
  /** 00:00 IST the day after the last day — the offer closes. */
  endsAtMs: number;
  /** "27 November". */
  opensLabel: string;
  /** "27–30 November". */
  rangeLabel: string;
  /** This campaign's bonus tiers, lowest first. */
  tiers: BonusTier[];
}

/**
 * The campaign as it stands at `nowMs`, or null outside the window. `opens` and
 * `lastDay` are inclusive IST calendar days; a teaser runs for `leadInDays`
 * before `opens`, saying when the offer starts so nobody deposits early
 * thinking they qualify.
 */
export function promoWindow(
  nowMs: number,
  {
    opens,
    lastDay,
    leadInDays,
    tiers = DEPOSIT_BONUS_TIERS,
  }: {
    opens: string;
    lastDay: string;
    leadInDays: number;
    tiers?: BonusTier[];
  },
): PromoWindow | null {
  const startsAtMs = istMidnightMs(opens);
  const endsAtMs = istMidnightMs(lastDay) + DAY_MS;
  if (nowMs < startsAtMs - leadInDays * DAY_MS || nowMs >= endsAtMs)
    return null;

  const phase: PromoPhase =
    nowMs < startsAtMs
      ? "teaser"
      : endsAtMs - nowMs <= DAY_MS
        ? "last-day"
        : "live";

  return {
    year: istYear(startsAtMs),
    phase,
    startsAtMs,
    endsAtMs,
    opensLabel: dayLabel(opens),
    rangeLabel: rangeLabel(opens, lastDay),
    tiers,
  };
}

// ── Countdown ─────────────────────────────────────────────────────────────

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
 * Ticking countdown to the next real offer boundary, from the live clock so
 * the copy flips as midnight passes. It never resets or extends — a timer that
 * fakes urgency is a dark pattern. Call it from a small leaf component: it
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

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** "3d 04:12:09". */
export function formatClock(c: OfferClock): string {
  return `${c.days}d ${pad2(c.hours)}:${pad2(c.minutes)}:${pad2(c.seconds)}`;
}

// ── Motion preference ─────────────────────────────────────────────────────

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Live "prefers-reduced-motion" flag. */
export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
