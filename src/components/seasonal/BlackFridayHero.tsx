import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PromoBonusBoard } from "@/components/seasonal/PromoBonusBoard";
import {
  pad2,
  useOfferClock,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Black Friday version of the landing hero. Keeps the everyday hero's shape —
 * a centred statement over a wide board — as a full-bleed onyx band (the
 * `dark` class forces the dark tokens in either site theme). The classic sale
 * ribbon runs across the top; the countdown is tied to the real closing time
 * and never resets.
 *
 * COMPLIANCE: deposit bonuses are a restricted promotion in several
 * jurisdictions. The eligibility and risk note is part of the offer — keep it.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

function SaleRibbon({
  promo,
  moving,
}: {
  promo: PromoWindow;
  moving: boolean;
}) {
  const words = [
    "Black Friday",
    "100% credit bonus",
    "Cyber Monday",
    "+5% cashback from $5,000",
    promo.rangeLabel,
  ];
  const run = [...words, ...words];
  return (
    <div className="overflow-hidden border-y border-primary/30 bg-primary text-primary-foreground">
      {/* Decorative: every word repeats information shown elsewhere. */}
      <div
        className={`flex w-max py-2 ${moving ? "animate-bf-ribbon" : ""}`}
        aria-hidden="true"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {run.map((w, i) => (
              <span
                key={`${copy}-${i}`}
                className="flex items-center gap-5 px-5 font-mono text-xs font-bold uppercase tracking-[0.18em]"
              >
                {w}
                <span aria-hidden="true">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Countdown({ promo }: { promo: PromoWindow }) {
  const c = useOfferClock(promo.startsAtMs, promo.endsAtMs);
  if (c.closed) return null;
  const label = c.opening
    ? `Starts ${promo.opensLabel} — in`
    : c.lastDay
      ? "Cyber Monday — last day, ends in"
      : "Offer ends in";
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
            className="min-w-[4.5rem] rounded-md border border-border bg-card px-3 py-2 text-center short:py-1.5"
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

interface BlackFridayHeroProps {
  promo: PromoWindow;
  motion: boolean;
}

export default function BlackFridayHero({
  promo,
  motion: moving,
}: BlackFridayHeroProps) {
  return (
    <section
      aria-labelledby="bf-hero-heading"
      className="dark relative z-10 bg-background text-foreground"
    >
      <SaleRibbon promo={promo} moving={moving} />

      <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-12 lg:pt-16 short:pb-12 short:pt-8">
        <div className="hero-grid-bg pointer-events-none absolute inset-0" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative mx-auto max-w-4xl text-center"
        >
          <p className="eyebrow mb-6 short:mb-3">
            Black Friday – Cyber Monday · {promo.rangeLabel}
          </p>

          <h1
            id="bf-hero-heading"
            className="mb-6 text-balance font-display text-[2.5rem] font-semibold leading-[1.02] sm:text-6xl lg:text-7xl short:mb-3 short:text-5xl"
          >
            Black Friday: we match your deposit,{" "}
            <span className="text-primary underline decoration-primary/60 decoration-[0.08em] underline-offset-[0.15em]">
              100%
            </span>
            .
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-xl short:mb-4 short:text-base">
            Deposit $1,000 or more by Cyber Monday and get a 100% credit bonus.
            From $5,000, we add 5% cashback on top.
          </p>

          <Countdown promo={promo} />

          <div className="mb-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to="/login?mode=register" className="btn-cta group">
              Claim the Black Friday bonus
              <ArrowRight
                size={18}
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
          <PromoBonusBoard
            promo={promo}
            title="Black Friday bonus calculator"
          />
        </motion.div>
      </div>
    </section>
  );
}
