import { describe, expect, it } from "vitest";
import { blackFridayWindow } from "@/components/seasonal/useBlackFriday";
import { bonusReward } from "@/components/seasonal/promo";

/**
 * 2026: Black Friday 27 Nov, Cyber Monday 30 Nov, teaser from 26 Nov, all read
 * in IST. Inputs are UTC.
 */

const utc = (y: number, m: number, d: number, h = 0, min = 0): Date =>
  new Date(Date.UTC(y, m, d, h, min));

describe("blackFridayWindow", () => {
  it("teases from 26 Nov IST and is off before that", () => {
    // 18:30 UTC on 25 Nov = 00:00 IST on 26 Nov.
    expect(blackFridayWindow(utc(2026, 10, 25, 18, 29))).toBeNull();
    expect(blackFridayWindow(utc(2026, 10, 25, 18, 30))?.phase).toBe("teaser");
  });

  it("goes live at midnight IST on Black Friday", () => {
    expect(blackFridayWindow(utc(2026, 10, 26, 18, 29))?.phase).toBe("teaser");
    expect(blackFridayWindow(utc(2026, 10, 26, 18, 30))?.phase).toBe("live");
  });

  it("flags Cyber Monday as the last day and closes at midnight IST after it", () => {
    expect(blackFridayWindow(utc(2026, 10, 29, 18, 30))?.phase).toBe(
      "last-day",
    );
    expect(blackFridayWindow(utc(2026, 10, 30, 18, 29))?.phase).toBe(
      "last-day",
    );
    expect(blackFridayWindow(utc(2026, 10, 30, 18, 30))).toBeNull();
  });

  it("labels the window and pins the exact boundaries", () => {
    const w = blackFridayWindow(utc(2026, 10, 28, 6));
    expect(w?.rangeLabel).toBe("27–30 November");
    expect(w?.opensLabel).toBe("27 November");
    expect(w?.startsAtMs).toBe(Date.UTC(2026, 10, 26, 18, 30));
    expect(w?.endsAtMs).toBe(Date.UTC(2026, 10, 30, 18, 30));
  });

  it("stays off in a year with no dates", () => {
    expect(blackFridayWindow(utc(2030, 10, 29, 12))).toBeNull();
  });
});

describe("Black Friday uses the shared tiers", () => {
  it("matches the brief at each boundary", () => {
    expect(bonusReward(999)).toMatchObject({ tier: null, bonus: 0 });
    expect(bonusReward(1000)).toMatchObject({ bonus: 1000, cashback: 0 });
    expect(bonusReward(5000)).toMatchObject({ bonus: 5000, cashback: 250 });
  });
});
