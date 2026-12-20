"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Mail, MapPin, Phone, Zap } from "lucide-react";
import {
  ARENA_LANES,
  ARENA_SHRINES,
  GAME_ASSETS,
  type ArenaShrine,
  type ShrineIconId,
} from "@/data/arena";
import { PROFILE } from "@/data/profile";
import { arenaSfx } from "@/lib/soundFx";

function MinimapStructureGlyph({
  icon,
  color,
  visited,
}: {
  icon: ShrineIconId;
  color: string;
  visited: boolean;
}) {
  const stroke = "#07090D";
  const glow = visited ? `drop-shadow(0 0 4px ${color})` : "drop-shadow(0 1px 2px rgba(0,0,0,0.95))";

  // Radiant Fountain Shield ([Q])
  if (icon === "fountain") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" style={{ filter: glow }}>
        <path
          d="M8 1.5 L13.5 3.8 V8.2 C13.5 11.4 11.1 13.7 8 14.8 C4.9 13.7 2.5 11.4 2.5 8.2 V3.8 Z"
          fill={color}
          stroke={stroke}
          strokeWidth="1.5"
        />
        <circle cx="8" cy="7.5" r="2" fill="#07090D" />
      </svg>
    );
  }

  // Ancient Citadel Diamond Core ([D])
  if (icon === "lippoland") {
    return (
      <svg viewBox="0 0 18 18" className="h-4 w-4" style={{ filter: glow }}>
        <polygon
          points="9,1 16,9 9,17 2,9"
          fill={color}
          stroke="#FFF3C4"
          strokeWidth="1.3"
        />
        <polygon points="9,5 12.2,9 9,13 5.8,9" fill="#07090D" />
      </svg>
    );
  }

  // Teleport Rune Portal ([F])
  if (icon === "portal") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" style={{ filter: glow }}>
        <circle cx="8" cy="8" r="5.5" fill="#07090D" stroke={color} strokeWidth="2.4" />
        <circle cx="8" cy="8" r="2" fill="#FFF3C4" />
      </svg>
    );
  }

  // Classic Dota 2 Tower Battlement Silhouette ([W], [E], [R])
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" style={{ filter: glow }}>
      <path
        d="M3.5 2.5 H6 V4.5 H7.2 V2.5 H8.8 V4.5 H10 V2.5 H12.5 V6.5 L11.5 8 V13.5 H4.5 V8 L3.5 6.5 Z"
        fill={color}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ArenaHudProps {
  heroPos: { x: number; y: number };
  moveTarget?: { x: number; y: number } | null;
  activeShrineId: string | null;
  targetShrineId: string | null;
  visitedIds: Set<string>;
  skillIcons?: Record<string, string>;
  onSelectShrine: (shrine: ArenaShrine) => void;
  onMinimapMove: (x: number, y: number, options?: { silent?: boolean; skipPing?: boolean }) => void;
}

export default function ArenaHud({
  heroPos,
  moveTarget,
  activeShrineId,
  targetShrineId,
  visitedIds,
  skillIcons,
  onSelectShrine,
  onMinimapMove,
}: ArenaHudProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hoveredShrine, setHoveredShrine] = useState<ArenaShrine | null>(null);
  const [minimapPing, setMinimapPing] = useState<{ id: number; x: number; y: number } | null>(null);
  const minimapDragRef = useRef(false);
  const minimapPingIdRef = useRef(1);
  const minimapPingTimerRef = useRef<number | null>(null);
  const portraitSrc = PROFILE.avatarUrl || GAME_ASSETS.heroPortraitUrl;

  useEffect(() => {
    const releaseDrag = () => {
      minimapDragRef.current = false;
    };
    window.addEventListener("mouseup", releaseDrag);
    window.addEventListener("blur", releaseDrag);
    return () => {
      window.removeEventListener("mouseup", releaseDrag);
      window.removeEventListener("blur", releaseDrag);
      if (minimapPingTimerRef.current) window.clearTimeout(minimapPingTimerRef.current);
    };
  }, []);

  const triggerMinimapPing = (x: number, y: number) => {
    const id = minimapPingIdRef.current++;
    setMinimapPing({ id, x, y });
    if (minimapPingTimerRef.current) window.clearTimeout(minimapPingTimerRef.current);
    minimapPingTimerRef.current = window.setTimeout(() => {
      setMinimapPing((prev) => (prev?.id === id ? null : prev));
    }, 620);
  };

  const getMinimapCoords = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(7, Math.min(93, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(14, Math.min(85, ((e.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      arenaSfx.playOpenShrine();
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.contact.email}`;
    }
  };

  const handleMinimapMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.button !== 2) return;
    if (e.button === 2) e.preventDefault();
    minimapDragRef.current = true;
    const { x, y } = getMinimapCoords(e);
    triggerMinimapPing(x, y);
    onMinimapMove(x, y);
  };

  const handleMinimapMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!minimapDragRef.current) return;
    if ((e.buttons & 1) === 0 && (e.buttons & 2) === 0) {
      minimapDragRef.current = false;
      return;
    }
    const { x, y } = getMinimapCoords(e);
    onMinimapMove(x, y, { silent: true, skipPing: true });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden items-end justify-between px-3 pb-3 md:flex lg:px-5 lg:pb-3.5">
      {/* BOTTOM-LEFT: Authentic Dota 2 Clickable Minimap (Left/Right-Click & Drag to Command Hero) */}
      <div className="dota-hud-panel pointer-events-auto relative shrink-0 p-1.5">
        <div
          role="button"
          tabIndex={0}
          title="Left or Right-click anywhere on the minimap to walk there"
          aria-label="Tactical Minimap — left or right click anywhere to move hero"
          onMouseDown={handleMinimapMouseDown}
          onMouseMove={handleMinimapMouseMove}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerMinimapPing(50, 50);
              onMinimapMove(50, 50);
            }
          }}
          className="dota-gold-frame cursor-dota group relative h-[106px] w-[154px] overflow-hidden bg-[#080A0E] transition-shadow hover:shadow-[0_0_16px_rgba(16,229,160,0.3)] lg:h-[118px] lg:w-[178px]"
        >
          {/* Real Painted Minimap Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={GAME_ASSETS.mapUrl}
            alt="Arena Minimap"
            draggable={false}
            className="h-full w-full object-cover brightness-[0.8] contrast-[1.08]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />

          {/* Lit Explored Paths + Live Move-Order Heading Vector on Minimap */}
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
                  stroke="rgba(16,229,160,0.65)"
                  strokeWidth="1.3"
                  strokeDasharray="2 2"
                />
              );
            })}

            {moveTarget && (
              <line
                x1={heroPos.x}
                y1={heroPos.y}
                x2={moveTarget.x}
                y2={moveTarget.y}
                stroke="#25FF8A"
                strokeWidth="1.4"
                strokeOpacity="0.85"
                strokeDasharray="2.2 1.8"
              />
            )}
          </svg>

          {/* Active Destination Crosshair on Minimap While Walking */}
          {moveTarget && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-[9] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${moveTarget.x}%`, top: `${moveTarget.y}%` }}
            >
              <span className="block h-2.5 w-2.5 rounded-full border border-[#25FF8A] bg-[#25FF8A]/35 shadow-[0_0_8px_#25FF8A]" />
            </div>
          )}

          {/* Instant Dota 2 Minimap Ping Ring on Click / Right-Click */}
          {minimapPing && (
            <div
              key={minimapPing.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${minimapPing.x}%`, top: `${minimapPing.y}%` }}
            >
              <span className="dota-move-ring block h-6 w-6 rounded-full border-2 border-[#25FF8A] shadow-[0_0_10px_#25FF8A]" />
            </div>
          )}

          {/* Distinct Dota 2 Minimap Structure Icons (Towers, Fountain Shield, Ancient Core, Rune Portal) */}
          {ARENA_SHRINES.map((s) => (
            <button
              key={s.id}
              type="button"
              title={`[${s.hotkey}] ${s.shortLabel} — Click or Right-Click`}
              onMouseDown={(e) => {
                if (e.button === 0 || e.button === 2) {
                  e.preventDefault();
                  e.stopPropagation();
                  triggerMinimapPing(s.x, s.y);
                  onSelectShrine(s);
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (e.detail === 0) {
                  triggerMinimapPing(s.x, s.y);
                  onSelectShrine(s);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseEnter={() => setHoveredShrine(s)}
              onMouseLeave={() => setHoveredShrine(null)}
              className="cursor-dota-target absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
              }}
            >
              <MinimapStructureGlyph
                icon={s.icon}
                color={s.accent}
                visited={visitedIds.has(s.id)}
              />
            </button>
          ))}

          {/* Real Dota 2 Hero Portrait Icon on Minimap */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[1.5px] border-signal bg-[#0B0E14] shadow-[0_0_10px_#10E5A0]"
            style={{ left: `${heroPos.x}%`, top: `${heroPos.y}%` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitSrc}
              alt=""
              draggable={false}
              className="h-full w-full scale-110 object-cover object-[50%_18%]"
            />
          </div>

          <span className="pointer-events-none absolute bottom-1 left-1.5 bg-black/75 px-1 font-mono text-[8px] uppercase tracking-[0.14em] text-[#C8AA6E]">
            MINIMAP · CLICK
          </span>
        </div>
      </div>

      {/* BOTTOM-CENTER: Authentic Dota 2 Hero Portrait + Attributes + Abilities + Hover Tooltip + HP/MP Bars */}
      <div className="dota-hud-panel pointer-events-auto relative mx-2 flex items-stretch gap-2.5 px-2.5 py-2 lg:gap-3 lg:px-3">
        {/* Authentic Dota 2 Floating Ability Tooltip on Q-F Hover */}
        <AnimatePresence>
          {hoveredShrine && (
            <motion.div
              key={hoveredShrine.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              role="tooltip"
              className="dota-hud-panel pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 z-50 w-[390px] -translate-x-1/2 overflow-hidden"
            >
              <div
                className="h-0.5 w-full"
                style={{
                  background: `linear-gradient(90deg, ${hoveredShrine.accent}, #C8AA6E, transparent)`,
                }}
              />
              <div className="p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em]">
                      <span
                        className="border px-1 py-0.5 font-bold"
                        style={{
                          borderColor: `${hoveredShrine.accent}88`,
                          color: hoveredShrine.accent,
                        }}
                      >
                        {hoveredShrine.hotkey}
                      </span>
                      <span className="text-[#C8AA6E]">{hoveredShrine.zone}</span>
                    </div>
                    <p className="font-display mt-1 text-sm font-bold tracking-[0.04em] text-[#F7F1E1]">
                      {hoveredShrine.title}
                    </p>
                  </div>
                  <span
                    className="shrink-0 whitespace-nowrap border px-2 py-0.5 font-mono text-[9px] font-bold uppercase"
                    style={{
                      borderColor: `${hoveredShrine.accent}66`,
                      backgroundColor: `${hoveredShrine.accent}1A`,
                      color: hoveredShrine.accent,
                    }}
                  >
                    {hoveredShrine.statBadge}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink/85">
                  {hoveredShrine.hoverSummary}
                </p>

                <div className="mt-2.5 flex items-center justify-between border-t border-[#C8AA6E]/20 pt-2 font-mono text-[9px] uppercase tracking-[0.12em]">
                  <span className="flex items-center gap-1 text-signal">
                    <Zap className="h-3 w-3" />
                    <span>3D Walk Ready</span>
                  </span>
                  <span className="text-muted">
                    Click or press [{hoveredShrine.hotkey}]
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero Portrait & Attributes */}
        <div className="hidden items-stretch gap-2.5 lg:flex">
          <div className="dota-gold-frame relative h-[108px] w-[96px] shrink-0 overflow-hidden bg-[#0D1117]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitSrc}
              alt={PROFILE.name}
              draggable={false}
              className="h-full w-full scale-110 object-cover object-[50%_18%]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-1.5 pb-1 pt-4">
              <p className="font-display truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#F7F1E1]">
                YOGA
              </p>
            </div>
            <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#FFE5A3] bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] font-mono text-[10px] font-bold text-[#0A0B0D] shadow">
              5
            </span>
          </div>

          <div className="flex w-[86px] flex-col justify-between border border-[#C8AA6E]/25 bg-[#0A0D12]/90 px-2 py-2 font-mono text-[9px]">
            <div>
              <p className="text-[8px] uppercase tracking-[0.14em] text-[#C8AA6E]">
                ATTRIBUTES
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-muted">
                  <span className="h-2 w-2 rounded-full bg-signal" />
                  ROLE
                </span>
                <span className="font-bold text-ink">L1 LEAD</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-muted">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                  VOICE
                </span>
                <span className="font-bold text-ink">CUCM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-muted">
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                  DEG
                </span>
                <span className="font-bold text-ink">S.KOM</span>
              </div>
            </div>
            <p className="border-t border-ink/10 pt-1 text-[8px] uppercase tracking-[0.1em] text-signal">
              ID · EN
            </p>
          </div>
        </div>

        {/* Center Ability Bar (Q W E R D F) stacked ABOVE Wide Dota 2 HP & Mana Bars */}
        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {ARENA_SHRINES.map((shrine) => {
              const isActive = activeShrineId === shrine.id;
              const isTarget = targetShrineId === shrine.id;
              const isVisited = visitedIds.has(shrine.id);
              return (
                <button
                  key={shrine.id}
                  type="button"
                  onClick={() => onSelectShrine(shrine)}
                  onMouseEnter={() => {
                    setHoveredShrine(shrine);
                    arenaSfx.playHover();
                  }}
                  onMouseLeave={() => setHoveredShrine(null)}
                  onFocus={() => setHoveredShrine(shrine)}
                  onBlur={() => setHoveredShrine(null)}
                  className="cursor-dota-target group relative flex h-[64px] w-[72px] shrink-0 flex-col justify-end overflow-hidden border transition-all lg:h-[68px] lg:w-[82px]"
                  style={{
                    borderColor:
                      isActive || isTarget
                        ? shrine.accent
                        : isVisited
                          ? "rgba(200,170,110,0.6)"
                          : "rgba(200,170,110,0.28)",
                    boxShadow:
                      isActive || isTarget
                        ? `0 0 18px ${shrine.accent}55`
                        : "inset 0 0 12px rgba(0,0,0,0.65)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={skillIcons?.[shrine.id] || shrine.imageUrl}
                    alt={shrine.shortLabel}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/30" />

                  <span
                    className="absolute left-1 top-1 border bg-[#0B0E14]/90 px-1 font-mono text-[9px] font-bold"
                    style={{
                      borderColor: `${shrine.accent}88`,
                      color: shrine.accent,
                    }}
                  >
                    {shrine.hotkey}
                  </span>

                  {isVisited && (
                    <span
                      className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-black"
                      style={{
                        backgroundColor: shrine.accent,
                        boxShadow: `0 0 6px ${shrine.accent}`,
                      }}
                    />
                  )}

                  <span className="relative z-10 w-full truncate px-1 pb-1 text-center font-mono text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#F4F1EA]">
                    {shrine.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="relative h-4 w-full overflow-hidden border border-black/80 bg-[#0D2118]">
              <div className="dota-hp-segments h-full w-[96%] bg-gradient-to-r from-[#0F7A4D] via-[#13B877] to-[#10E5A0]" />
              <span className="absolute inset-0 flex items-center justify-between px-2.5 font-mono text-[9px] font-bold tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span>SLA-DRIVEN L1 SUPPORT</span>
                <span>ONSITE LEAD</span>
              </span>
            </div>

            <div className="relative h-3.5 w-full overflow-hidden border border-black/80 bg-[#0C192B]">
              <div className="h-full w-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#38BDF8]" />
              <span className="absolute inset-0 flex items-center justify-between px-2.5 font-mono text-[8.5px] font-bold tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span>AD DOMAIN · ACRONIS IMAGING</span>
                <span>LIPPO PROJECTS</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM-RIGHT: Direct Contact Item Slots (Unique — no duplicates of Top-Right CV/LinkedIn) + Gold Counter */}
      <div className="dota-hud-panel pointer-events-auto flex w-[166px] shrink-0 flex-col justify-between gap-1.5 p-2">
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleCopyEmail}
            title={`Copy ${PROFILE.contact.email}`}
            className="flex h-[34px] w-full items-center justify-center gap-1.5 border border-[#C8AA6E]/35 bg-[#0D1118] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:border-signal hover:text-signal"
          >
            {copiedEmail ? (
              <>
                <Check className="h-3.5 w-3.5 text-signal" />
                <span className="text-signal">Email Copied</span>
              </>
            ) : (
              <>
                <Mail className="h-3.5 w-3.5 text-[#C8AA6E]" />
                <span>Copy Email</span>
              </>
            )}
          </button>

          <a
            href={PROFILE.contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            title={`WhatsApp ${PROFILE.contact.phoneDisplay}`}
            className="flex h-[34px] w-full items-center justify-center gap-1.5 border border-signal/45 bg-gradient-to-b from-signal/15 to-signal/5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-signal transition-colors hover:bg-signal hover:text-canvas"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>

        <div className="flex items-center justify-between border border-[#C8AA6E]/40 bg-[#090C11] px-2.5 py-1 font-mono text-[10px] font-bold text-[#F5C55B]">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#F5C55B]" />
            <span>TANGERANG</span>
          </span>
          <span className="text-[9px] font-normal uppercase text-[#C8AA6E]">
            ID
          </span>
        </div>
      </div>
    </div>
  );
}
