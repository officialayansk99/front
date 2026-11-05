import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatClock,
  useOfferClock,
  type DiwaliFestival,
} from "@/components/seasonal/useDiwali";

/**
 * Slim Diwali strip, shared by the landing site's inner pages and the client
 * portal. House editorial style: an amber hairline, one line of copy, the
 * countdown and a text link. Dismissal is remembered per surface and per year.
 */

interface DiwaliStripProps {
  festival: DiwaliFestival;
  /** Where the link goes; omit to hide it (e.g. already on that page). */
  ctaTo?: string;
  ctaLabel?: string;
  /** Distinguishes the landing strip from the portal strip. */
  surface: "landing" | "portal";
}

export default function DiwaliStrip({
  festival,
  ctaTo,
  ctaLabel = "See offer",
  surface,
}: DiwaliStripProps) {
  const storageKey = `equiti.diwali.strip.${surface}.${festival.year}`;
  const clock = useOfferClock(festival.startsAtMs, festival.endsAtMs);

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
    ? `Diwali bonus opens ${festival.opensLabel}`
    : clock.lastDay
      ? "Last day of the Diwali bonus"
      : "Happy Diwali";

  return (
    <div className="relative z-[110] border-b border-border bg-card/80 backdrop-blur-sm">
      <div aria-hidden="true" className="h-[3px] w-full bg-amber-500" />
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
            {clock.opening ? "Opens in " : "Ends in "}
          </span>
          {formatClock(clock)}
        </span>

        {ctaTo && (
          <Link
            to={ctaTo}
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-ink hover:underline sm:inline-flex"
          >
            {ctaLabel} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}

        <button
          type="button"
          onClick={close}
          aria-label="Dismiss Diwali banner"
          className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
