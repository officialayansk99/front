import { useState } from "react";
import { ArrowRight, Snowflake, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  formatClock,
  useOfferClock,
  type PromoWindow,
} from "@/components/seasonal/promo";
import { useHoliday } from "@/components/seasonal/useHoliday";

/**
 * Slim Christmas & New Year strip on the winter-night band (forced dark).
 * Shared by the landing site's inner pages and the client portal; dismissal is
 * remembered per surface and per year.
 */

interface HolidayStripProps {
  promo: PromoWindow;
  surface: "landing" | "portal";
  ctaTo?: string;
  ctaLabel?: string;
}

export default function HolidayStrip({
  promo,
  surface,
  ctaTo,
  ctaLabel = "See offer",
}: HolidayStripProps) {
  const storageKey = `equiti.holiday.strip.${surface}.${promo.year}`;
  const clock = useOfferClock(promo.startsAtMs, promo.endsAtMs);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  });

  if (dismissed || clock.closed) return null;

  const close = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      /* non-fatal */
    }
  };

  const headline = clock.opening
    ? `Year-end bonus starts ${promo.opensLabel}`
    : clock.lastDay
      ? "New Year's Eve — last day of the year-end bonus"
      : "The year-end bonus is live";

  return (
    <div className="holiday-night dark relative z-[110] border-b border-border text-foreground">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-5 sm:px-6">
        <Snowflake
          size={16}
          aria-hidden="true"
          className="hidden shrink-0 text-primary sm:block"
        />
        <p className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span className="font-semibold">{headline}.</span>{" "}
          <span className="hidden text-muted-foreground md:inline">
            100% credit bonus on deposits from $1,000 — plus 5% cashback from
            $5,000. T&amp;C apply.
          </span>
        </p>
        <span className="shrink-0 whitespace-nowrap border-l border-border pl-3 text-xs font-semibold tabular-nums sm:pl-5">
          <span className="hidden text-muted-foreground sm:inline">
            {clock.opening ? "Starts in " : "Ends in "}
          </span>
          {formatClock(clock)}
        </span>
        {ctaTo && (
          <Link
            to={ctaTo}
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline sm:inline-flex"
          >
            {ctaLabel} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss year-end bonus banner"
          className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Portal-wide strip; hides its link on the deposit page itself. */
export function HolidayPortalStrip() {
  const { promo } = useHoliday();
  const { pathname } = useLocation();
  if (!promo) return null;
  return (
    <HolidayStrip
      promo={promo}
      surface="portal"
      ctaTo={pathname === "/funds/deposit" ? undefined : "/funds/deposit"}
      ctaLabel="Deposit now"
    />
  );
}
