import { useId } from "react";

/**
 * Diwali artwork as inline SVG, so the campaign adds no image downloads.
 * Flames flicker and glows breathe via `.animate-diwali-*` (index.css), which
 * stop under prefers-reduced-motion. No deity imagery — lamps and flowers only.
 */

export function Diya({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0%" stopColor="hsl(42 100% 62%)" stopOpacity="0.7" />
          <stop offset="100%" stopColor="hsl(32 100% 55%)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-flame`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(48 100% 88%)" />
          <stop offset="55%" stopColor="hsl(40 100% 58%)" />
          <stop offset="100%" stopColor="hsl(22 100% 50%)" />
        </linearGradient>
        <linearGradient id={`${id}-clay`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(30 62% 44%)" />
          <stop offset="100%" stopColor="hsl(16 62% 24%)" />
        </linearGradient>
      </defs>
      <circle
        cx="60"
        cy="44"
        r="44"
        fill={`url(#${id}-glow)`}
        className="animate-diwali-halo"
        style={{ animationDelay: `${delay}s` }}
      />
      <g
        className="animate-diwali-flicker"
        style={{ animationDelay: `${delay}s` }}
      >
        <path
          d="M60 12C70 30 74 42 60 62C46 42 50 30 60 12Z"
          fill={`url(#${id}-flame)`}
        />
      </g>
      <path
        d="M14 66C30 74 90 74 106 66C104 92 84 108 60 108C36 108 16 92 14 66Z"
        fill={`url(#${id}-clay)`}
      />
      <ellipse cx="60" cy="66" rx="46" ry="8" fill="hsl(24 55% 16%)" />
      <ellipse
        cx="60"
        cy="66"
        rx="46"
        ry="8"
        fill="none"
        stroke="hsl(43 92% 56%)"
        strokeWidth="2.5"
      />
      {[30, 45, 60, 75, 90].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={i === 2 ? 90 : i === 0 || i === 4 ? 84 : 88}
          r="2.4"
          fill="hsl(43 92% 62%)"
        />
      ))}
    </svg>
  );
}

const PETALS = Array.from({ length: 12 }, (_, i) => i * 30);

function Marigold({
  cx,
  cy,
  r,
  deep = false,
}: {
  cx: number;
  cy: number;
  r: number;
  deep?: boolean;
}) {
  const outer = deep ? "hsl(24 100% 50%)" : "hsl(36 100% 52%)";
  const inner = deep ? "hsl(32 100% 56%)" : "hsl(44 100% 58%)";
  return (
    <g>
      {PETALS.map((deg) => (
        <ellipse
          key={deg}
          cx={cx}
          cy={cy - r * 0.68}
          rx={r * 0.34}
          ry={r * 0.42}
          fill={outer}
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.6} fill={inner} />
      <circle cx={cx} cy={cy} r={r * 0.28} fill="hsl(28 90% 42%)" />
    </g>
  );
}

export function MarigoldCluster({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
      <path
        d="M16 92C30 60 54 58 72 70C56 86 38 94 16 92Z"
        fill="hsl(128 42% 30%)"
      />
      <path
        d="M148 90C136 60 112 56 94 68C108 86 126 94 148 90Z"
        fill="hsl(128 46% 26%)"
      />
      <Marigold cx={52} cy={72} r={30} />
      <Marigold cx={112} cy={70} r={28} deep />
      <Marigold cx={82} cy={44} r={32} />
    </svg>
  );
}
