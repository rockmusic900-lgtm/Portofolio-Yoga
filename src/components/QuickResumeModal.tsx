"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ARENA_SHRINES } from "@/data/arena";

interface QuickResumeModalProps {
  open: boolean;
  cvUnlocked?: boolean;
  onClose: () => void;
}

export default function QuickResumeModal({
  open,
  cvUnlocked = false,
  onClose,
}: QuickResumeModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.contact.email}`;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-resume-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 bg-canvas/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-ink/20 bg-[#101319] p-5 shadow-2xl md:p-8"
          >
            {/* Header with Real Photo */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
              <div className="flex items-center gap-4">
                <div className="dota-gold-frame h-16 w-16 shrink-0 overflow-hidden rounded-full bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PROFILE.realPhotoUrl}
                    alt={PROFILE.name}
                    className="h-full w-full scale-110 object-cover object-[50%_18%]"
                  />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
                    QUICK RECRUITER SUMMARY · ATS READY
                  </p>
                  <h2
                    id="quick-resume-title"
                    className="font-display mt-1 text-2xl font-bold tracking-[0.04em] text-[#F7F1E1] md:text-3xl"
                  >
                    {PROFILE.name}
                  </h2>
                  <p className="mt-1 text-xs text-muted md:text-sm">
                    {PROFILE.role} · Onsite at {PROFILE.experience.onsiteClient} · {PROFILE.location}
                  </p>
                </div>
              </div>

              <div className="no-print flex items-center gap-2">
                {cvUnlocked && (
                  <a
                    href="/Yoga_Fadli_Permana_CV.pdf"
                    download="Yoga_Fadli_Permana_CV.pdf"
                    className="inline-flex items-center gap-1.5 bg-signal px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-canvas transition-opacity hover:opacity-90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CV</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close quick resume"
                  className="flex h-9 w-9 items-center justify-center border border-ink/20 text-muted hover:border-ink/50 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Key Metrics Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PROFILE.metrics.map((m) => (
                <div
                  key={m.label}
                  className="border border-ink/10 bg-canvas/80 p-3 text-center"
                >
                  <p className="font-sans text-xl font-semibold tabular-nums text-signal">
                    {m.prefix ?? ""}
                    {m.value}
                    {m.suffix}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Scannable 2x2 Work & Project Highlights (no duplicate name card) */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {ARENA_SHRINES.filter((s) => s.id !== "fountain" && !s.isContact).map(
                (shrine) => (
                  <div
                    key={shrine.id}
                    className="border border-ink/10 bg-canvas/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-ink">{shrine.title}</h3>
                      <span
                        className="shrink-0 whitespace-nowrap font-mono text-[10px] font-semibold"
                        style={{ color: shrine.accent }}
                      >
                        {shrine.statBadge}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-subtle">
                      {shrine.subtitle}
                    </p>
                    <ul className="mt-2.5 space-y-1.5">
                      {shrine.bullets.slice(0, 2).map((b) => (
                        <li key={b} className="text-xs leading-relaxed text-muted">
                          • {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              )}
            </div>

            {/* Compact Education & Languages Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-ink/10 bg-canvas/50 px-4 py-3 text-xs">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                  Education:
                </span>{" "}
                <span className="font-medium text-ink">
                  {PROFILE.education.degree}
                </span>{" "}
                <span className="text-muted">
                  — {PROFILE.education.institution} ({PROFILE.education.year})
                </span>
              </div>
              <div className="font-mono text-[10px] text-muted">
                ID (Native) · EN (Working)
              </div>
            </div>

            {/* Direct Contact Footer */}
            <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 border border-ink/20 bg-canvas px-3 py-2 font-mono text-xs text-ink hover:border-signal hover:text-signal"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-signal" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-muted" />
                  )}
                  <span>{copied ? "Copied Email" : PROFILE.contact.email}</span>
                </button>
                <a
                  href={PROFILE.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-ink/20 bg-canvas px-3 py-2 font-mono text-xs text-ink hover:border-signal hover:text-signal"
                >
                  {PROFILE.contact.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={PROFILE.contact.jobstreetHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-sky-400/50 bg-sky-400/10 px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-sky-300 transition-colors hover:bg-sky-400 hover:text-canvas"
                >
                  <span>JobStreet</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.contact.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-signal"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
