import { Gift } from "lucide-react";
import {
  diwaliReward,
  formatUsd,
  type DiwaliFestival,
} from "@/components/seasonal/useDiwali";

/**
 * Live Diwali preview under the deposit amount: what this exact deposit earns,
 * and how much more reaches the next tier — the "add ₹X more for free
 * delivery" nudge every checkout uses, applied to the bonus tiers.
 */

interface DiwaliDepositBonusProps {
  festival: DiwaliFestival;
  /** The amount typed in the form, in USD (NaN when empty). */
  amount: number;
}

export function DiwaliDepositBonus({
  festival,
  amount,
}: DiwaliDepositBonusProps) {
  const reward = diwaliReward(amount);
  const teaser = festival.phase === "teaser";

  let headline: string;
  if (teaser) {
    headline = `Diwali bonus opens ${festival.opensLabel}. Deposits from then get 100% credit from $1,000, plus 5% cashback from $5,000.`;
  } else if (!reward.tier) {
    headline = reward.next
      ? `Add ${formatUsd(reward.next.gap)} more to get a 100% credit bonus (from $1,000).`
      : "";
  } else if (reward.cashback > 0) {
    headline = `This deposit earns ${formatUsd(reward.bonus)} credit bonus + ${formatUsd(reward.cashback)} cashback.`;
  } else {
    headline = `This deposit earns a ${formatUsd(reward.bonus)} credit bonus.`;
  }

  const nudge =
    !teaser && reward.tier && reward.next
      ? `Add ${formatUsd(reward.next.gap)} more to also get 5% cashback.`
      : null;

  return (
    <div
      aria-live="polite"
      className="mt-3 flex gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3"
    >
      <Gift
        size={18}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
      />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-foreground">{headline}</p>
        {nudge && <p className="mt-0.5 text-muted-foreground">{nudge}</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          Diwali offer {festival.rangeLabel}. Credited by our team once your
          deposit is approved; credit bonus is trading credit. T&amp;C apply.
        </p>
      </div>
    </div>
  );
}
