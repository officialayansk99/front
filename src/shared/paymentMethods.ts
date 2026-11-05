/**
 * Deposit payment methods. The method codes are what the backend stores on a
 * transaction (and validates in transaction.validation.js) — keep the two
 * lists in step.
 *
 * USDT addresses: each QR image under /public/payments was decoded and checked
 * against its address when this was added (Nov 2026). If an address changes,
 * replace the address AND its QR image together — a QR that disagrees with the
 * address printed beside it sends client funds to the wrong wallet.
 */

export const USDT_NETWORKS = {
  trc20: {
    method: "usdt_trc20",
    label: "TRC20",
    chain: "TRON (TRC20)",
    address: "THKaJyya5cDh3K4mzrHvZpUekDXHjzdkUN",
    qr: "/payments/usdt-trc20.jpg",
  },
  bep20: {
    method: "usdt_bep20",
    label: "BEP20",
    chain: "BNB Smart Chain (BEP20)",
    address: "0xfd32ddeaf2c5820e088c9712418afcbd8f039eab",
    qr: "/payments/usdt-bep20.jpg",
  },
} as const;

export type UsdtNetwork = keyof typeof USDT_NETWORKS;

const METHOD_LABELS: Record<string, string> = {
  bank_transfer: "Bank transfer",
  qr_code: "UPI / QR",
  usdt_trc20: "USDT · TRC20",
  usdt_bep20: "USDT · BEP20",
};

/** Human label for a stored method code, e.g. "usdt_trc20" → "USDT · TRC20". */
export function paymentMethodLabel(method?: string): string {
  if (!method) return "—";
  return METHOD_LABELS[method] ?? method.replace(/_/g, " ");
}
