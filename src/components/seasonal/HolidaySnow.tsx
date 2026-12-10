import { useEffect, useRef } from "react";

/**
 * Light snowfall for the year-end hero only — never site-wide. Sparse on
 * purpose (under 80 flakes, fewer on phones) so the copy keeps its contrast.
 *
 * One canvas, DPR-aware, 40fps cap, paused when the tab is hidden or the hero
 * scrolls out of view. Decorative: aria-hidden and click-through. The parent
 * only mounts it when snow is on (it is off by default for reduced motion,
 * and the hero has an on/off switch).
 */

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
}

export default function HolidaySnow({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let onScreen = true;
    let lastTime = 0;

    const makeFlake = (initial: boolean): Flake => {
      // Bigger flakes fall faster and brighter: a cheap depth cue.
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -6,
        r: 0.8 + depth * 2,
        vy: 0.35 + depth * 0.8,
        sway: 0.2 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + depth * 0.55,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 32 : 72;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const frameMs = 1000 / 40;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - lastTime < frameMs) return;
      const step = lastTime ? Math.min((now - lastTime) / frameMs, 2) : 1;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        f.phase += 0.02 * step;
        f.y += f.vy * step;
        f.x += Math.sin(f.phase) * f.sway * step;
        if (f.y > height + 6) Object.assign(f, makeFlake(false));
        if (f.x < -6) f.x = width + 6;
        if (f.x > width + 6) f.x = -6;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (onScreen && !document.hidden) {
        lastTime = 0;
        raf = requestAnimationFrame(draw);
      }
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    visibility.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", start);
    start();

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
