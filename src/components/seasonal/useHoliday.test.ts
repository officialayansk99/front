import { describe, expect, it } from "vitest";
import { holidayWindow } from "@/components/seasonal/useHoliday";

/**
 * 2026: offer 11–31 Dec, teaser from 6 Dec, all read in IST. Inputs are UTC
 * (18:30 UTC = 00:00 IST the next day).
 */

const utc = (y: number, m: number, d: number, h = 0, min = 0): Date =>
  new Date(Date.UTC(y, m, d, h, min));

describe("holidayWindow", () => {
  it("is off before the teaser and teases from 6 Dec IST", () => {
    expect(holidayWindow(utc(2026, 11, 1, 12))).toBeNull();
    expect(holidayWindow(utc(2026, 11, 5, 18, 29))).toBeNull();
    expect(holidayWindow(utc(2026, 11, 5, 18, 30))?.phase).toBe("teaser");
    expect(holidayWindow(utc(2026, 11, 10, 12))?.phase).toBe("teaser");
  });

  it("goes live at midnight IST on 11 Dec", () => {
    expect(holidayWindow(utc(2026, 11, 10, 18, 29))?.phase).toBe("teaser");
    expect(holidayWindow(utc(2026, 11, 10, 18, 30))?.phase).toBe("live");
    expect(holidayWindow(utc(2026, 11, 25, 6))?.phase).toBe("live");
  });

  it("flags New Year's Eve as the last day and closes at 2027 midnight IST", () => {
    expect(holidayWindow(utc(2026, 11, 30, 18, 30))?.phase).toBe("last-day");
    expect(holidayWindow(utc(2026, 11, 31, 18, 29))?.phase).toBe("last-day");
    expect(holidayWindow(utc(2026, 11, 31, 18, 30))).toBeNull();
  });

  it("labels the window and pins the exact boundaries", () => {
    const w = holidayWindow(utc(2026, 11, 24, 6));
    expect(w?.rangeLabel).toBe("11–31 December");
    expect(w?.opensLabel).toBe("11 December");
    expect(w?.year).toBe(2026);
    expect(w?.startsAtMs).toBe(Date.UTC(2026, 11, 10, 18, 30));
    expect(w?.endsAtMs).toBe(Date.UTC(2026, 11, 31, 18, 30));
  });

  it("stays off in a year with no dates", () => {
    expect(holidayWindow(utc(2030, 11, 24, 12))).toBeNull();
  });
});
