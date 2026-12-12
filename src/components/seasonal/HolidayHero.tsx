import { motion } from "framer-motion";
import { ArrowRight, Snowflake } from "lucide-react";
import { Link } from "react-router-dom";
import HolidaySnow from "@/components/seasonal/HolidaySnow";
import { PromoBonusBoard } from "@/components/seasonal/PromoBonusBoard";
import {
  formatUsd,
  maxBonusPct,
  pad2,
  useOfferClock,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Christmas & New Year version of the landing hero. Keeps the everyday hero's
 * shape (a centred statement over a wide board) on a winter-night band: the
 * `dark` class forces the dark tokens in either site theme, and
 * `.holiday-night` adds the sky. A string of lights along the top and light,
 * hero-only snow are the only festive touches. The snow has an on/off switch
 * and starts off for reduced-motion visitors.
 *
 * The countdown is tied to the real closing time and never resets.
 *
 * COMPLIANCE: deposit bonuses are a restricted promotion in several
 * jurisdictions. The eligibility and risk note is part of the offer — keep it.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

const BULBS = [
  "bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.8)]",
  "bg-amber-400 shadow-[0_0_8px_rgb(251_191_36/0.8)]",
  "bg-red-400 shadow-[0_0_8px_rgb(248_113_113/0.8)]",
  "bg-foreground/80 shadow-[0_0_8px_hsl(var(--foreground)/0.6)]",
] as const;

/** A static string of fairy lights — decorative. */
export function HolidayLights({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-5 items-start justify-between overflow-hidden px-2 ${className}`}
    >
      {/* the wire */}
      <span className="absolute inset-x-0 top-1 h-px bg-foreground/15" />
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className={`relative mt-1 h-2 w-1.5 shrink-0 rounded-b-full ${BULBS[i % BULBS.length]} ${i % 2 ? "translate-y-1" : ""} ${i > 17 ? "hidden md:block" : ""}`}
        />
      ))}
    </div>
  );
}

function Countdown({ promo }: { promo: PromoWindow }) {
  const c = useOfferClock(promo.startsAtMs, promo.endsAtMs);
  if (c.closed) return null;
  const label = c.opening
    ? `Starts ${promo.opensLabel} — in`
    : c.lastDay
      ? "New Year's Eve — last day, ends in"
      : "Offer ends 31 December — in";
  const units = [
    { v: c.days, l: "Days" },
    { v: c.hours, l: "Hrs" },
    { v: c.minutes, l: "Min" },
    { v: c.seconds, l: "Sec" },
  ];
  return (
    <div className="mb-8 short:mb-5">
      <p className="eyebrow mb-2">{label}</p>
      <div
        className="flex justify-center gap-2"
        aria-label={`${label} ${c.days} days ${c.hours} hours ${c.minutes} minutes`}
      >
        {units.map((u) => (
          <div
            key={u.l}
            className="min-w-[4.5rem] rounded-md border border-border bg-card/80 px-3 py-2 text-center backdrop-blur-sm short:py-1.5"
          >
            <span className="block font-mono text-3xl font-semibold tabular-nums leading-none short:text-2xl">
              {pad2(u.v)}
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {u.l}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface HolidayHeroProps {
  promo: PromoWindow;
  snow: boolean;
  onToggleSnow: () => void;
}

export default function HolidayHero({
  promo,
  snow,
  onToggleSnow,
}: HolidayHeroProps) {
  const [low, high] = promo.tiers;
  return (
    <section
      aria-labelledby="holiday-hero-heading"
      className="holiday-night dark relative z-10 overflow-hidden text-foreground"
    >
      {snow && <HolidaySnow className="absolute inset-0 h-full w-full" />}
      <HolidayLights />

      <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-10 lg:pt-14 short:pb-12 short:pt-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative mx-auto max-w-4xl text-center"
        >
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3 short:mb-3">
            <p className="eyebrow">
              Christmas &amp; New Year · {promo.rangeLabel}
            </p>
            <button
              type="button"
              onClick={onToggleSnow}
              aria-pressed={snow}
              title={snow ? "Turn off snow" : "Turn on snow"}
              className="flex items-center gap-1.5 rounded-md border border-border bg-card/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Snowflake size={12} aria-hidden="true" />
              {snow ? "Snow on" : "Snow off"}
            </button>
          </div>

          <h1
            id="holiday-hero-heading"
            className="mb-6 text-balance font-display text-[2.5rem] font-semibold leading-[1.02] sm:text-6xl lg:text-7xl short:mb-3 short:text-5xl"
          >
            Close {promo.year} with up to{" "}
            <span className="text-primary underline decoration-primary/60 decoration-[0.08em] underline-offset-[0.15em]">
              {maxBonusPct(promo.tiers)}%
            </span>{" "}
            on your deposit.
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-xl short:mb-4 short:text-base">
            Our year-end bonus: deposit {formatUsd(low.min)} or more by New
            Year&apos;s Eve and get a {low.bonusPct}% credit bonus. From{" "}
            {formatUsd(high.min)}, it rises to {high.bonusPct}%.
          </p>

          <Countdown promo={promo} />

          <div className="mb-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to="/login?mode=register" className="btn-cta group">
              Claim the year-end bonus
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              to="/how-to-deposit"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card/60 px-7 py-3.5 font-semibold text-foreground transition-colors hover:border-primary/50"
            >
              How deposits work
            </Link>
          </div>

          {/* Eligibility + risk. Part of the offer — see the file header. */}
          <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-muted-foreground">
            Bonus runs {promo.rangeLabel} {promo.year}.{" "}
            <Link to="/terms" className="font-semibold underline">
              T&amp;C apply
            </Link>
            . A promotional credit, not available in every jurisdiction;
            eligibility is confirmed at deposit. Forex and CFDs carry a high
            risk of losing money rapidly due to leverage.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="relative mx-auto mt-12 max-w-5xl short:mt-8"
        >
          <PromoBonusBoard promo={promo} title="Year-end bonus calculator" />
        </motion.div>
      </div>
    </section>
  );
}
