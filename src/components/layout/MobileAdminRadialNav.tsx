import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";

export interface RadialNavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface MobileAdminRadialNavProps {
  items: RadialNavItem[];
  currentPath: string;
  onLogout: () => void;
}

function normalizeAngle(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  return a;
}

export function MobileAdminRadialNav({
  items,
  currentPath,
  onLogout,
}: MobileAdminRadialNavProps) {
  const [, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startAngle: number;
    startRotation: number;
    moved: boolean;
    startX: number;
    startY: number;
  }>({
    active: false,
    startAngle: 0,
    startRotation: 0,
    moved: false,
    startX: 0,
    startY: 0,
  });

  // All wheel entries: nav items + Logout
  const wheelEntries: Array<
    | (RadialNavItem & { isLogout?: false })
    | { label: string; path: string; icon: typeof LogOut; badge?: number; isLogout: true }
  > = [
    ...items.map((i) => ({ ...i, isLogout: false as const })),
    { label: "Logout", path: "__logout__", icon: LogOut, isLogout: true as const },
  ];

  const count = wheelEntries.length;
  const angleStep = 360 / Math.max(count, 1);

  // When opening, center the currently active route near the top of the arc
  useEffect(() => {
    if (!isOpen) return;
    const activeIdx = wheelEntries.findIndex(
      (item) =>
        !item.isLogout &&
        (currentPath === item.path || currentPath.startsWith(item.path + "/"))
    );
    if (activeIdx >= 0) {
      setRotation(-activeIdx * angleStep);
    } else {
      setRotation(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const getPointerAngle = (clientX: number, clientY: number): number => {
    if (!wheelRef.current) return 0;
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Angle in degrees where 0 is straight up
    return (Math.atan2(clientX - cx, cy - clientY) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore clicks on the center button itself
    if ((e.target as HTMLElement).closest("[data-radial-center='true']")) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startAngle: getPointerAngle(e.clientX, e.clientY),
      startRotation: rotation,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dist = Math.hypot(
      e.clientX - dragStateRef.current.startX,
      e.clientY - dragStateRef.current.startY
    );
    if (dist > 6) {
      dragStateRef.current.moved = true;
    }
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = currentAngle - dragStateRef.current.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    setRotation(dragStateRef.current.startRotation + delta);
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  const handleWheelScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    const dir = e.deltaY > 0 || e.deltaX > 0 ? -1 : 1;
    setRotation((r) => r + dir * (angleStep * 0.65));
  };

  const handleSelectItem = (entry: (typeof wheelEntries)[number]) => {
    if (dragStateRef.current.moved) return;
    setIsOpen(false);
    if (entry.isLogout) {
      onLogout();
    } else {
      setLocation(entry.path);
    }
  };

  const rotateByStep = (direction: -1 | 1) => {
    setRotation((r) => r + direction * angleStep);
  };

  // Wheel dimensions
  const wheelSize = 360;
  const itemRadius = 128;

  return (
    <div className="md:hidden">
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Radial Rotating Wheel */}
      {isOpen && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center">
          {/* Quick rotate hint & step controls */}
          <div className="mb-2 flex items-center gap-3 pointer-events-auto bg-slate-900/90 border border-slate-800 rounded-full px-3 py-1 shadow-lg">
            <button
              type="button"
              onClick={() => rotateByStep(1)}
              className="p-1 text-slate-300 hover:text-amber-400 active:scale-90 transition"
              aria-label="Rotate wheel right"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[11px] text-slate-400 select-none">
              Drag wheel left or right
            </span>
            <button
              type="button"
              onClick={() => rotateByStep(-1)}
              className="p-1 text-slate-300 hover:text-amber-400 active:scale-90 transition"
              aria-label="Rotate wheel left"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Circular Disc */}
          <div
            ref={wheelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheelScroll}
            style={{
              width: `${wheelSize}px`,
              height: `${wheelSize}px`,
              marginBottom: `-${wheelSize / 2 - 42}px`,
              touchAction: "none",
            }}
            className="pointer-events-auto relative rounded-full bg-neutral-950/95 border border-slate-700/80 shadow-[0_-8px_40px_rgba(0,0,0,0.75)] select-none overflow-hidden"
          >
            {/* Subtle outer & inner rings */}
            <div className="absolute inset-4 rounded-full border border-slate-800/70 pointer-events-none" />
            <div className="absolute inset-[118px] rounded-full bg-neutral-900/90 border border-slate-800 pointer-events-none" />

            {/* Radial Items */}
            {wheelEntries.map((entry, idx) => {
              const rawAngle = idx * angleStep + rotation;
              const norm = normalizeAngle(rawAngle);
              const rad = (norm * Math.PI) / 180;
              const x = Math.sin(rad) * itemRadius;
              const y = -Math.cos(rad) * itemRadius;

              // Only show items along the upper arc (-100 deg to +100 deg)
              const isVisible = Math.abs(norm) <= 102;
              const isCenterTop = Math.abs(norm) <= 22;
              const isActive =
                !entry.isLogout &&
                (currentPath === entry.path || currentPath.startsWith(entry.path + "/"));

              const Icon = entry.icon;

              return (
                <button
                  key={entry.path}
                  type="button"
                  onClick={() => handleSelectItem(entry)}
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: "translate(-50%, -50%)",
                    transition: isDragging
                      ? "opacity 120ms ease"
                      : "left 240ms ease-out, top 240ms ease-out, opacity 180ms ease",
                    opacity: isVisible ? (Math.abs(norm) > 85 ? 0.55 : 1) : 0,
                    pointerEvents: isVisible ? "auto" : "none",
                  }}
                  className={`absolute flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[74px] ${
                    isActive
                      ? "text-amber-400"
                      : entry.isLogout
                      ? "text-red-400 hover:text-red-300"
                      : isCenterTop
                      ? "text-white"
                      : "text-slate-200 hover:text-amber-300"
                  }`}
                >
                  <div
                    className={`relative flex items-center justify-center w-8 h-8 rounded-full border transition-colors ${
                      isActive
                        ? "bg-amber-500/20 border-amber-500 text-amber-400"
                        : entry.isLogout
                        ? "bg-red-950/60 border-red-800/60 text-red-400"
                        : isCenterTop
                        ? "bg-slate-800 border-slate-600 text-white"
                        : "bg-slate-900/90 border-slate-700/80 text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {entry.badge && entry.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                        {entry.badge}
                      </span>
                    ) : null}
                  </div>
                  <span
                    className={`text-[11px] font-semibold tracking-tight leading-tight whitespace-nowrap ${
                      isActive ? "text-amber-400" : ""
                    }`}
                  >
                    {entry.label}
                  </span>
                </button>
              );
            })}

            {/* Center Pivot Hub Button */}
            <button
              type="button"
              data-radial-center="true"
              onClick={() => setIsOpen(false)}
              aria-label="Close admin menu"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
              className="absolute w-16 h-16 rounded-full bg-neutral-900 border-2 border-amber-500/70 shadow-xl flex flex-col items-center justify-center text-amber-400 hover:bg-neutral-800 active:scale-95 transition"
            >
              <LayoutGrid className="h-6 w-6" />
              <X className="h-3 w-3 mt-0.5 opacity-75" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Center Floating Menu Trigger (when closed) */}
      {!isOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open admin navigation menu"
            className="w-14 h-14 rounded-full bg-neutral-950 border-2 border-amber-500/70 text-amber-400 shadow-[0_6px_25px_rgba(0,0,0,0.65)] flex items-center justify-center hover:bg-neutral-900 active:scale-95 transition"
          >
            <LayoutGrid className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
