import { useState } from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { USDT_NETWORKS, type UsdtNetwork } from "@/shared/paymentMethods";

/**
 * USDT deposit instructions: pick the network, then scan the QR or copy the
 * address. The network warning is deliberately prominent — USDT sent on the
 * wrong chain is lost for good, and it is the most common crypto-deposit
 * mistake.
 */

interface UsdtDepositPanelProps {
  network: UsdtNetwork;
  onNetworkChange: (network: UsdtNetwork) => void;
  /** Deposit amount in USD from the form (NaN when empty). */
  amount: number;
}

export function UsdtDepositPanel({
  network,
  onNetworkChange,
  amount,
}: UsdtDepositPanelProps) {
  const [copied, setCopied] = useState(false);
  const active = USDT_NETWORKS[network];
  const hasAmount = Number.isFinite(amount) && amount > 0;

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(active.address);
      setCopied(true);
      toast.success(`${active.label} address copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — please select the address and copy it");
    }
  };

  return (
    <div className="space-y-4">
      {/* Network choice */}
      <div
        role="radiogroup"
        aria-label="USDT network"
        className="grid grid-cols-2 gap-2"
      >
        {(Object.keys(USDT_NETWORKS) as UsdtNetwork[]).map((key) => {
          const n = USDT_NETWORKS[key];
          const selected = key === network;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                onNetworkChange(key);
                setCopied(false);
              }}
              className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                selected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background/50 hover:border-primary/40"
              }`}
            >
              <span className="block text-sm font-bold">USDT · {n.label}</span>
              <span className="block text-[11px] text-muted-foreground">
                {n.chain}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center rounded-lg border bg-muted/30 p-4 sm:p-6">
        <div className="mx-auto mb-4 flex w-full max-w-[260px] items-center justify-center rounded-xl bg-white p-2 shadow-inner">
          <img
            key={active.qr}
            src={active.qr}
            alt={`QR code for the USDT ${active.label} deposit address`}
            className="h-auto w-full rounded-lg"
            width={240}
            height={240}
          />
        </div>

        <p className="mb-1 text-[10px] font-medium uppercase text-muted-foreground">
          {active.chain} address
        </p>
        <div className="flex w-full max-w-md items-stretch gap-2">
          <code className="min-w-0 flex-1 break-all rounded-md border bg-background/60 px-3 py-2 text-center font-mono text-sm font-semibold">
            {active.address}
          </code>
          <button
            type="button"
            onClick={copyAddress}
            aria-label={`Copy ${active.label} address`}
            className="flex shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors hover:bg-muted"
          >
            {copied ? (
              <Check size={14} className="text-emerald-500" />
            ) : (
              <Copy size={14} />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="mt-3 text-center text-sm">
          {hasAmount ? (
            <>
              Send{" "}
              <strong className="tabular-nums">
                {amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}{" "}
                USDT
              </strong>{" "}
              <span className="text-muted-foreground">(1 USDT ≈ 1 USD)</span>
            </>
          ) : (
            <span className="text-muted-foreground">
              Send the USDT equivalent of your deposit amount (1 USDT ≈ 1 USD).
            </span>
          )}
        </p>
      </div>

      <div className="flex gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed">
        <AlertTriangle
          size={16}
          className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <p>
          <strong className="text-foreground">
            Send only USDT on the {active.chain} network.
          </strong>{" "}
          <span className="text-muted-foreground">
            Other coins, or USDT on any other network, will be lost and cannot
            be recovered. Network fees are paid by the sender. After sending,
            upload a screenshot below and paste the transaction hash (TxID) in
            the comment.
          </span>
        </p>
      </div>
    </div>
  );
}
