import { useState } from "react";
import { Calculator } from "lucide-react";
import {
  bonusReward,
  formatUsd,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Deposit-bonus calculator for any campaign, laid out like the hero's market
 * board: one wide card, the input on the left and the results as muted mono
 * tiles on the right — the same tile style as the board's bid/ask cells.
 */

const PRESETS = [1000, 2500, 5000, 10000];

interface PromoBonusBoardProps {
  promo: PromoWindow;
  /** "Black Friday bonus calculator". */
  title: string;
}

export function PromoBonusBoard({ promo, title }: PromoBonusBoardProps) {
  // Opens on $5,000 so both perks are visible at first glance.
  const [raw, setRaw] = useState("5000");
  const amount = Number.parseFloat(raw);
  const deposit = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const { tiers } = promo;
  const reward = bonusReward(amount, tiers);
  const hasCashback = tiers.some((t) => t.cashbackPct > 0);

  const tiles = [
    { label: "Credit bonus", value: formatUsd(reward.bonus) },
    hasCashback
      ? { label: "Cashback", value: formatUsd(reward.cashback) }
      : {
          label: "Bonus rate",
          value: reward.tier ? `${reward.tier.bonusPct}%` : "—",
        },
    { label: "Balance with bonus", value: formatUsd(deposit + reward.bonus) },
    {
      label: "Your tier",
      value: reward.tier
        ? reward.tier.label
        : `Below ${formatUsd(tiers[0].min)}`,
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border border-t-2 border-t-primary bg-card text-left text-card-foreground shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15">
            <Calculator size={15} aria-hidden="true" className="text-primary" />
          </span>
          <p className="text-sm font-semibold">{title}</p>
        </div>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {promo.rangeLabel}
        </span>
      </div>

      <div className="grid divide-y divide-border md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] md:divide-x md:divide-y-0">
        <div className="p-4 sm:p-5">
          <label
            htmlFor="promo-board-amount"
            className="mb-1.5 block text-sm font-medium"
          >
            Your deposit (USD)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted-foreground">
              $
            </span>
            <input
              id="promo-board-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              className="h-11 w-full rounded-md border border-input bg-background pl-7 pr-3 font-mono text-base font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Quick amounts"
          >
            {PRESETS.map((p) => {
              const on = deposit === p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setRaw(String(p))}
                  className={`h-8 rounded-md border px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                    on
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {formatUsd(p)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div
            aria-live="polite"
            className="grid grid-cols-2 gap-1.5 lg:grid-cols-4"
          >
            {tiles.map((t) => (
              <div key={t.label} className="rounded-md bg-muted px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {t.label}
                </p>
                <p className="mt-1 font-mono text-base font-semibold tabular-nums leading-tight sm:text-lg">
                  {t.value}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {reward.next ? (
              <>
                Add{" "}
                <strong className="font-mono text-foreground">
                  {formatUsd(reward.next.gap)}
                </strong>{" "}
                to get a {reward.next.tier.perk}.
              </>
            ) : (
              <>Top tier: {tiers[tiers.length - 1].perk}.</>
            )}
          </p>
        </div>
      </div>

      <p className="border-t border-border px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground sm:px-5">
        {promo.phase === "teaser"
          ? `Opens ${promo.opensLabel}; deposits from then qualify. `
          : ""}
        Credit bonus is trading credit on your MT5 account, credited once your
        deposit is approved. Indicative; T&amp;C apply.
      </p>
    </div>
  );
}
