"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Download,
  FileText,
  Laptop,
  MapPin,
  Sparkles,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import {
  ARENA_LANES,
  ARENA_SHRINES,
  GAME_ASSETS,
  type ArenaShrine,
} from "@/data/arena";
import { PROFILE } from "@/data/profile";
import { arenaSfx } from "@/lib/soundFx";
import ArenaHud from "./ArenaHud";
import ShrineModal from "./ShrineModal";
import QuickResumeModal from "./QuickResumeModal";
import RiverFlowOverlay from "./RiverFlowOverlay";
import WindAndTreesOverlay from "./WindAndTreesOverlay";

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });
const ArenaStructures3D = dynamic(() => import("./ArenaStructures3D"), { ssr: false });

interface MovePing {
  id: number;
  x: number;
  y: number;
  variant: "move" | "blink";
}

interface XpPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface TrailDot {
  id: number;
  x: number;
  y: number;
  side: -1 | 1;
}

// True constant pixel walk speed in all directions (horizontal, vertical, diagonal)
const HERO_WALK_PX_PER_SEC = 230;

export default function DotaArena() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const portraitSrc = PROFILE.avatarUrl || GAME_ASSETS.heroPortraitUrl;

  // Start hero slightly clear of Radiant Base Fountain on the cobblestone path
  const [heroPos, setHeroPos] = useState({ x: 24.5, y: 78.5 });
  const heroPosRef = useRef({ x: 24.5, y: 78.5 });
  const stepSideRef = useRef<-1 | 1>(1);
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const [moveTarget, setMoveTarget] = useState<{ x: number; y: number } | null>(null);
  const rightMouseHeldRef = useRef(false);
  const lastDragPingRef = useRef(0);
  const pendingShrineRef = useRef<ArenaShrine | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const keysPressedRef = useRef<Set<string>>(new Set());

  const [heroYaw, setHeroYaw] = useState<number>(0.55); // Slight 3/4 heroic front-right angle
  const [isMoving, setIsMoving] = useState(false);
  const [blinkPhase, setBlinkPhase] = useState<"idle" | "out" | "in">("idle");
  const [activeShrine, setActiveShrine] = useState<ArenaShrine | null>(null);
  const [hoveredShrineId, setHoveredShrineId] = useState<string | null>(null);
  const [targetShrineId, setTargetShrineId] = useState<string | null>(null);
  const [visitedIds, setVisitedIds] = useState<Set<string>>(() => new Set(["fountain"]));
  const [pings, setPings] = useState<MovePing[]>([]);
  const [xpPopups, setXpPopups] = useState<XpPopup[]>([]);
  const [trail, setTrail] = useState<TrailDot[]>([]);
  const [quickResumeOpen, setQuickResumeOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [victoryDismissed, setVictoryDismissed] = useState(false);
  const victorySoundPlayedRef = useRef(false);
  const [wibTime, setWibTime] = useState("--:--");
  const [skillIcons, setSkillIcons] = useState<Record<string, string>>({});

  // Capture 1:1 portraits of the real 3D monuments once on client mount for the Q-F skill bar
  useEffect(() => {
    let active = true;
    import("@/lib/monuments3D").then(({ captureMonumentSkillIcons }) => {
      if (!active) return;
      const captured = captureMonumentSkillIcons();
      if (Object.keys(captured).length > 0) {
        setSkillIcons(captured);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const nextIdRef = useRef(1);
  const lastTrailTimeRef = useRef(0);

  const allExplored = visitedIds.size === ARENA_SHRINES.length;

  // Live WIB Match Timer
  useEffect(() => {
    const tick = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: PROFILE.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setWibTime(formatted);
      } catch {
        setWibTime("WIB");
      }
    };
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Cleanup pending Blink timers on unmount
  useEffect(() => {
    return () => {
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  // Play triumphant Radiant Victory chord once when all 6 boxes are explored
  useEffect(() => {
    if (allExplored && !victorySoundPlayedRef.current) {
      victorySoundPlayedRef.current = true;
      window.setTimeout(() => {
        arenaSfx.playVictory();
      }, 280);
    }
  }, [allExplored]);

  const spawnPing = useCallback(
    (x: number, y: number, variant: "move" | "blink" = "move") => {
      const id = nextIdRef.current++;
      setPings((prev) => [...prev.slice(-6), { id, x, y, variant }]);
      window.setTimeout(() => {
        setPings((prev) => prev.filter((p) => p.id !== id));
      }, 550);
    },
    []
  );

  const spawnXp = useCallback((shrine: ArenaShrine) => {
    const id = nextIdRef.current++;
    setXpPopups((prev) => [
      ...prev.slice(-3),
      {
        id,
        x: shrine.x,
        y: Math.max(12, shrine.y - 8),
        text: shrine.xpReward,
        color: shrine.accent,
      },
    ]);
    window.setTimeout(() => {
      setXpPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1150);
  }, []);

  const openShrineDossier = useCallback(
    (shrine: ArenaShrine) => {
      setActiveShrine(shrine);
      setTargetShrineId(null);
      arenaSfx.playOpenShrine();
      setVisitedIds((prev) => {
        if (!prev.has(shrine.id)) {
          spawnXp(shrine);
          const next = new Set(prev);
          next.add(shrine.id);
          return next;
        }
        return prev;
      });
    },
    [spawnXp]
  );

  // Command hero to walk (short) or authentic Blink Dagger teleport (distant)
  const commandWalkToShrine = useCallback(
    (shrine: ArenaShrine) => {
      setShowHint(false);
      setActiveShrine(null);

      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);

      if (typeof window !== "undefined" && window.innerWidth < 768) {
        openShrineDossier(shrine);
        return;
      }

      const cur = heroPosRef.current;
      const approachX = shrine.x > 72 ? shrine.x - 7.4 : shrine.x + 7.4;
      const approachY = Math.min(82, Math.max(18, shrine.y + 1.5));
      const w = arenaRef.current?.clientWidth || 1440;
      const h = arenaRef.current?.clientHeight || 700;
      const dxPx = ((approachX - cur.x) / 100) * w;
      const dyPx = ((approachY - cur.y) / 100) * h;
      const distPx = Math.hypot(dxPx, dyPx);

      if (distPx <= 32) {
        targetRef.current = null;
        setMoveTarget(null);
        pendingShrineRef.current = null;
        setIsMoving(false);
        setHeroYaw(Math.atan2(((shrine.x - cur.x) / 100) * w, ((shrine.y - cur.y) / 100) * h));
        spawnPing(shrine.x, shrine.y, "move");
        openShrineDossier(shrine);
        return;
      }

      setHeroYaw(Math.atan2(dxPx, dyPx));

      // Always walk/run the 3D hero smoothly across the map to every box (zero blink/snap)
      arenaSfx.playMoveClick();
      spawnPing(shrine.x, shrine.y, "move");
      targetRef.current = { x: approachX, y: approachY };
      setMoveTarget({ x: shrine.x, y: shrine.y });
      pendingShrineRef.current = shrine;
      setTargetShrineId(shrine.id);
      setIsMoving(true);
    },
    [openShrineDossier, spawnPing]
  );

  // Command hero to walk smoothly to free grass point
  const commandMoveToPoint = useCallback(
    (x: number, y: number, options?: { silent?: boolean; skipPing?: boolean }) => {
      setShowHint(false);
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      setBlinkPhase("idle");

      const clampedX = Math.max(7, Math.min(93, x));
      const clampedY = Math.max(14, Math.min(85, y));
      const cur = heroPosRef.current;
      const w = arenaRef.current?.clientWidth || 1440;
      const h = arenaRef.current?.clientHeight || 700;
      targetRef.current = { x: clampedX, y: clampedY };
      setMoveTarget({ x: clampedX, y: clampedY });
      pendingShrineRef.current = null;
      setTargetShrineId(null);
      setHeroYaw(Math.atan2(((clampedX - cur.x) / 100) * w, ((clampedY - cur.y) / 100) * h));
      setIsMoving(true);
      if (!options?.skipPing) {
        spawnPing(clampedX, clampedY, "move");
      }
      if (!options?.silent) {
        arenaSfx.playMoveClick();
      }
    },
    [spawnPing]
  );

  const getArenaCoords = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!arenaRef.current) return null;
    const rect = arenaRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  };

  const handleGroundPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const coords = getArenaCoords(e);
    if (!coords) return;
    commandMoveToPoint(coords.x, coords.y);
  };

  // Authentic Dota 2 instant right-click press + hold-to-steer ("Auto-Repeat Right Mouse")
  const handleGroundMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 2) return;
    e.preventDefault();
    rightMouseHeldRef.current = true;
    lastDragPingRef.current = performance.now();
    const coords = getArenaCoords(e);
    if (coords) {
      commandMoveToPoint(coords.x, coords.y);
    }
  };

  const handleGroundMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rightMouseHeldRef.current) return;
    if ((e.buttons & 2) === 0) {
      rightMouseHeldRef.current = false;
      return;
    }
    const coords = getArenaCoords(e);
    if (!coords) return;
    const now = performance.now();
    const shouldPing = now - lastDragPingRef.current > 280;
    if (shouldPing) {
      lastDragPingRef.current = now;
    }
    commandMoveToPoint(coords.x, coords.y, {
      silent: true,
      skipPing: !shouldPing,
    });
  };

  useEffect(() => {
    const releaseRightMouse = () => {
      rightMouseHeldRef.current = false;
    };
    window.addEventListener("mouseup", releaseRightMouse);
    window.addEventListener("blur", releaseRightMouse);
    return () => {
      window.removeEventListener("mouseup", releaseRightMouse);
      window.removeEventListener("blur", releaseRightMouse);
    };
  }, []);

  const handleNavigateNext = useCallback(
    (currentId: string) => {
      const idx = ARENA_SHRINES.findIndex((s) => s.id === currentId);
      const next = ARENA_SHRINES[(idx + 1) % ARENA_SHRINES.length];
      commandWalkToShrine(next);
    },
    [commandWalkToShrine]
  );

  // Keyboard controls: Q/W/E/R/D/F hotkeys, Arrow keys, ESC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === "escape") {
        setActiveShrine(null);
        setQuickResumeOpen(false);
        return;
      }

      if (quickResumeOpen) return;

      const matchedShrine = ARENA_SHRINES.find(
        (s) => s.hotkey.toLowerCase() === key
      );
      if (matchedShrine) {
        e.preventDefault();
        commandWalkToShrine(matchedShrine);
        return;
      }

      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
        keysPressedRef.current.add(key);
        targetRef.current = null;
        setMoveTarget(null);
        pendingShrineRef.current = null;
        setTargetShrineId(null);
        setShowHint(false);
      }

      if (key === "enter" || key === " ") {
        if (activeShrine) return;
        const cur = heroPosRef.current;
        let nearest: ArenaShrine | null = null;
        let minDist = Infinity;
        for (const s of ARENA_SHRINES) {
          const d = Math.hypot(s.x - cur.x, s.y - cur.y);
          if (d < minDist) {
            minDist = d;
            nearest = s;
          }
        }
        if (nearest && minDist < 16) {
          e.preventDefault();
          openShrineDossier(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [activeShrine, commandWalkToShrine, openShrineDossier, quickResumeOpen]);

  // 60fps Smooth Walking Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let movingNow = false;
      const cur = heroPosRef.current;
      let nextX = cur.x;
      let nextY = cur.y;

      const keys = keysPressedRef.current;
      let kx = 0;
      let ky = 0;
      if (keys.has("arrowleft")) kx -= 1;
      if (keys.has("arrowright")) kx += 1;
      if (keys.has("arrowup")) ky -= 1;
      if (keys.has("arrowdown")) ky += 1;

      const w = arenaRef.current?.clientWidth || 1440;
      const h = arenaRef.current?.clientHeight || 700;
      const stepPx = HERO_WALK_PX_PER_SEC * dt;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        const moveXPercent = (((kx / len) * stepPx) / w) * 100;
        const moveYPercent = (((ky / len) * stepPx) / h) * 100;
        nextX = Math.max(7, Math.min(93, cur.x + moveXPercent));
        nextY = Math.max(14, Math.min(85, cur.y + moveYPercent));
        movingNow = true;
        setHeroYaw(Math.atan2(kx, ky));
      } else if (targetRef.current) {
        const dxPx = ((targetRef.current.x - cur.x) / 100) * w;
        const dyPx = ((targetRef.current.y - cur.y) / 100) * h;
        const distPx = Math.hypot(dxPx, dyPx);

        if (distPx <= stepPx + 0.5) {
          nextX = targetRef.current.x;
          nextY = targetRef.current.y;
          targetRef.current = null;
          setMoveTarget(null);
          movingNow = false;

          if (pendingShrineRef.current) {
            const arrived = pendingShrineRef.current;
            pendingShrineRef.current = null;
            setHeroYaw(
              Math.atan2(
                ((arrived.x - nextX) / 100) * w,
                ((arrived.y - nextY) / 100) * h
              )
            );
            openShrineDossier(arrived);
          }
        } else {
          const ux = dxPx / distPx;
          const uy = dyPx / distPx;
          nextX = cur.x + ((ux * stepPx) / w) * 100;
          nextY = cur.y + ((uy * stepPx) / h) * 100;
          movingNow = true;
        }
      }

      if (nextX !== cur.x || nextY !== cur.y) {
        heroPosRef.current = { x: nextX, y: nextY };
        setHeroPos({ x: nextX, y: nextY });

        // Alternating left/right subtle boot dust puff synced to each foot plant (~240ms)
        if (now - lastTrailTimeRef.current > 240) {
          lastTrailTimeRef.current = now;
          const dotId = nextIdRef.current++;
          stepSideRef.current = stepSideRef.current === 1 ? -1 : 1;
          const side = stepSideRef.current;
          setTrail((prev) => [
            ...prev.slice(-6),
            { id: dotId, x: cur.x + side * 0.45, y: cur.y + 1.8, side },
          ]);
          window.setTimeout(() => {
            setTrail((prev) => prev.filter((d) => d.id !== dotId));
          }, 560);
        }
      }

      setIsMoving((prev) => (prev !== movingNow ? movingNow : prev));
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [openShrineDossier]);

  return (
    <div className="cursor-dota relative min-h-screen w-screen overflow-x-hidden bg-[#080A0E] text-ink select-none md:h-screen md:overflow-hidden">
      {/* TOP DOTA 2 MATCH HEADER BAR */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-[#C8AA6E]/30 bg-[#0B0E14]/95 px-3 py-2 backdrop-blur-md md:fixed md:inset-x-0 md:border-b-0 md:bg-transparent md:px-5 md:py-2.5 md:backdrop-blur-none">
        {/* Left Identity + 2-Second Recruiter Value Prop */}
        <div className="dota-hud-panel flex min-w-0 items-center px-3.5 py-1.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display truncate text-xs font-bold tracking-[0.06em] text-[#F7F1E1] sm:text-sm">
                {PROFILE.name}
              </p>
              <span className="hidden border border-signal/40 bg-signal/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-signal sm:inline-block">
                OPEN TO WORK
              </span>
            </div>
            <p className="truncate font-mono text-[9px] uppercase tracking-[0.08em] text-[#C8AA6E] sm:text-[10px]">
              Senior L1 IT Support &amp; Onsite Lead
              <span className="hidden xl:inline text-muted">
                {" "}· PT Lippo Karawaci Tbk
              </span>
            </p>
          </div>
        </div>

        {/* Center Dota 2 Match Scoreboard + Live WIB Clock */}
        <div className="dota-hud-panel hidden items-center gap-3 px-4 py-2 lg:flex">
          <div className="flex items-center gap-1.5">
            {ARENA_SHRINES.slice(0, 3).map((s) => (
              <button
                key={s.id}
                type="button"
                title={`Walk to ${s.shortLabel}`}
                onClick={() => commandWalkToShrine(s)}
                className="h-2.5 w-2.5 rotate-45 border transition-all duration-300"
                style={{
                  borderColor: visitedIds.has(s.id) ? s.accent : "rgba(200,170,110,0.35)",
                  backgroundColor: visitedIds.has(s.id) ? s.accent : "transparent",
                  boxShadow: visitedIds.has(s.id) ? `0 0 8px ${s.accent}` : "none",
                }}
              />
            ))}
          </div>

          <div className="border-x border-[#C8AA6E]/30 px-3 text-center">
            <p className="font-mono text-xs font-bold tabular-nums leading-none text-[#F4F1EA]">
              {wibTime} <span className="text-[9px] text-[#C8AA6E]">WIB</span>
            </p>
            <p
              className={`mt-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] ${
                allExplored ? "text-[#F5D68E]" : "text-signal"
              }`}
            >
              {allExplored
                ? "6/6 · CV UNLOCKED"
                : `${visitedIds.size}/${ARENA_SHRINES.length} · UNLOCK CV`}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {ARENA_SHRINES.slice(3).map((s) => (
              <button
                key={s.id}
                type="button"
                title={`Walk to ${s.shortLabel}`}
                onClick={() => commandWalkToShrine(s)}
                className="h-2.5 w-2.5 rotate-45 border transition-all duration-300"
                style={{
                  borderColor: visitedIds.has(s.id) ? s.accent : "rgba(200,170,110,0.35)",
                  backgroundColor: visitedIds.has(s.id) ? s.accent : "transparent",
                  boxShadow: visitedIds.has(s.id) ? `0 0 8px ${s.accent}` : "none",
                }}
              />
            ))}
          </div>
        </div>

        {/* Right Recruiter Controls (Desktop only — CV PDF unlocks after finishing 6/6 shrines) */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {allExplored && (
            <a
              href="/Yoga_Fadli_Permana_CV.pdf"
              download="Yoga_Fadli_Permana_CV.pdf"
              className="dota-hud-panel inline-flex items-center gap-1.5 border-signal/70 bg-signal/15 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-signal shadow-[0_0_14px_rgba(16,229,160,0.3)] transition-colors hover:bg-signal hover:text-canvas"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CV PDF</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setQuickResumeOpen(true)}
            className="dota-hud-panel inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-signal hover:text-signal"
          >
            <FileText className="h-3.5 w-3.5 text-signal" />
            <span>Quick Resume</span>
          </button>

          <a
            href={PROFILE.contact.linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-[#FFE5A3]/60 bg-gradient-to-b from-[#D4AF37] to-[#9E7B23] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0B0D] transition-opacity hover:opacity-90"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* RADIANT VICTORY — 6/6 EXPLORED RECRUITER CTA BANNER */}
      <AnimatePresence>
        {allExplored && !victoryDismissed && !activeShrine && !quickResumeOpen && (
          <div className="pointer-events-none fixed inset-x-0 top-[70px] z-50 flex justify-center px-3">
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className="dota-hud-panel pointer-events-auto flex w-full max-w-[660px] flex-wrap items-center justify-between gap-3 border-[#FFE5A3]/70 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FFE5A3] bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] text-canvas shadow-[0_0_16px_rgba(212,175,55,0.6)]">
                  <Trophy className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#F5D68E]">
                    RADIANT VICTORY · CV PDF UNLOCKED!
                  </p>
                  <p className="text-xs text-ink/90">
                    All 6/6 stations explored — download Yoga&apos;s full CV or connect on LinkedIn.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/Yoga_Fadli_Permana_CV.pdf"
                  download="Yoga_Fadli_Permana_CV.pdf"
                  className="inline-flex items-center gap-1.5 bg-signal px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-canvas shadow-[0_0_16px_rgba(16,229,160,0.45)] hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CV</span>
                </a>
                <a
                  href={PROFILE.contact.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 border border-[#C8AA6E]/70 bg-canvas px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[#F5D68E] hover:border-[#FFE5A3] hover:text-ink"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setVictoryDismissed(true)}
                  aria-label="Dismiss victory banner"
                  className="p-1 text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE TACTICAL QUEST GRID (< 768px) */}
      <div className="relative min-h-screen px-4 pb-24 pt-4 md:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${GAME_ASSETS.mapUrl})` }}
        />

        <div className="relative z-10">
          <div className="dota-hud-panel p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="dota-gold-frame relative h-14 w-14 shrink-0 overflow-hidden bg-[#121922]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitSrc}
                    alt={PROFILE.name}
                    className="h-full w-full scale-110 object-cover object-[50%_18%]"
                  />
                  <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center bg-[#D4AF37] font-mono text-[9px] font-bold text-canvas">
                    5
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Onsite at PT Lippo Karawaci Tbk
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-[#C8AA6E]">
                    <MapPin className="h-3 w-3 text-signal" />
                    PT Visionet · Tangerang · 5+ Yrs
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-signal">
                {visitedIds.size}/{ARENA_SHRINES.length}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="relative h-4 overflow-hidden border border-black/70 bg-[#11241B]">
                <div className="dota-hp-segments h-full w-[95%] bg-gradient-to-r from-[#0F7A4D] to-signal" />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-white">
                  SLA-DRIVEN L1
                </span>
              </div>
              <div className="relative h-4 overflow-hidden border border-black/70 bg-[#101C2C]">
                <div className="h-full w-full bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8]" />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-white">
                  AD DOMAIN · CUCM
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Recruiter Notice: Desktop/Laptop 3D Game Prompt */}
          <div className="dota-hud-panel mt-3 flex items-center gap-3 border-signal/45 bg-gradient-to-r from-[#0E1E19]/95 via-[#10151E]/95 to-[#151A24]/95 px-3.5 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-signal/50 bg-signal/15 text-signal shadow-[0_0_12px_rgba(16,229,160,0.25)]">
              <Laptop className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xs font-bold tracking-[0.04em] text-[#F7F1E1]">
                Interactive 3D Map ·{" "}
                <span className="text-signal">Best on Desktop</span>
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#C8AA6E]/90">
                Open on a laptop or desktop for the full playable 3D experience — full profile &amp; stations are ready below.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C8AA6E]">
              Tap stations to inspect
            </p>
            <span
              className={`font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${
                allExplored ? "text-[#F5D68E]" : "text-signal"
              }`}
            >
              {allExplored
                ? "6/6 · CV Unlocked!"
                : `Explore 6/6 to unlock CV`}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {ARENA_SHRINES.map((shrine) => {
              const isVisited = visitedIds.has(shrine.id);
              return (
                <button
                  key={shrine.id}
                  type="button"
                  onClick={() => commandWalkToShrine(shrine)}
                  className="dota-hud-panel relative overflow-hidden p-3 text-left transition-transform active:scale-[0.98]"
                  style={{
                    borderColor: isVisited ? `${shrine.accent}99` : "rgba(200,170,110,0.3)",
                  }}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="border bg-canvas/90 px-1.5 py-0.5 font-mono text-[9px] font-bold"
                      style={{ borderColor: `${shrine.accent}77`, color: shrine.accent }}
                    >
                      {shrine.hotkey}
                    </span>
                    <span
                      className="font-mono text-[9px] font-bold"
                      style={{ color: shrine.accent }}
                    >
                      {shrine.statBadge}
                    </span>
                  </div>

                  <div className="dota-gold-frame my-2.5 h-20 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={skillIcons[shrine.id] || shrine.imageUrl}
                      alt={shrine.shortLabel}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <p className="text-sm font-semibold text-ink">{shrine.shortLabel}</p>
                  <p className="mt-0.5 line-clamp-1 font-mono text-[9px] uppercase text-muted">
                    {shrine.zone.split("·")[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`dota-hud-panel fixed inset-x-0 bottom-0 z-40 grid gap-2 p-2.5 ${
            allExplored ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {allExplored && (
            <a
              href="/Yoga_Fadli_Permana_CV.pdf"
              download="Yoga_Fadli_Permana_CV.pdf"
              className="flex items-center justify-center gap-1.5 border border-signal/60 bg-signal/15 py-2.5 font-mono text-[10px] font-bold uppercase text-signal"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CV PDF</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setQuickResumeOpen(true)}
            className="flex items-center justify-center gap-1.5 border border-[#C8AA6E]/40 bg-canvas py-2.5 font-mono text-[10px] font-semibold uppercase text-ink"
          >
            <FileText className="h-3.5 w-3.5 text-signal" />
            <span>Summary</span>
          </button>
          <a
            href={PROFILE.contact.linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 bg-gradient-to-b from-[#D4AF37] to-[#9E7B23] py-2.5 font-mono text-[10px] font-bold uppercase text-canvas"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* DESKTOP REAL GRASS / FOREST / RIVER DOTA 2 BATTLEFIELD (>= 768px) */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 hidden overflow-hidden md:block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={GAME_ASSETS.mapUrl}
          alt="Dota 2 Style Portfolio Battlefield Map"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover brightness-[0.86] contrast-[1.05]"
        />

        {/* Animated Flowing Water Current, Shimmer & Ripples Along the River Channel */}
        <RiverFlowOverlay />

        {/* Realistic Wind-Swaying Tree Canopies, Breeze Gusts & Drifting Leaves */}
        <WindAndTreesOverlay />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(6,10,14,0.04) 42%, rgba(5,8,12,0.58) 100%), linear-gradient(180deg, rgba(6,9,13,0.48) 0%, transparent 15%, transparent 76%, rgba(5,8,12,0.72) 100%)",
          }}
        />

        {/* Exact 1:1 Click & Coordinate Playable Field (Left-Click & Instant Right-Click Hold-to-Steer) */}
        <div
          ref={arenaRef}
          onClick={handleGroundPointer}
          onMouseDown={handleGroundMouseDown}
          onMouseMove={handleGroundMouseMove}
          onContextMenu={(e) => e.preventDefault()}
          className="cursor-dota absolute inset-x-0 bottom-[132px] top-[62px]"
        >
          {/* Single High-Performance 3D WebGL Layer Rendering All 6 Animated Dota Structures */}
          <ArenaStructures3D
            hoveredId={hoveredShrineId}
            targetId={targetShrineId}
            visitedIds={visitedIds}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {ARENA_LANES.map(([aId, bId]) => {
              const a = ARENA_SHRINES.find((s) => s.id === aId);
              const b = ARENA_SHRINES.find((s) => s.id === bId);
              if (!a || !b) return null;
              const lit = visitedIds.has(a.id) && visitedIds.has(b.id);
              if (!lit) return null;
              return (
                <line
                  key={`${aId}-${bId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="rgba(16,229,160,0.42)"
                  strokeWidth="0.32"
                  strokeDasharray="1.1 1.4"
                />
              );
            })}
          </svg>

          {/* Subtle Alternating Boot-Step Dust Puffs on the Grass */}
          {trail.map((dot) => (
            <span
              key={dot.id}
              aria-hidden="true"
              className="dota-step-dust pointer-events-none absolute z-10 h-3 w-4 rounded-full bg-[#B9CFB0]/40 blur-[1.5px]"
              style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
            />
          ))}

          {/* Authentic Dota 2 Isometric Ground Click Move-Order (4 Converging Chevrons + Vertical Arrow Drop) */}
          {pings.map((ping) => (
            <div
              key={ping.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-20"
              style={{ left: `${ping.x}%`, top: `${ping.y}%` }}
            >
              {/* Isometric Ground Plane with 4 Inward-Converging Neon-Emerald Chevrons */}
              <div
                className="relative h-14 w-14"
                style={{
                  transform: "translate(-50%, -50%) perspective(220px) rotateX(56deg)",
                }}
              >
                <div className="dota-move-ring absolute inset-1 rounded-full border-2 border-[#25FF8A] shadow-[0_0_12px_rgba(37,255,138,0.85)]" />
                {[0, 90, 180, 270].map((deg) => (
                  <div
                    key={deg}
                    className="absolute inset-0 flex items-start justify-center"
                    style={{ transform: `rotate(${deg}deg)` }}
                  >
                    <svg
                      viewBox="0 0 14 10"
                      className="dota-move-chevron h-3 w-3.5 drop-shadow-[0_0_6px_rgba(37,255,138,0.95)]"
                    >
                      <path
                        d="M 1.5 1.5 L 7 7.5 L 12.5 1.5"
                        fill="none"
                        stroke="#25FF8A"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                ))}
              </div>

              {/* Crisp Vertical Dota Move-Order Plunge Arrow */}
              <svg
                viewBox="0 0 16 18"
                className="dota-arrow-drop absolute left-0 -top-4 h-4 w-4 drop-shadow-[0_0_8px_rgba(37,255,138,0.95)]"
              >
                <path
                  d="M8 15 L2 6 H6 V1 H10 V6 H14 Z"
                  fill="#25FF8A"
                  stroke="#0A140F"
                  strokeWidth="1.1"
                />
              </svg>
            </div>
          ))}

          {/* 6 INTERACTIVE HITZONES & NAMEPLATES OVER THE LIVE 3D STRUCTURES */}
          {ARENA_SHRINES.map((shrine) => {
            const isVisited = visitedIds.has(shrine.id);

            return (
              <button
                key={shrine.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  commandWalkToShrine(shrine);
                }}
                onMouseDown={(e) => {
                  if (e.button === 2) {
                    e.preventDefault();
                    e.stopPropagation();
                    commandWalkToShrine(shrine);
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onMouseEnter={() => {
                  setHoveredShrineId(shrine.id);
                  arenaSfx.playHover();
                }}
                onMouseLeave={() => setHoveredShrineId(null)}
                style={{ left: `${shrine.x}%`, top: `${shrine.y}%` }}
                className="cursor-dota-target pointer-events-auto group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              >
                {/* Floating High-Contrast Dota Structure Nameplate Above 3D Spire */}
                <div className="mb-1 flex items-center justify-center gap-1 drop-shadow-[0_3px_6px_rgba(0,0,0,0.95)]">
                  <span
                    className="border bg-[#0A0D13]/95 px-1.5 py-0.5 font-mono text-[9px] font-bold"
                    style={{
                      borderColor: `${shrine.accent}88`,
                      color: shrine.accent,
                    }}
                  >
                    {shrine.hotkey}
                  </span>
                  <span className="border border-[#C8AA6E]/55 bg-[#0A0D13]/95 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#F4F1EA]">
                    {shrine.statBadge}
                  </span>
                  {isVisited && (
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-[#0A0D13] text-canvas shadow"
                      style={{ backgroundColor: shrine.accent }}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                {/* Transparent Hitbox Framing the Live 3D WebGL Structure Underneath */}
                <div
                  className={
                    shrine.isFeatured
                      ? "h-[92px] w-[96px]"
                      : "h-[78px] w-[84px]"
                  }
                />

                {/* Clean High-Contrast Plaque Under 3D Structure Base */}
                <div className="mt-0.5 text-center">
                  <span className="font-display inline-block whitespace-nowrap border border-[#C8AA6E]/55 bg-[#090C11]/92 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#F7F1E1] shadow-[0_4px_12px_rgba(0,0,0,0.95)] transition-colors group-hover:border-signal group-hover:text-signal">
                    {shrine.shortLabel}
                  </span>
                </div>
              </button>
            );
          })}

          {xpPopups.map((pop) => (
            <div
              key={pop.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-30 -translate-x-1/2 animate-bounce font-mono text-xs font-extrabold tracking-wider"
              style={{
                left: `${pop.x}%`,
                top: `${pop.y}%`,
                color: pop.color,
                textShadow: "0 2px 10px rgba(0,0,0,1)",
              }}
            >
              {pop.text}
            </div>
          ))}

          {/* PLAYABLE 3D DOTA 2 HERO UNIT — Pure 60fps rAF positioning (no CSS transition snapping!) */}
          <div
            aria-label="Playable Hero Yoga Fadli Permana"
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform"
            style={{
              left: `${heroPos.x}%`,
              top: `${heroPos.y}%`,
            }}
          >
            <div className="mb-1.5 flex items-center gap-1 drop-shadow-[0_3px_6px_rgba(0,0,0,0.95)]">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-[#FFE5A3] bg-gradient-to-b from-[#D4AF37] to-[#8A691B] font-mono text-[9px] font-bold text-canvas">
                5
              </span>
              <div>
                <div className="flex items-center gap-1 text-[8.5px] font-bold leading-none tracking-[0.12em] text-white">
                  {blinkPhase !== "idle" && <Zap className="h-2.5 w-2.5 text-sky-400" />}
                  <span>YOGA</span>
                </div>
                <div className="mt-0.5 h-1.5 w-16 overflow-hidden border border-black bg-[#0D2118]">
                  <div className="dota-hp-segments h-full w-[96%] bg-signal" />
                </div>
                <div className="h-1 w-16 overflow-hidden border-x border-b border-black bg-[#0C192B]">
                  <div className="h-full w-full bg-[#38BDF8]" />
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              {/* Glowing Ground Selection Circle Under 3D Hero Boots */}
              <div
                className={`absolute bottom-1 h-5 w-12 rounded-full border-2 transition-colors ${
                  blinkPhase !== "idle"
                    ? "border-sky-400 bg-sky-400/30 shadow-[0_0_24px_rgba(56,189,248,0.95)]"
                    : "border-signal bg-signal/20 shadow-[0_0_16px_rgba(16,229,160,0.75)]"
                }`}
              />

              {/* Real 3D Articulated WebGL Dota Hero */}
              <Hero3D yaw={heroYaw} isMoving={isMoving} blinkPhase={blinkPhase} />
            </div>
          </div>

          {showHint && (
            <div className="dota-hud-panel pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 whitespace-nowrap px-4 py-1.5 text-center font-mono text-[11px] text-ink">
              <span className="text-signal">LEFT / RIGHT-CLICK MAP OR MINIMAP</span> to walk ·{" "}
              <span className="text-[#F5D68E]">EXPLORE ALL 6 STATIONS</span> to unlock{" "}
              <span className="text-signal">CV PDF</span>
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP BOTTOM DOTA 2 REBORN HUD */}
      <ArenaHud
        heroPos={heroPos}
        moveTarget={moveTarget}
        activeShrineId={activeShrine?.id ?? null}
        targetShrineId={targetShrineId}
        visitedIds={visitedIds}
        skillIcons={skillIcons}
        onSelectShrine={commandWalkToShrine}
        onMinimapMove={commandMoveToPoint}
      />

      {/* SHRINE DOSSIER MODAL */}
      <ShrineModal
        shrine={activeShrine}
        skillIcons={skillIcons}
        cvUnlocked={allExplored}
        onClose={() => setActiveShrine(null)}
        onNavigateNext={handleNavigateNext}
      />

      {/* COMPACT RECRUITER QUICK RESUME MODAL */}
      <QuickResumeModal
        open={quickResumeOpen}
        cvUnlocked={allExplored}
        onClose={() => setQuickResumeOpen(false)}
      />
    </div>
  );
}
