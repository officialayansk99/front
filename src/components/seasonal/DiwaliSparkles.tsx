import { useEffect, useRef } from "react";

/**
 * A few gold sparks rising off the calculator's stage, plus soft lights that
 * breathe. Kept sparse for this brand: on a bone editorial page a dense field
 * would read as a different site. No fireworks.
 *
 * One canvas, DPR-aware, 40fps cap, paused when the tab is hidden or the stage
 * scrolls out of view.
 */

interface Spark {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  twinkle: number;
}

interface Glow {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

const GOLD = "42 100% 55%";
const AMBER = "30 100% 58%";

export default function DiwaliSparkles({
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

    let sparks: Spark[] = [];
    let glows: Glow[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let onScreen = true;
    let lastTime = 0;

    const makeSpark = (initial: boolean): Spark => ({
      x: Math.random() * width,
      y: initial
        ? Math.random() * height
        : height * (0.8 + Math.random() * 0.2),
      r: 0.7 + Math.random() * 1.5,
      vy: 0.2 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.35 + Math.random() * 0.45,
      twinkle: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isSmall = width < 420;
      sparks = Array.from({ length: isSmall ? 10 : 24 }, () => makeSpark(true));
      glows = Array.from({ length: isSmall ? 2 : 4 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 24 + Math.random() * 40,
        phase: Math.random() * Math.PI * 2,
        speed: 0.006 + Math.random() * 0.01,
      }));
    };

    const frameMs = 1000 / 40;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - lastTime < frameMs) return;
      const step = Math.min((now - lastTime) / frameMs, 2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const g of glows) {
        g.phase += g.speed * step;
        const glow = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        glow.addColorStop(
          0,
          `hsl(${AMBER} / ${0.1 + 0.05 * Math.sin(g.phase)})`,
        );
        glow.addColorStop(1, `hsl(${AMBER} / 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of sparks) {
        s.y -= s.vy * step;
        s.x += s.vx * step;
        s.twinkle += 0.08 * step;
        const life = Math.min(1, s.y / (height * 0.5));
        const flicker = 0.6 + 0.4 * Math.abs(Math.sin(s.twinkle));
        ctx.fillStyle = `hsl(${GOLD} / ${s.alpha * life * flicker})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.y < 0 || life <= 0) Object.assign(s, makeSpark(false));
      }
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
