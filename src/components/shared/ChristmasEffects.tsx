import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchSeasonSettings } from "@/lib/seasonApi";

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  swayOffset: number;
  isCascade?: boolean;
  life?: number;
}

interface SleighPass {
  id: number;
  topCss: string;
  direction: "ltr" | "rtl";
  durationMs: number;
}

interface HeadingCap {
  id: string;
  left: number;
  top: number;
  width: number;
  fill: number; // 0..1
  el: HTMLElement;
}

function SantaSleighSvg({ direction }: { direction: "ltr" | "rtl" }) {
  return (
    <div
      style={{
        transform: direction === "rtl" ? "scaleX(-1)" : undefined,
      }}
      className="flex items-center gap-1 drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]"
    >
      <svg
        width="210"
        height="56"
        viewBox="0 0 240 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-44 sm:w-52 h-auto"
      >
        {/* Snow spray kicking up behind the sleigh */}
        <g className="sleigh-snow-spray">
          <path d="M10 49 Q18 43 26 49 Q20 52 10 49 Z" fill="#ffffff" opacity="0.9" />
          <circle cx="8" cy="44" r="2" fill="#ffffff" opacity="0.85" />
          <circle cx="15" cy="40" r="1.6" fill="#e0f2fe" opacity="0.9" />
          <circle cx="22" cy="44" r="1.4" fill="#ffffff" opacity="0.8" />
        </g>

        {/* Sleigh runners & body */}
        <path
          d="M25 50 C18 50 16 42 22 40 L24 44 C24 46 26 47 30 47 L74 47 C79 47 82 44 84 40 L87 42 C84 48 79 50 72 50 Z"
          fill="#f59e0b"
        />
        {/* Gift sack behind Santa */}
        <ellipse cx="33" cy="30" rx="8" ry="9" fill="#a16207" />
        <path
          d="M27 45 L23 28 L44 28 C48 28 52 34 58 34 L77 34 L73 45 Z"
          fill="#b91c1c"
          stroke="#fbbf24"
          strokeWidth="1.5"
        />
        {/* Santa */}
        <circle cx="44" cy="22" r="6" fill="#fecaca" />
        <path d="M38 19 C40 12 48 12 50 19 Z" fill="#dc2626" />
        <circle cx="50" cy="15" r="2.2" fill="#ffffff" />
        <path d="M39 23 Q44 30 49 23 Z" fill="#ffffff" />
        <rect x="37" y="25" width="14" height="8" rx="3" fill="#dc2626" />

        {/* Reins */}
        <line x1="75" y1="35" x2="118" y2="30" stroke="#fcd34d" strokeWidth="1.4" />
        <line x1="118" y1="30" x2="165" y2="28" stroke="#fcd34d" strokeWidth="1.4" />

        {/* Reindeer 1 (Back) - outer g holds translate, inner g animates gallop */}
        <g transform="translate(108, 18)">
          <g className="reindeer-gallop">
            <ellipse cx="18" cy="18" rx="11" ry="6" fill="#92400e" />
            <path d="M24 15 L29 7 L34 9 L28 18 Z" fill="#92400e" />
            <circle cx="34" cy="9" r="1.8" fill="#ef4444" />
            <path d="M28 7 L26 2 M28 7 L31 2" stroke="#fcd34d" strokeWidth="1.3" />
            <path d="M11 22 L7 31" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-back" />
            <path d="M16 22 L15 31" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-back" />
            <path d="M22 22 L25 31" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-front" />
            <path d="M26 22 L30 31" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-front" />
          </g>
        </g>

        {/* Reindeer 2 (Lead) */}
        <g transform="translate(156, 14)">
          <g className="reindeer-gallop" style={{ animationDelay: "0.14s" }}>
            <ellipse cx="18" cy="18" rx="11.5" ry="6" fill="#78350f" />
            <path d="M24 15 L30 7 L35 9 L28 18 Z" fill="#78350f" />
            <circle cx="35.5" cy="9" r="2.2" fill="#ef4444" />
            <path d="M29 7 L27 1 M29 7 L32 1" stroke="#fde68a" strokeWidth="1.4" />
            <path d="M11 22 L6 31" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-back" />
            <path d="M16 22 L14 31" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-back" />
            <path d="M22 22 L26 31" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-front" />
            <path d="M26 22 L31 31" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" className="reindeer-leg-front" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export function ChristmasEffects() {
  const { data } = useQuery({
    queryKey: ["season", "settings"],
    queryFn: fetchSeasonSettings,
    staleTime: 60_000,
    retry: false,
  });

  const isChristmasOn = data ? data.christmasMode : true;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const clearedAtRef = useRef<WeakMap<HTMLElement, number>>(new WeakMap());
  const [sleighPass, setSleighPass] = useState<SleighPass | null>(null);
  const [headingCaps, setHeadingCaps] = useState<HeadingCap[]>([]);

  useEffect(() => {
    if (isChristmasOn) {
      document.body.classList.add("christmas-mode");
    } else {
      document.body.classList.remove("christmas-mode");
    }
    return () => {
      document.body.classList.remove("christmas-mode");
    };
  }, [isChristmasOn]);

  // Snowfall canvas + heading snow-drop cascade
  useEffect(() => {
    if (!isChristmasOn) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const baseCount = window.innerWidth < 768 ? 42 : 70;
    flakesRef.current = Array.from({ length: baseCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.5 + Math.random() * 3.2,
      vy: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.4,
      alpha: 0.45 + Math.random() * 0.5,
      swayOffset: Math.random() * Math.PI * 2,
    }));

    const dropSnowFromHeading = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const now = Date.now();
      const clearedAt = clearedAtRef.current.get(el) || 0;
      const elapsed = now - clearedAt;
      // Only drop snow if there is accumulated snow (wait at least 2.5s after clearing)
      if (clearedAt > 0 && elapsed < 2500) return;

      clearedAtRef.current.set(el, now);

      const width = Math.min(rect.width, 380);
      const count = Math.min(34, Math.max(16, Math.round(width / 10)));
      for (let i = 0; i < count; i++) {
        const px = rect.left + Math.random() * width;
        const py = rect.top + (Math.random() - 0.3) * 6;
        flakesRef.current.push({
          x: px,
          y: py,
          r: 2.2 + Math.random() * 3.2,
          vy: 1.5 + Math.random() * 2.4,
          vx: (Math.random() - 0.5) * 1.4,
          alpha: 0.95,
          swayOffset: Math.random() * Math.PI * 2,
          isCascade: true,
          life: 120,
        });
      }
      if (flakesRef.current.length > 260) {
        flakesRef.current.splice(baseCount, flakesRef.current.length - 260);
      }
    };

    const handleHeadingTap = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const logoEl = target?.closest("#sone-gems-brand-logo") as HTMLElement | null;
      if (logoEl) {
        dropSnowFromHeading(logoEl);
      }
    };

    document.addEventListener("pointerdown", handleHeadingTap, { passive: true });

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nextFlakes: Snowflake[] = [];
      for (const f of flakesRef.current) {
        f.x += f.vx + Math.sin(tick + f.swayOffset) * 0.45;
        f.y += f.vy;

        if (f.isCascade) {
          f.vy += 0.05; // gravity as snow slides off text
          f.vx *= 0.98;
          f.life = (f.life ?? 120) - 1;
          f.alpha = Math.max(0, (f.life / 120) * 0.95);
          if (f.life <= 0 || f.y > canvas.height + 20) continue;
        } else {
          if (f.y > canvas.height + 10) {
            f.y = -10;
            f.x = Math.random() * canvas.width;
          }
          if (f.x > canvas.width + 10) f.x = -10;
          if (f.x < -10) f.x = canvas.width + 10;
        }

        ctx.beginPath();
        const crystal = f.r > 4;
        if (crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.swayOffset + f.y / 120);
          for (let arm = 0; arm < 6; arm++) {
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -8);
            ctx.moveTo(-2.5, -6.5);
            ctx.lineTo(0, -4);
            ctx.lineTo(2.5, -6.5);
            ctx.rotate(Math.PI / 3);
          }
          ctx.restore();
        } else {
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.shadowColor = "rgba(186, 230, 253, 0.85)";
        ctx.shadowBlur = 4;
        if (crystal) { ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); } else ctx.fill();

        nextFlakes.push(f);
      }
      flakesRef.current = nextFlakes;

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointerdown", handleHeadingTap);
    };
  }, [isChristmasOn]);

  // Track highlighted headings (h1, h2) for accumulated snow caps & refill progress
  useEffect(() => {
    if (!isChristmasOn) {
      setHeadingCaps([]);
      return;
    }

    const computeCaps = () => {
      const logoEl = document.getElementById("sone-gems-brand-logo") as HTMLElement | null;
      if (!logoEl) {
        setHeadingCaps([]);
        return;
      }

      const rect = logoEl.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 10 || rect.bottom < 0 || rect.top > window.innerHeight) {
        setHeadingCaps([]);
        return;
      }

      const now = Date.now();
      const clearedAt = clearedAtRef.current.get(logoEl) || 0;
      let fill = 1;
      if (clearedAt > 0) {
        const elapsed = now - clearedAt;
        if (elapsed < 2200) {
          fill = 0;
        } else if (elapsed < 8500) {
          fill = (elapsed - 2200) / 6300;
        } else {
          fill = 1;
        }
      }

      setHeadingCaps([
        {
          id: "sone-gems-logo-cap",
          left: rect.left,
          top: rect.top - 7,
          width: rect.width,
          fill,
          el: logoEl,
        },
      ]);
    };

    computeCaps();
    const interval = window.setInterval(computeCaps, 250);
    window.addEventListener("scroll", computeCaps, { passive: true });
    window.addEventListener("resize", computeCaps, { passive: true });

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("scroll", computeCaps);
      window.removeEventListener("resize", computeCaps);
    };
  }, [isChristmasOn]);

  // Periodic Santa Sleigh passes: Navbar pass + roaming across the screen
  useEffect(() => {
    if (!isChristmasOn) {
      setSleighPass(null);
      return;
    }

    const heights = ["52px", "22vh", "48vh", "72vh", "52px"];
    let step = 0;
    let clearTimer: number | undefined;

    const triggerPass = () => {
      const topCss = heights[step % heights.length];
      const direction: "ltr" | "rtl" = step % 2 === 0 ? "ltr" : "rtl";
      const durationMs = window.innerWidth < 768 ? 7500 : 10500;
      const id = Date.now();
      step += 1;

      setSleighPass({ id, topCss, direction, durationMs });
      clearTimer = window.setTimeout(() => {
        setSleighPass(null);
      }, durationMs + 300);
    };

    const initialTimer = window.setTimeout(triggerPass, 2500);
    const interval = window.setInterval(triggerPass, 18000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [isChristmasOn]);

  if (!isChristmasOn) return null;

  return (
    <>
      {/* Accumulated Snow Cap sitting on top of the Sone Gems logo */}
      <div className="fixed inset-0 z-[55] pointer-events-none overflow-hidden" aria-hidden="true">
        {headingCaps.map((cap) => (
          <div
            key={cap.id}
            style={{
              left: `${cap.left}px`,
              top: `${cap.top}px`,
              width: `${cap.width}px`,
              height: "13px",
              opacity: cap.fill > 0.02 ? 0.92 * Math.min(1, cap.fill * 1.3) : 0,
              transform: `scaleY(${0.2 + cap.fill * 0.8})`,
              transformOrigin: "bottom center",
              transition: "opacity 220ms ease, transform 240ms ease",
            }}
            className="absolute"
          >
            <svg
              viewBox="0 0 240 16"
              preserveAspectRatio="none"
              className="w-full h-full drop-shadow-[0_2px_4px_rgba(148,163,184,0.45)]"
            >
              <path
                d="M2,13 C12,3 28,2 42,9 C55,2 76,2 92,8 C108,1 132,1 148,8 C164,2 186,2 202,9 C215,3 228,4 238,13 Q120,16 2,13 Z"
                fill="#ffffff"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Snowfall Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[60] pointer-events-none"
        aria-hidden="true"
      />

      {/* Santa Sleigh */}
      {sleighPass && (
        <div
          key={sleighPass.id}
          aria-hidden="true"
          style={{
            top: sleighPass.topCss,
            animation: `${
              sleighPass.direction === "ltr" ? "santaFlyLtr" : "santaFlyRtl"
            } ${sleighPass.durationMs}ms linear forwards`,
          }}
          className="fixed z-[65] pointer-events-none select-none"
        >
          <div className="animate-bounce" style={{ animationDuration: "2.2s" }}>
            <SantaSleighSvg direction={sleighPass.direction} />
          </div>
        </div>
      )}
    </>
  );
}
