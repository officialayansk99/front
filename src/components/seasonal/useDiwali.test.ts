import { describe, expect, it } from "vitest";
import {
  diwaliFestival,
  diwaliReward,
  formatUsd,
} from "@/components/seasonal/useDiwali";

const inSeason = (d: Date) => diwaliFestival(d) !== null;

/**
 * Dates: the 2026 offer opens 4 Nov (ahead of Dhanteras on the 6th, at the
 * client's request) and closes after Bhai Dooj on 11 Nov; teaser from 28 Oct.
 * All read in IST. Tiers: $1,000–$4,999 → 100% credit; $5,000+ → 100% credit
 * + 5% cashback.
 */

const utc = (y: number, m: number, d: number, h = 0, min = 0): Date =>
  new Date(Date.UTC(y, m, d, h, min));

describe("diwaliReward", () => {
  it("gives nothing below $1,000 and says how far the first tier is", () => {
    const r = diwaliReward(750);
    expect(r).toMatchObject({ tier: null, bonus: 0, cashback: 0 });
    expect(r.next?.tier.min).toBe(1000);
    expect(r.next?.gap).toBe(250);
  });

  it("gives a 100% credit bonus from exactly $1,000", () => {
    const r = diwaliReward(1000);
    expect(r.tier?.min).toBe(1000);
    expect(r.bonus).toBe(1000);
    expect(r.cashback).toBe(0);
    expect(r.next?.gap).toBe(4000);
  });

  it("stays in the first tier just under $5,000", () => {
    const r = diwaliReward(4999.5);
    expect(r.tier?.min).toBe(1000);
    expect(r.bonus).toBe(4999.5);
    expect(r.cashback).toBe(0);
    expect(r.next?.gap).toBe(0.5);
  });

  it("adds 5% cashback from exactly $5,000", () => {
    const r = diwaliReward(5000);
    expect(r.tier?.min).toBe(5000);
    expect(r.bonus).toBe(5000);
    expect(r.cashback).toBe(250);
    expect(r.next).toBeNull();
  });

  it("scales above $5,000 with no cap", () => {
    expect(diwaliReward(12000)).toMatchObject({ bonus: 12000, cashback: 600 });
  });

  it("treats empty or invalid input as zero", () => {
    expect(diwaliReward(Number.NaN)).toMatchObject({ tier: null, bonus: 0 });
    expect(diwaliReward(-50)).toMatchObject({ tier: null, bonus: 0 });
  });
});

describe("formatUsd", () => {
  it("drops cents on whole amounts and keeps them otherwise", () => {
    expect(formatUsd(5000)).toBe("$5,000");
    expect(formatUsd(1234.5)).toBe("$1,234.50");
  });
});

describe("diwaliFestival", () => {
  it("runs from the teaser through Bhai Dooj, on Indian time", () => {
    // 18:30 UTC on 27 Oct is 00:00 IST on 28 Oct — the teaser opens.
    expect(inSeason(utc(2026, 9, 27, 18, 29))).toBe(false);
    expect(inSeason(utc(2026, 9, 27, 18, 30))).toBe(true);
    expect(inSeason(utc(2026, 10, 11, 18, 29))).toBe(true);
    expect(inSeason(utc(2026, 10, 11, 18, 30))).toBe(false);
  });

  it("goes live at midnight IST on 4 November, not on Dhanteras", () => {
    expect(diwaliFestival(utc(2026, 10, 3, 18, 29))?.phase).toBe("teaser");
    expect(diwaliFestival(utc(2026, 10, 3, 18, 30))?.phase).toBe("live");
    // Today, 4 Nov, mid-afternoon IST: live.
    expect(diwaliFestival(utc(2026, 10, 4, 12, 30))?.phase).toBe("live");
    expect(diwaliFestival(utc(2026, 10, 10, 18, 30))?.phase).toBe("last-day");
  });

  it("labels the window from the offer's own start", () => {
    const f = diwaliFestival(utc(2026, 10, 4, 12, 30));
    expect(f?.opensLabel).toBe("4 November");
    expect(f?.rangeLabel).toBe("4–11 November");
    expect(f?.startsAtMs).toBe(Date.UTC(2026, 10, 3, 18, 30));
  });

  it("stays off in a year with no panchang entry", () => {
    expect(diwaliFestival(utc(2030, 10, 8, 12))).toBeNull();
  });
});
