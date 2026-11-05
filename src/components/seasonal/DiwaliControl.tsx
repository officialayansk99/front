import { EyeOff, Sparkles } from "lucide-react";

interface DiwaliControlProps {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * "Diwali effects on / off" — the escape hatch for the sparkle layer. Sits in
 * the hero's top row, since that is the only place the effects run. Squared
 * off, per the button note in index.css. The choice is remembered.
 */
export default function DiwaliControl({
  enabled,
  onToggle,
  className = "",
}: DiwaliControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      title={enabled ? "Turn off Diwali effects" : "Turn on Diwali effects"}
      className={`flex items-center gap-2 rounded-md border border-border bg-card/90 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {enabled ? (
        <Sparkles size={14} aria-hidden="true" className="text-amber-500" />
      ) : (
        <EyeOff
          size={14}
          aria-hidden="true"
          className="text-muted-foreground"
        />
      )}
      <span className="hidden sm:inline">
        {enabled ? "Diwali" : "Effects off"}
      </span>
    </button>
  );
}
