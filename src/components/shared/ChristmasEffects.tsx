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
  isBurst?: boolean;
  life?: number;
}

interface SleighPass {
  id: number;
  topCss: string;
  direction: "ltr" | "rtl";
  durationMs: number;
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
        width="170"
        height="48"
        viewBox="0 0 220 62"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-36 sm:w-44 h-auto"
      >
        {/* Golden trail */}
        <path
          d="M5 45 Q 35 50 75 44"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity="0.75"
        />

        {/* Sleigh */}
        <path
          d="M25 48 C18 48 16 40 22 38 L24 42 C24 44 26 45 30 45 L72 45 C77 45 80 42 82 38 L85 40 C82 46 77 48 70 48 Z"
          fill="#f59e0b"
        />
        <path
          d="M28 43 L24 26 L44 26 C48 26 52 32 58 32 L76 32 L72 43 Z"
          fill="#b91c1c"
          stroke="#fbbf24"
          strokeWidth="1.5"
        />
        {/* Santa */}
        <circle cx="42" cy="21" r="6" fill="#fecaca" />
        <path d="M36 18 C38 11 46 11 48 18 Z" fill="#dc2626" />
        <circle cx="48" cy="14" r="2.2" fill="#ffffff" />
        <path d="M37 22 Q42 29 47 22 Z" fill="#ffffff" />
        <rect x="35" y="24" width="14" height="8" rx="3" fill="#dc2626" />

        {/* Reins */}
        <line x1="74" y1="33" x2="112" y2="28" stroke="#fcd34d" strokeWidth="1.3" />
        <line x1="112" y1="28" x2="155" y2="27" stroke="#fcd34d" strokeWidth="1.3" />

        {/* Reindeer 1 */}
        <g transform="translate(96, 16)">
          <ellipse cx="18" cy="18" rx="11" ry="6" fill="#92400e" />
          <path d="M24 15 L29 7 L34 9 L28 18 Z" fill="#92400e" />
          <circle cx="34" cy="9" r="1.8" fill="#ef4444" />
          <path d="M28 7 L26 2 M28 7 L31 2" stroke="#fcd34d" strokeWidth="1.3" />
          <path d="M11 22 L7 31 M16 22 L15 31 M22 22 L25 31 M26 22 L30 31" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Reindeer 2 (Lead) */}
        <g transform="translate(142, 12)">
          <ellipse cx="18" cy="18" rx="11.5" ry="6" fill="#78350f" />
          <path d="M24 15 L30 7 L35 9 L28 18 Z" fill="#78350f" />
          {/* Rudolph glowing nose */}
          <circle cx="35.5" cy="9" r="2.2" fill="#ef4444" />
          <path d="M29 7 L27 1 M29 7 L32 1" stroke="#fde68a" strokeWidth="1.4" />
          <path d="M11 22 L6 31 M16 22 L14 31 M22 22 L26 31 M26 22 L31 31" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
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

  // Default to true during Christmas season if backend hasn't responded yet
  const isChristmasOn = data ? data.christmasMode : true;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const [sleighPass, setSleighPass] = useState<SleighPass | null>(null);

  // Toggle body.christmas-mode class for frosted text / snow-cap accents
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

  // Snowfall canvas + click/touch snow burst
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

    const spawnBurst = (clientX: number, clientY: number) => {
      const burstCount = 16;
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.4;
        const speed = 1.2 + Math.random() * 2.5;
        flakesRef.current.push({
          x: clientX,
          y: clientY,
          r: 2 + Math.random() * 3.2,
          vy: Math.sin(angle) * speed + 1.2,
          vx: Math.cos(angle) * speed,
          alpha: 0.95,
          swayOffset: Math.random() * Math.PI * 2,
          isBurst: true,
          life: 110,
        });
      }
      // Cap total flakes to keep FPS smooth
      if (flakesRef.current.length > 220) {
        flakesRef.current.splice(baseCount, flakesRef.current.length - 220);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      spawnBurst(e.clientX, e.clientY);
    };
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nextFlakes: Snowflake[] = [];
      for (const f of flakesRef.current) {
        f.x += f.vx + Math.sin(tick + f.swayOffset) * 0.45;
        f.y += f.vy;

        if (f.isBurst) {
          f.vy += 0.03; // gentle gravity
          f.vx *= 0.985;
          f.life = (f.life ?? 100) - 1;
          f.alpha = Math.max(0, (f.life / 110) * 0.95);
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
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.shadowColor = "rgba(186, 230, 253, 0.85)";
        ctx.shadowBlur = 4;
        ctx.fill();

        nextFlakes.push(f);
      }
      flakesRef.current = nextFlakes;

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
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

    // Initial pass 2.5s after mount, then every 18s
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
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[60] pointer-events-none"
        aria-hidden="true"
      />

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
