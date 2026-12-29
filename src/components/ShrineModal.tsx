"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Phone,
  X,
} from "lucide-react";
import type { ArenaShrine } from "@/data/arena";
import { PROFILE } from "@/data/profile";

interface ShrineModalProps {
  shrine: ArenaShrine | null;
  skillIcons?: Record<string, string>;
  cvUnlocked?: boolean;
  onClose: () => void;
  onNavigateNext: (currentId: string) => void;
}

export default function ShrineModal({
  shrine,
  skillIcons,
  cvUnlocked = false,
  onClose,
  onNavigateNext,
}: ShrineModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.contact.email}`;
    }
  };

  return (
    <AnimatePresence>
      {shrine && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shrine-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-canvas/75 backdrop-blur-sm"
          />

          {/* Ornate Dota 2 Dossier Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="dota-hud-panel relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Top Accent Bar */}
            <div
              className="h-1 w-full"
              style={{
                background: `linear-gradient(90deg, ${shrine.accent}, #C8AA6E, transparent)`,
              }}
            />

            <div className="p-5 md:p-6">
              {/* Header with Real Photo on Hero Base [Q] or Painted Structure Art */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`dota-gold-frame relative shrink-0 overflow-hidden bg-canvas ${
                      shrine.id === "fountain"
                        ? "h-16 w-16 rounded-full"
                        : "h-14 w-14"
                    }`}
                    style={{
                      borderColor: `${shrine.accent}88`,
                      boxShadow: `0 0 22px ${shrine.accent}28`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        shrine.id === "fountain"
                          ? PROFILE.realPhotoUrl
                          : skillIcons?.[shrine.id] || shrine.imageUrl
                      }
                      alt={shrine.title}
                      className={`h-full w-full object-cover ${
                        shrine.id === "fountain" ? "object-[50%_18%] scale-110" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                      <span
                        className="border px-1.5 py-0.5 font-bold"
                        style={{
                          borderColor: `${shrine.accent}77`,
                          color: shrine.accent,
                        }}
                      >
                        {shrine.hotkey}
                      </span>
                      <span className="text-[#C8AA6E]">{shrine.zone}</span>
                    </div>
                    <h2
                      id="shrine-modal-title"
                      className="font-display mt-1.5 text-xl font-bold tracking-[0.04em] text-[#F7F1E1] md:text-2xl"
                    >
                      {shrine.title}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#C8AA6E]/30 text-muted transition-colors hover:border-[#C8AA6E] hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Subtitle & Stat Pill */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#C8AA6E]/20 py-3">
                <div>
                  <p className="text-xs font-medium text-ink/95">{shrine.subtitle}</p>
                  {shrine.period && (
                    <p className="mt-0.5 font-mono text-[10px] text-muted">
                      {shrine.period}
                    </p>
                  )}
                </div>
                <span
                  className="shrink-0 whitespace-nowrap border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{
                    borderColor: `${shrine.accent}66`,
                    backgroundColor: `${shrine.accent}18`,
                    color: shrine.accent,
                  }}
                >
                  {shrine.statBadge}
                </span>
              </div>

              {/* Real Production Screenshot & Live Link for Featured Build (IT Support Lippoland) */}
              {shrine.isFeatured && (
                <div className="mt-4 overflow-hidden border border-signal/40 bg-[#080B0F] shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
                  <div className="flex items-center justify-between gap-2 border-b border-ink/10 bg-[#0E131A] px-3 py-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-signal shadow-[0_0_6px_#10E5A0]" />
                      <span className="truncate font-mono text-[10px] tracking-[0.06em] text-ink/85">
                        itsupport-lippoland.netlify.app
                      </span>
                    </div>
                    <a
                      href="https://itsupport-lippoland.netlify.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 border border-signal/50 bg-signal/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-signal transition-colors hover:bg-signal hover:text-canvas"
                    >
                      <span>Live App</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>

                  <a
                    href="https://itsupport-lippoland.netlify.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block overflow-hidden bg-[#0B1220]"
                    title="Open live IT Support Lippoland portal"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/game/lippoland-preview.jpg"
                      alt="IT Support Lippoland live web app screenshot"
                      className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </a>
                </div>
              )}

              {/* Ultra-Concise Bullets */}
              <ul className="mt-3.5 space-y-2">
                {shrine.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/90"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45"
                      style={{ backgroundColor: shrine.accent }}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Direct Contact & CV Actions on Contact Portal (CV Download unlocks at 6/6) */}
              {shrine.isContact && (
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={PROFILE.contact.linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-signal px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-opacity hover:opacity-90"
                  >
                    <span>Open LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={PROFILE.contact.jobstreetHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 border border-sky-400/60 bg-sky-400/10 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-sky-300 transition-colors hover:bg-sky-400 hover:text-canvas"
                  >
                    <span>Open JobStreet</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  {cvUnlocked && (
                    <a
                      href="/Yoga_Fadli_Permana_CV.pdf"
                      download="Yoga_Fadli_Permana_CV.pdf"
                      className="flex items-center justify-center gap-2 border border-[#C8AA6E]/60 bg-[#C8AA6E]/10 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#F5D68E] transition-colors hover:bg-[#C8AA6E] hover:text-canvas sm:col-span-2"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download CV (PDF)</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex items-center justify-center gap-2 border border-ink/20 bg-canvas px-3 py-2.5 font-mono text-[11px] text-ink transition-colors hover:border-signal hover:text-signal"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-signal" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5 text-signal" />
                        <span className="truncate">{PROFILE.contact.email}</span>
                        <Copy className="h-3 w-3 text-muted" />
                      </>
                    )}
                  </button>
                  <a
                    href={PROFILE.contact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 border border-ink/20 bg-canvas px-3 py-2.5 font-mono text-[11px] text-ink transition-colors hover:border-signal hover:text-signal"
                  >
                    <Phone className="h-3.5 w-3.5 text-signal" />
                    <span>{PROFILE.contact.phoneDisplay}</span>
                  </a>
                </div>
              )}

              {/* Compact Skill Chips */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {shrine.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#C8AA6E]/25 bg-canvas/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Footer Controls */}
              <div className="mt-4 flex items-center justify-between border-t border-[#C8AA6E]/20 pt-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  ESC to return to map
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateNext(shrine.id)}
                  className="inline-flex items-center gap-1.5 border border-[#C8AA6E]/50 bg-[#151B25] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4F1EA] transition-colors hover:border-signal hover:text-signal"
                >
                  <span>Walk to Next Box</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
