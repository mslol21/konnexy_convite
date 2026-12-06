/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { BookOpen, Calendar, Clock, ExternalLink, MapPin, RotateCcw } from "lucide-react";
import type { InvitationEventData, InvitationTheme } from "@/types/invitation";
import { getThemeStyleVars } from "@/data/themes";
import {
  OneWithBalloonIllustration,
  PhotoFreeEmblem,
  StorybookDivider,
} from "./BookIllustrations";
import { RsvpSection } from "./RsvpSection";

export interface KeepsakeInvitationProps {
  event: InvitationEventData;
  theme: InvitationTheme;
  rsvpStorageKey?: string;
  mode?: "public" | "preview";
  initialOpen?: boolean;
  rsvpSlot?: React.ReactNode;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

export function KeepsakeInvitation({
  event,
  theme,
  rsvpStorageKey,
  mode = "public",
  initialOpen = false,
  rsvpSlot,
}: KeepsakeInvitationProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isTurning, setIsTurning] = useState(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const coverLeafRef = useRef<HTMLDivElement | null>(null);
  const interiorRef = useRef<HTMLDivElement | null>(null);
  const interiorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const themeVars = useMemo(() => getThemeStyleVars(theme), [theme]);

  const hasHeroPhoto = Boolean(event.heroPhoto.src && event.heroPhoto.src.trim().length > 0);
  const visibleMoments = useMemo(
    () =>
      event.moments.filter(
        (m) => m.photoSrc.trim().length > 0 || m.caption.trim().length > 0
      ),
    [event.moments]
  );
  const hasAnyStoryPhotos = useMemo(
    () => event.moments.some((m) => m.photoSrc.trim().length > 0),
    [event.moments]
  );
  const shouldRenderStory = event.showStory && visibleMoments.length > 0 && hasAnyStoryPhotos;

  const hasMapUrl = Boolean(event.mapUrl && event.mapUrl.trim().length > 0);
  const safeMapUrl = hasMapUrl ? event.mapUrl.trim() : "#";

  // Clean up any running GSAP timeline on unmount
  useEffect(() => {
    return () => {
      activeTimelineRef.current?.kill();
    };
  }, []);

  function focusInteriorHeading() {
    window.requestAnimationFrame(() => {
      interiorHeadingRef.current?.focus({ preventScroll: true });
    });
  }

  function handleOpenInvitation() {
    if (isOpen || isTurning) return;

    // Respect prefers-reduced-motion: instant reveal without animation
    if (prefersReducedMotion || !coverLeafRef.current) {
      setIsOpen(true);
      focusInteriorHeading();
      return;
    }

    setIsTurning(true);
    activeTimelineRef.current?.kill();

    const coverEl = coverLeafRef.current;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(true);
        setIsTurning(false);
        focusInteriorHeading();
      },
    });

    tl.to(coverEl, {
      rotateY: -102,
      transformOrigin: "left center",
      opacity: 0.08,
      duration: 0.62,
      ease: "power2.inOut",
      boxShadow: "24px 12px 42px rgba(22, 50, 79, 0.18)",
    });

    activeTimelineRef.current = tl;
  }

  // Subtle entrance settle when the interior mounts (skipped if prefers-reduced-motion)
  useEffect(() => {
    if (!isOpen || prefersReducedMotion || !interiorRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        interiorRef.current,
        { opacity: 0.25, y: 10 },
        { opacity: 1, y: 0, duration: 0.36, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }, interiorRef);
    return () => ctx.revert();
  }, [isOpen, prefersReducedMotion]);

  function handleBackToCover() {
    activeTimelineRef.current?.kill();
    setIsTurning(false);
    setIsOpen(false);
    if (mode === "public" && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }

  const displayChildName = event.childName.trim() || "Miguel";
  const displayCelebrationLine = event.celebrationLine.trim() || "faz 1 aninho";

  return (
    <div
      ref={rootRef}
      style={themeVars}
      className="book-stage relative mx-auto w-full max-w-[430px] overflow-x-clip text-[var(--theme-ink)]"
    >
      <article
        aria-label={`Convite ${displayChildName} ${displayCelebrationLine}`}
        className="keepsake-paper relative min-h-[min(100dvh,780px)] w-full overflow-hidden rounded-[26px] border border-[var(--theme-line)] shadow-[0_22px_54px_-24px_var(--theme-shadow-tint)] sm:rounded-[30px]"
      >
        {/* Subtle left book-spine binding texture */}
        <div
          aria-hidden="true"
          className="book-spine-shadow pointer-events-none absolute inset-y-0 left-0 z-20 w-5"
        />

        {/* Delicate printed inner border frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-[20px] border border-[var(--theme-line)] sm:inset-3 sm:rounded-[22px]"
        />

        {!isOpen ? (
          /* ================= COVER PAGE ================= */
          <div
            ref={coverLeafRef}
            className="book-leaf relative z-10 flex min-h-[min(100dvh,780px)] flex-col justify-between px-6 pb-8 pt-7 sm:px-8 sm:pb-9 sm:pt-8"
          >
            {/* Colophon */}
            <header className="text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--theme-ink-muted)]">
                Livro de Recordações
              </p>

              {/* Numeral 1 with hand-drawn balloon */}
              <div className="mt-3 flex justify-center">
                <OneWithBalloonIllustration className="h-[104px] w-[114px]" />
              </div>

              {/* Name & Celebration line — wraps cleanly even for very long names */}
              <h1 className="mt-1 break-words [overflow-wrap:anywhere] font-display text-[clamp(2rem,8.5vw,2.75rem)] font-bold leading-[1.06] tracking-tight text-[var(--theme-ink)]">
                {displayChildName}
              </h1>
              <p className="mt-1.5 font-display text-lg font-medium tracking-tight text-[var(--theme-accent)]">
                {displayCelebrationLine}
              </p>
            </header>

            {/* Hero photograph (or keepsake emblem when no photo is provided) */}
            <div className="my-6">
              {hasHeroPhoto ? (
                <figure className="relative mx-auto max-w-[260px]">
                  {/* Subtle printed passe-partout frame */}
                  <div className="relative overflow-hidden rounded-[20px] border border-[var(--theme-line)] bg-[var(--theme-paper-card)] p-2 shadow-[0_12px_28px_-16px_var(--theme-shadow-tint)]">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[14px] bg-[var(--theme-paper-warm)]">
                      <img
                        src={event.heroPhoto.src}
                        alt={
                          event.heroPhoto.alt.trim() ||
                          `Retrato de ${displayChildName} para o convite de 1 aninho`
                        }
                        width={event.heroPhoto.width || 900}
                        height={event.heroPhoto.height || 1200}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </div>
                </figure>
              ) : (
                <PhotoFreeEmblem className="mx-auto max-w-[280px]" />
              )}
            </div>

            {/* Printed-style date & time + primary actions */}
            <footer>
              <div className="border-y border-[var(--theme-line)] py-3.5 text-center">
                <p className="font-display text-base font-semibold text-[var(--theme-ink)]">
                  {event.dateLabel.trim() || "Data a confirmar"}
                </p>
                <p className="mt-0.5 text-sm text-[var(--theme-ink-muted)]">
                  {event.timeLabel.trim() || "Horário a confirmar"}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  disabled={isTurning}
                  className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--theme-ink)] px-5 py-3.5 text-sm font-semibold text-[var(--theme-paper)] shadow-sm transition-transform active:scale-[0.99] disabled:opacity-80"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-[var(--theme-balloon-highlight)]" aria-hidden="true" />
                  <span>{isTurning ? "Abrindo..." : "Abrir meu convite"}</span>
                </button>

                {hasMapUrl ? (
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--theme-line)] bg-[var(--theme-paper-card)]/80 px-5 py-3 text-sm font-medium text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-paper-warm)]"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
                    <span>Como chegar</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--theme-line)] bg-[var(--theme-paper-card)]/80 px-5 py-3 text-sm font-medium text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-paper-warm)]"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
                    <span>Como chegar</span>
                  </button>
                )}
              </div>
            </footer>
          </div>
        ) : (
          /* ================= INTERIOR CONTINUOUS COMPOSITION ================= */
          <div
            ref={interiorRef}
            className="relative z-10 px-6 pb-10 pt-6 sm:px-8 sm:pb-12 sm:pt-7"
          >
            {/* Top editorial bar */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--theme-line)] pb-3.5">
              <button
                type="button"
                onClick={handleBackToCover}
                className="keepsake-focus inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-[var(--theme-ink-muted)] transition-colors hover:text-[var(--theme-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver capa</span>
              </button>
              <span className="truncate text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                {displayChildName} · 1 aninho
              </span>
            </div>

            {/* 1. Family Message */}
            <section aria-labelledby={`msg-heading-${event.slug}`} className="pt-7 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Uma carta da nossa família
              </p>
              <h2
                id={`msg-heading-${event.slug}`}
                ref={interiorHeadingRef}
                tabIndex={-1}
                className="mt-2 scroll-mt-24 break-words [overflow-wrap:anywhere] font-display text-2xl font-bold leading-tight tracking-tight text-[var(--theme-ink)] outline-none"
              >
                {displayChildName} {displayCelebrationLine}
              </h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.7] text-[var(--theme-ink)]/90">
                {event.familyMessage.trim() ||
                  "Queremos celebrar esse primeiro capítulo especial ao lado de quem amamos."}
              </p>
              {event.familySignature.trim() ? (
                <p className="mt-4 font-display text-sm font-medium text-[var(--theme-accent)]">
                  {event.familySignature}
                </p>
              ) : null}
            </section>

            {/* 2. Three Photo Moments (hidden when family disables story or has no photos) */}
            {shouldRenderStory ? (
              <>
                <StorybookDivider className="my-8" />

                <section aria-labelledby={`story-heading-${event.slug}`}>
                  <div className="text-center">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                      Pequenas memórias
                    </p>
                    <h2
                      id={`story-heading-${event.slug}`}
                      className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
                    >
                      Três momentos do primeiro ano
                    </h2>
                  </div>

                  <div className="mt-6 space-y-8">
                    {visibleMoments.map((moment, index) => (
                      <figure key={moment.id} className="space-y-2.5">
                        {moment.photoSrc.trim() ? (
                          <div className="overflow-hidden rounded-[18px] border border-[var(--theme-line)] bg-[var(--theme-paper-card)] p-1.5 shadow-[0_10px_24px_-16px_var(--theme-shadow-tint)]">
                            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[13px] bg-[var(--theme-paper-warm)]">
                              <img
                                src={moment.photoSrc}
                                alt={
                                  moment.photoAlt.trim() ||
                                  moment.caption.trim() ||
                                  `Momento ${index + 1} do primeiro ano de ${displayChildName}`
                                }
                                width={moment.width || 1200}
                                height={moment.height || 900}
                                loading="lazy"
                                className="h-full w-full object-cover object-center"
                              />
                            </div>
                          </div>
                        ) : null}

                        <figcaption className="px-1">
                          {moment.period.trim() ? (
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                              {moment.period}
                            </p>
                          ) : null}
                          {moment.caption.trim() ? (
                            <p className="mt-1 text-sm leading-relaxed text-[var(--theme-ink)]/90">
                              {moment.caption}
                            </p>
                          ) : null}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              </>
            ) : null}

            <StorybookDivider className="my-8" />

            {/* 3. Party Details */}
            <section aria-labelledby={`details-heading-${event.slug}`} className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Onde e quando
              </p>
              <h2
                id={`details-heading-${event.slug}`}
                className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
              >
                Informações da festa
              </h2>

              <dl className="mt-6 space-y-4 border-y border-[var(--theme-line)] py-5 text-left">
                <div className="flex items-start gap-3">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                      Data
                    </dt>
                    <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                      {event.dateLabel.trim() || "Data a confirmar"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                      Horário
                    </dt>
                    <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                      {event.timeLabel.trim() || "Horário a confirmar"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                      Local
                    </dt>
                    {event.venueName.trim() ? (
                      <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                        {event.venueName}
                      </dd>
                    ) : null}
                    <dd className="mt-0.5 break-words text-sm leading-relaxed text-[var(--theme-ink-muted)]">
                      {event.address.trim() || "Endereço a confirmar"}
                    </dd>
                  </div>
                </div>
              </dl>

              {hasMapUrl ? (
                <div className="mt-5">
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--theme-ink)] px-5 py-3 text-sm font-semibold text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-paper)]"
                  >
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Como chegar no mapa</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                  </a>
                </div>
              ) : null}
            </section>

            <StorybookDivider className="my-8" />

            {/* 4. RSVP (custom server slot for production events, local demo RSVP by default) */}
            {rsvpSlot !== undefined ? (
              rsvpSlot
            ) : (
              <RsvpSection
                slug={rsvpStorageKey ?? event.slug}
                deadlineLabel={event.rsvpDeadlineLabel}
                isPreviewMode={mode === "preview"}
              />
            )}

            {/* Colophon footer */}
            <footer className="mt-10 border-t border-[var(--theme-line)] pt-5 text-center">
              <p className="text-[11px] tracking-[0.16em] text-[var(--theme-ink-muted)]">
                KONNEXY CONVITES · EDIÇÃO ILUSTRADA
              </p>
            </footer>
          </div>
        )}
      </article>
    </div>
  );
}
