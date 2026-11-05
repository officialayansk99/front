import { useLocation } from "react-router-dom";
import DiwaliStrip from "@/components/seasonal/DiwaliStrip";
import { useDiwali } from "@/components/seasonal/useDiwali";

/**
 * Portal-wide Diwali strip. Hides its "Deposit now" link on the deposit page
 * itself, where the form already shows the bonus live.
 */
export default function DiwaliPortalStrip() {
  const { festival } = useDiwali();
  const { pathname } = useLocation();
  if (!festival) return null;

  return (
    <DiwaliStrip
      festival={festival}
      surface="portal"
      ctaTo={pathname === "/funds/deposit" ? undefined : "/funds/deposit"}
      ctaLabel="Deposit now"
    />
  );
}
