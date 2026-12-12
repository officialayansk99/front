import { Gift } from "lucide-react";
import {
  bonusReward,
  formatUsd,
  offerSummary,
  type PromoWindow,
} from "@/components/seasonal/promo";

/**
 * Live campaign preview under the deposit amount: what this exact deposit
 * earns, and how much more reaches the next tier.
 */

interface PromoDepositBonusProps {
  promo: PromoWindow;
  /** "Black Friday". */
  offerName: string;
  /** The amount typed in the form, in USD (NaN when empty). */
  amount: number;
}

export function PromoDepositBonus({
  promo,
  offerName,
  amount,
}: PromoDepositBonusProps) {
  const { tiers } = promo;
  const reward = bonusReward(amount, tiers);
  const teaser = promo.phase === "teaser";

  let headline: string;
  if (teaser) {
    headline = `${offerName} bonus opens ${promo.opensLabel}. Deposits from then get ${offerSummary(tiers)}.`;
  } else if (!reward.tier) {
    headline = reward.next
      ? `Add ${formatUsd(reward.next.gap)} more to get a ${tiers[0].perk} (from ${formatUsd(tiers[0].min)}).`
      : "";
  } else if (reward.cashback > 0) {
    headline = `This deposit earns ${formatUsd(reward.bonus)} credit bonus + ${formatUsd(reward.cashback)} cashback.`;
  } else {
    headline = `This deposit earns a ${formatUsd(reward.bonus)} credit bonus.`;
  }

  const nudge =
    !teaser && reward.tier && reward.next
      ? `Add ${formatUsd(reward.next.gap)} more to get a ${reward.next.tier.perk}.`
      : null;

  return (
    <div
      aria-live="polite"
      className="mt-3 flex gap-3 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3"
    >
      <Gift
        size={18}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-gold-ink"
      />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-foreground">{headline}</p>
        {nudge && <p className="mt-0.5 text-muted-foreground">{nudge}</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          {offerName} offer {promo.rangeLabel}. Credited by our team once your
          deposit is approved; credit bonus is trading credit. T&amp;C apply.
        </p>
      </div>
    </div>
  );
}
