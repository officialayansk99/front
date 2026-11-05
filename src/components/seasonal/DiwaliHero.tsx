import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { DiwaliBonusBoard } from "@/components/seasonal/DiwaliBonusBoard";
import { Diya, MarigoldCluster } from "@/components/seasonal/DiwaliArt";
import DiwaliControl from "@/components/seasonal/DiwaliControl";
import DiwaliSparkles from "@/components/seasonal/DiwaliSparkles";
import {
  DIWALI_TIERS,
  formatClock,
  useOfferClock,
  type DiwaliFestival,
} from "@/components/seasonal/useDiwali";

/**
 * Diwali version of the landing hero. Keeps the everyday hero's shape — a
 * centred statement over a wide board — so the page still reads as Equiti.
 * For the festival the board is the bonus calculator, lamps are lit at its
 * corners and a few sparks rise behind the statement.
 *
 * The accent word keeps the brand's gold-ink text colour, with an amber
 * underline; amber is otherwise used as a fill only, per the contrast note in
 * index.css.
 *
 * COMPLIANCE: deposit bonuses are a restricted promotion in several
 * jurisdictions. The eligibility and risk note is part of the offer — keep it.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

function OfferCountdown({ festival }: { festival: DiwaliFestival }) {
  const clock = useOfferClock(festival.startsAtMs, festival.endsAtMs);
  if (clock.closed) return null;
  const label = clock.opening
    ? `Opens ${festival.opensLabel} · starts in`
    : clock.lastDay
      ? "Last day · ends in"
      : "Offer ends in";
  return (
    <p className="text-xs font-semibold text-muted-foreground">
      {label}{" "}
      <span className="font-mono tabular-nums text-foreground">
        {formatClock(clock)}
      </span>
    </p>
  );
}

interface DiwaliHeroProps {
  festival: DiwaliFestival;
  effects: boolean;
  onToggleEffects: () => void;
}

export default function DiwaliHero({
  festival,
  effects,
  onToggleEffects,
}: DiwaliHeroProps) {
  return (
    <section
      className="relative z-10 pb-16 pt-10 lg:pt-16 short:pb-12 short:pt-6"
      aria-labelledby="diwali-hero-heading"
    >
      <div className="hero-grid-bg pointer-events-none absolute inset-0" />
      {effects && (
        <DiwaliSparkles className="absolute inset-x-0 top-0 h-[70%] w-full" />
      )}

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto max-w-4xl text-center"
        >
          <div className="mb-6 flex items-center justify-center gap-3 short:mb-4">
            <p className="eyebrow">Diwali offer · {festival.rangeLabel}</p>
            <DiwaliControl enabled={effects} onToggle={onToggleEffects} />
          </div>

          <h1
            id="diwali-hero-heading"
            className="mb-6 text-balance font-display text-[2.5rem] font-semibold leading-[1.02] sm:text-6xl lg:text-7xl short:mb-3 short:text-5xl"
          >
            This Diwali, trade{" "}
            <span className="text-gold-ink underline decoration-amber-500 decoration-[0.1em] underline-offset-[0.15em]">
              brighter
            </span>
            .
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-xl short:mb-4 short:text-base">
            Deposit $1,000 or more and get a 100% credit bonus. From $5,000, we
            add 5% cashback on top.
          </p>

          {/* The two tiers, as one bordered row like the trust figures. */}
          <dl className="mx-auto mb-8 grid max-w-2xl grid-cols-2 border-y border-border short:mb-4">
            {DIWALI_TIERS.map((t, i) => (
              <div
                key={t.min}
                className={`px-3 py-4 short:py-2 ${i > 0 ? "border-l border-border" : ""}`}
              >
                <dt className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {t.label}
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums sm:text-3xl">
                  100%
                  {t.cashbackPct > 0 && (
                    <span className="text-muted-foreground">
                      {" "}
                      + {t.cashbackPct}%
                    </span>
                  )}
                </dd>
                <dd className="mt-0.5 text-xs text-muted-foreground">
                  {t.cashbackPct > 0
                    ? "credit bonus + cashback"
                    : "credit bonus"}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mb-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to="/login?mode=register" className="btn-cta group">
              Claim your Diwali bonus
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

          <OfferCountdown festival={festival} />

          {/* Eligibility + risk. Part of the offer — see the file header. */}
          <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-relaxed text-muted-foreground">
            Bonus runs {festival.rangeLabel} {festival.year}.{" "}
            <Link to="/terms" className="font-semibold underline">
              T&amp;C apply
            </Link>
            . A promotional credit, not available in every jurisdiction;
            eligibility is confirmed at deposit. Forex and CFDs carry a high
            risk of losing money rapidly due to leverage.
          </p>
        </motion.div>

        {/* The board slot — the calculator, lamps lit at its corners. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="relative mx-auto mt-12 max-w-5xl short:mt-8"
        >
          <DiwaliBonusBoard festival={festival} />
          {/* Desktop: lamps stand just outside the board's corners, clear of
              its footnote. */}
          <Diya className="pointer-events-none absolute -bottom-4 -left-24 hidden h-24 w-24 xl:block" />
          <div className="pointer-events-none absolute -bottom-4 -right-24 hidden items-end xl:flex">
            <Diya className="h-20 w-20" delay={0.45} />
            <MarigoldCluster className="-ml-4 h-16 w-auto" />
          </div>
          {/* Smaller screens: the lamps sit in a row under the board. */}
          <div className="mt-4 flex items-end justify-center gap-1 xl:hidden">
            <Diya className="h-14 w-14" />
            <MarigoldCluster className="h-12 w-auto" />
            <Diya className="h-12 w-12" delay={0.45} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
