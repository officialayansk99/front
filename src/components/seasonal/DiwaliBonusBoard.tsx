import { useState } from "react";
import { Gift } from "lucide-react";
import {
  diwaliReward,
  formatUsd,
  type DiwaliFestival,
} from "@/components/seasonal/useDiwali";

/**
 * Diwali bonus calculator, laid out like the hero's market board: one wide
 * card, the input on the left and the results as muted mono tiles on the
 * right, the same tile style as the board's bid/ask cells. It takes the
 * board's place under the headline for the festival.
 */

const PRESETS = [1000, 2500, 5000, 10000];

interface DiwaliBonusBoardProps {
  festival: DiwaliFestival;
}

export function DiwaliBonusBoard({ festival }: DiwaliBonusBoardProps) {
  // Opens on $5,000 so both perks are visible at first glance.
  const [raw, setRaw] = useState("5000");
  const amount = Number.parseFloat(raw);
  const deposit = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const reward = diwaliReward(amount);

  const tiles = [
    { label: "Credit bonus", value: formatUsd(reward.bonus) },
    { label: "Cashback", value: formatUsd(reward.cashback) },
    { label: "Balance with bonus", value: formatUsd(deposit + reward.bonus) },
    {
      label: "Your tier",
      value: reward.tier ? reward.tier.label : "Below $1,000",
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border border-t-2 border-t-amber-500 bg-card text-left shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/15">
            <Gift
              size={15}
              aria-hidden="true"
              className="text-amber-600 dark:text-amber-400"
            />
          </span>
          <p className="text-sm font-semibold">Diwali bonus calculator</p>
        </div>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {festival.rangeLabel}
        </span>
      </div>

      <div className="grid divide-y divide-border md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] md:divide-x md:divide-y-0">
        {/* Input */}
        <div className="p-4 sm:p-5">
          <label
            htmlFor="diwali-board-amount"
            className="mb-1.5 block text-sm font-medium"
          >
            Your deposit (USD)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted-foreground">
              $
            </span>
            <input
              id="diwali-board-amount"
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

        {/* Results */}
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
                to get {reward.next.tier.perk}.
              </>
            ) : (
              <>Top tier: 100% credit bonus plus 5% cashback.</>
            )}
          </p>
        </div>
      </div>

      <p className="border-t border-border px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground sm:px-5">
        {festival.phase === "teaser"
          ? `Opens ${festival.opensLabel}; deposits from then qualify. `
          : ""}
        Credit bonus is trading credit on your MT5 account, credited once your
        deposit is approved. Indicative; T&amp;C apply.
      </p>
    </div>
  );
}
