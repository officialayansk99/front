import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  formatClock,
  useOfferClock,
  type PromoWindow,
} from "@/components/seasonal/promo";
import { useBlackFriday } from "@/components/seasonal/useBlackFriday";

/**
 * Slim Black Friday strip — always black (the `dark` class forces the dark
 * tokens), with a mint hairline. Shared by the landing site's inner pages and
 * the client portal; dismissal is remembered per surface and per year.
 */

interface BlackFridayStripProps {
  promo: PromoWindow;
  surface: "landing" | "portal";
  ctaTo?: string;
  ctaLabel?: string;
}

export default function BlackFridayStrip({
  promo,
  surface,
  ctaTo,
  ctaLabel = "See offer",
}: BlackFridayStripProps) {
  const storageKey = `equiti.bf.strip.${surface}.${promo.year}`;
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
    ? `Black Friday bonus starts ${promo.opensLabel}`
    : clock.lastDay
      ? "Cyber Monday — last day of the bonus"
      : "Black Friday is live";

  return (
    <div className="dark relative z-[110] border-b border-border bg-background text-foreground">
      <div aria-hidden="true" className="h-[3px] w-full bg-primary" />
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-5 sm:px-6">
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
          aria-label="Dismiss Black Friday banner"
          className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Portal-wide strip; hides its link on the deposit page itself. */
export function BlackFridayPortalStrip() {
  const { promo } = useBlackFriday();
  const { pathname } = useLocation();
  if (!promo) return null;
  return (
    <BlackFridayStrip
      promo={promo}
      surface="portal"
      ctaTo={pathname === "/funds/deposit" ? undefined : "/funds/deposit"}
      ctaLabel="Deposit now"
    />
  );
}
