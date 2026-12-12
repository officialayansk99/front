import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { HolidayLights } from "@/components/seasonal/HolidayHero";
import {
  formatClock,
  maxBonusPct,
  useOfferClock,
  type PromoWindow,
} from "@/components/seasonal/promo";
import { useHoliday } from "@/components/seasonal/useHoliday";

/**
 * Dashboard card for the Christmas & New Year bonus: winter-night card (forced
 * dark) with the two tiers, the countdown and the deposit link. No snow here —
 * motion stays in the landing hero. Renders nothing outside the campaign.
 */

function Countdown({ promo }: { promo: PromoWindow }) {
  const c = useOfferClock(promo.startsAtMs, promo.endsAtMs);
  if (c.closed) return null;
  return (
    <p className="text-xs font-semibold text-muted-foreground">
      {c.opening
        ? `Starts ${promo.opensLabel} · in`
        : c.lastDay
          ? "Last day · ends in"
          : "Ends in"}{" "}
      <span className="tabular-nums text-foreground">{formatClock(c)}</span>
    </p>
  );
}

export default function HolidayPortalOffer() {
  const { promo } = useHoliday();
  if (!promo) return null;

  return (
    <section
      aria-labelledby="holiday-portal-heading"
      className="holiday-night dark relative overflow-hidden rounded-xl border border-border text-foreground"
    >
      <HolidayLights />
      <div className="p-5 pt-3 sm:p-6 sm:pt-4">
        <div className="relative grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow mb-2">
              Christmas &amp; New Year · {promo.rangeLabel}
            </p>
            <h2
              id="holiday-portal-heading"
              className="font-display text-2xl font-semibold leading-tight sm:text-3xl"
            >
              Close {promo.year} with up to {maxBonusPct(promo.tiers)}% on your
              deposit.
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
              <Countdown promo={promo} />
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-x divide-border rounded-lg border border-border bg-card/80">
            {promo.tiers.map((t) => (
              <div key={t.min} className="p-3 sm:p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {t.label}
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  {t.bonusPct}%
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
        </div>

        <p className="relative mt-4 text-[11px] leading-relaxed text-muted-foreground">
          Credited by our team after your deposit is approved. Credit bonus is
          trading credit on your MT5 account. Not available in every
          jurisdiction;{" "}
          <Link to="/terms" className="font-semibold underline">
            T&amp;C apply
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
