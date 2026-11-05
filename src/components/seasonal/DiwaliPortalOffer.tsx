import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Diya } from "@/components/seasonal/DiwaliArt";
import {
  DIWALI_TIERS,
  formatClock,
  useDiwali,
  useOfferClock,
  type DiwaliFestival,
} from "@/components/seasonal/useDiwali";

/**
 * Dashboard card for the Diwali offer. Renders nothing outside the festival, so
 * the dashboard needs no seasonal logic of its own.
 */

function Countdown({ festival }: { festival: DiwaliFestival }) {
  const clock = useOfferClock(festival.startsAtMs, festival.endsAtMs);
  if (clock.closed) return null;
  return (
    <p className="text-xs font-semibold text-muted-foreground">
      {clock.opening ? `Opens ${festival.opensLabel} · in` : "Ends in"}{" "}
      <span className="tabular-nums text-foreground">{formatClock(clock)}</span>
    </p>
  );
}

export default function DiwaliPortalOffer() {
  const { festival } = useDiwali();
  if (!festival) return null;

  return (
    <section
      aria-labelledby="diwali-portal-heading"
      className="relative overflow-hidden rounded-xl border border-border border-t-4 border-t-amber-500 bg-card p-5 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[radial-gradient(circle,hsl(38_100%_58%/0.22),transparent_70%)]"
      />

      <div className="relative grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow mb-2">Diwali offer · {festival.rangeLabel}</p>
          <h2
            id="diwali-portal-heading"
            className="font-display text-2xl font-semibold leading-tight sm:text-3xl"
          >
            Happy Diwali. Fund your account and trade brighter.
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/funds/deposit"
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Deposit now
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Countdown festival={festival} />
          </div>
        </div>

        <div className="flex items-end gap-3">
          <dl className="grid flex-1 grid-cols-2 divide-x divide-border rounded-lg border border-border">
            {DIWALI_TIERS.map((t) => (
              <div key={t.min} className="p-3 sm:p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {t.label}
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  100%
                  {t.cashbackPct > 0 && (
                    <span className="text-xl text-muted-foreground">
                      {" "}
                      + {t.cashbackPct}%
                    </span>
                  )}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  {t.cashbackPct > 0
                    ? "credit bonus + cashback"
                    : "credit bonus"}
                </dd>
              </div>
            ))}
          </dl>
          <Diya className="hidden h-20 w-20 shrink-0 sm:block" />
        </div>
      </div>

      <p className="relative mt-4 text-[11px] leading-relaxed text-muted-foreground">
        Credited by our team after your deposit is approved. Credit bonus is
        trading credit on your MT5 account. Not available in every jurisdiction;{" "}
        <Link to="/terms" className="font-semibold underline">
          T&amp;C apply
        </Link>
        .
      </p>
    </section>
  );
}
