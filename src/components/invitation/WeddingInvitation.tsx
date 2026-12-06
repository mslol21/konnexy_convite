/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  MapPin,
  RotateCcw,
  Shirt,
  Sparkles,
} from "lucide-react";
import type { InvitationEventData, InvitationTheme } from "@/types/invitation";
import { getThemeStyleVars } from "@/data/themes";
import { StorybookDivider } from "./BookIllustrations";
import { RsvpSection } from "./RsvpSection";

export interface WeddingInvitationProps {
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

function WeddingMonogramCrest({ monogram }: { monogram: string }) {
  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Outer fine oval wreath */}
        <circle
          cx="60"
          cy="60"
          r="52"
          stroke="var(--theme-accent)"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="var(--theme-ink)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
          strokeOpacity="0.38"
        />
        {/* Delicate botanical olive leaves top & bottom */}
        <path
          d="M52 10C56 7 64 7 68 10C64 13 56 13 52 10Z"
          fill="var(--theme-accent)"
          fillOpacity="0.7"
        />
        <path
          d="M44 13C47 10 51 10 53 13C50 15 46 15 44 13Z"
          fill="var(--theme-ink)"
          fillOpacity="0.35"
        />
        <path
          d="M67 13C70 10 74 10 76 13C73 15 69 15 67 13Z"
          fill="var(--theme-ink)"
          fillOpacity="0.35"
        />
        <path
          d="M55 110L60 106L65 110L60 114L55 110Z"
          fill="var(--theme-accent)"
          fillOpacity="0.75"
        />
      </svg>
      <span className="relative z-10 px-2 font-display text-2xl font-semibold tracking-[0.14em] text-[var(--theme-ink)]">
        {monogram.trim() || "C & L"}
      </span>
    </div>
  );
}

export function WeddingInvitation({
  event,
  theme,
  rsvpStorageKey,
  mode = "public",
  initialOpen = false,
  rsvpSlot,
}: WeddingInvitationProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isTurning, setIsTurning] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const coverLeafRef = useRef<HTMLDivElement | null>(null);
  const interiorRef = useRef<HTMLDivElement | null>(null);
  const interiorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const themeVars = useMemo(() => getThemeStyleVars(theme), [theme]);
  const wedding = event.weddingDetails;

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

    if (prefersReducedMotion || !coverLeafRef.current) {
      setIsOpen(true);
      focusInteriorHeading();
      return;
    }

    setIsTurning(true);
    activeTimelineRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(true);
        setIsTurning(false);
        focusInteriorHeading();
      },
    });

    tl.to(coverLeafRef.current, {
      rotateY: -102,
      transformOrigin: "left center",
      opacity: 0.08,
      duration: 0.62,
      ease: "power2.inOut",
      boxShadow: "24px 12px 42px rgba(36, 55, 44, 0.16)",
    });

    activeTimelineRef.current = tl;
  }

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

  async function handleCopyPix(pixKey: string) {
    await navigator.clipboard.writeText(pixKey).catch(() => undefined);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2200);
  }

  const displayCoupleName = event.childName.trim() || "Clara & Lucas";
  const displaySubtitle = event.celebrationLine.trim() || "Vão se casar";
  const monogram =
    wedding?.monogram?.trim() ||
    displayCoupleName
      .split(/\s+/)
      .filter((w) => w !== "&" && w.toLowerCase() !== "e")
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join(" & ");

  return (
    <div
      style={themeVars}
      className="book-stage relative mx-auto w-full max-w-[430px] overflow-x-clip text-[var(--theme-ink)]"
    >
      <article
        aria-label={`Convite de casamento ${displayCoupleName}`}
        className="keepsake-paper relative min-h-[min(100dvh,780px)] w-full overflow-hidden rounded-[26px] border border-[var(--theme-line)] shadow-[0_22px_54px_-24px_var(--theme-shadow-tint)] sm:rounded-[30px]"
      >
        <div
          aria-hidden="true"
          className="book-spine-shadow pointer-events-none absolute inset-y-0 left-0 z-20 w-5"
        />

        {/* Classic double-hairline stationery frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-[20px] border border-[var(--theme-line)] sm:inset-3 sm:rounded-[22px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 z-10 rounded-[16px] border border-[var(--theme-accent)]/20 sm:inset-[18px]"
        />

        {!isOpen ? (
          /* ================= WEDDING COVER ================= */
          <div
            ref={coverLeafRef}
            className="book-leaf relative z-10 flex min-h-[min(100dvh,780px)] flex-col justify-between px-7 pb-8 pt-8 sm:px-9 sm:pb-9 sm:pt-9"
          >
            <header className="text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[var(--theme-ink-muted)]">
                Convite de Casamento
              </p>

              <div className="mt-4">
                <WeddingMonogramCrest monogram={monogram} />
              </div>

              <h1 className="mt-4 break-words [overflow-wrap:anywhere] font-display text-[clamp(2rem,8.2vw,2.65rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-ink)]">
                {displayCoupleName}
              </h1>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--theme-accent)]">
                {displaySubtitle}
              </p>
            </header>

            {/* Optional hero photo or subtle editorial quote */}
            <div className="my-6">
              {hasHeroPhoto ? (
                <figure className="mx-auto max-w-[250px]">
                  <div className="overflow-hidden rounded-[18px] border border-[var(--theme-line)] bg-[var(--theme-paper-card)] p-2 shadow-[0_12px_28px_-16px_var(--theme-shadow-tint)]">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[var(--theme-paper-warm)]">
                      <img
                        src={event.heroPhoto.src}
                        alt={
                          event.heroPhoto.alt.trim() ||
                          `Retrato de ${displayCoupleName}`
                        }
                        width={event.heroPhoto.width || 900}
                        height={event.heroPhoto.height || 1200}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </div>
                </figure>
              ) : (
                <div className="mx-auto max-w-[270px] rounded-2xl border border-[var(--theme-line)] bg-[var(--theme-paper-warm)]/60 px-5 py-5 text-center">
                  <Sparkles
                    className="mx-auto h-4 w-4 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-xs italic leading-relaxed text-[var(--theme-ink-muted)]">
                    “Celebrar o amor é ainda mais bonito quando compartilhado com quem
                    amamos.”
                  </p>
                </div>
              )}
            </div>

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
                  <BookOpen
                    className="h-4 w-4 shrink-0 text-[var(--theme-balloon-highlight)]"
                    aria-hidden="true"
                  />
                  <span>{isTurning ? "Abrindo..." : "Abrir convite"}</span>
                </button>

                {hasMapUrl ? (
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--theme-line)] bg-[var(--theme-paper-card)]/85 px-5 py-3 text-sm font-medium text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-paper-warm)]"
                  >
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                      aria-hidden="true"
                    />
                    <span>Como chegar</span>
                  </a>
                ) : null}
              </div>
            </footer>
          </div>
        ) : (
          /* ================= WEDDING INTERIOR ================= */
          <div
            ref={interiorRef}
            className="relative z-10 px-6 pb-10 pt-6 sm:px-8 sm:pb-12 sm:pt-7"
          >
            {/* Top bar */}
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
                {monogram}
              </span>
            </div>

            {/* 1. Couple message */}
            <section className="pt-7 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Nossa celebração
              </p>
              <h2
                ref={interiorHeadingRef}
                tabIndex={-1}
                className="mt-2 scroll-mt-24 break-words [overflow-wrap:anywhere] font-display text-2xl font-bold leading-tight tracking-tight text-[var(--theme-ink)] outline-none"
              >
                {displayCoupleName}
              </h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.7] text-[var(--theme-ink)]/90">
                {event.familyMessage.trim() ||
                  "Com alegria, convidamos você para celebrar o nosso casamento."}
              </p>
              {event.familySignature.trim() ? (
                <p className="mt-4 font-display text-sm font-medium text-[var(--theme-accent)]">
                  {event.familySignature}
                </p>
              ) : null}
            </section>

            {/* 2. Optional Story Moments */}
            {shouldRenderStory ? (
              <>
                <StorybookDivider className="my-8" />
                <section>
                  <div className="text-center">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                      Nossa história
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]">
                      Capítulos até o sim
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
                                  `Momento ${index + 1} de ${displayCoupleName}`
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

            {/* 3. Ceremony & Reception Details */}
            <section className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Programação
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]">
                Cerimônia & Recepção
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

                {wedding?.ceremonyVenue || wedding?.ceremonyTime ? (
                  <div className="flex items-start gap-3">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                        {wedding.ceremonyTitle || "Cerimônia"} · {wedding.ceremonyTime || event.timeLabel}
                      </dt>
                      <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                        {wedding.ceremonyVenue || event.venueName}
                      </dd>
                      {wedding.ceremonyAddress ? (
                        <dd className="mt-0.5 break-words text-sm text-[var(--theme-ink-muted)]">
                          {wedding.ceremonyAddress}
                        </dd>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {wedding?.receptionVenue || wedding?.receptionTime ? (
                  <div className="flex items-start gap-3">
                    <Sparkles
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                        {wedding.receptionTitle || "Recepção"} · {wedding.receptionTime}
                      </dt>
                      <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                        {wedding.receptionVenue}
                      </dd>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--theme-ink-muted)]">
                        Local
                      </dt>
                      <dd className="mt-0.5 font-display text-base font-semibold text-[var(--theme-ink)]">
                        {event.venueName || "Local a confirmar"}
                      </dd>
                      <dd className="mt-0.5 break-words text-sm text-[var(--theme-ink-muted)]">
                        {event.address}
                      </dd>
                    </div>
                  </div>
                )}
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

            {/* 4. Dress Code */}
            {wedding?.dressCode?.trim() ? (
              <>
                <StorybookDivider className="my-8" />
                <section className="text-center">
                  <Shirt
                    className="mx-auto h-5 w-5 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                    Dress Code
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[var(--theme-ink)]">
                    Orientação de traje
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--theme-ink-muted)]">
                    {wedding.dressCode}
                  </p>
                </section>
              </>
            ) : null}

            {/* 5. Gift List & Pix */}
            {wedding &&
            (wedding.giftMessage.trim() ||
              wedding.giftListUrl.trim() ||
              wedding.giftPixKey.trim()) ? (
              <>
                <StorybookDivider className="my-8" />
                <section className="text-center">
                  <Gift
                    className="mx-auto h-5 w-5 text-[var(--theme-accent)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                    Presentes
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[var(--theme-ink)]">
                    Lista de presentes
                  </h2>
                  {wedding.giftMessage.trim() ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--theme-ink-muted)]">
                      {wedding.giftMessage}
                    </p>
                  ) : null}

                  <div className="mt-5 space-y-2.5">
                    {wedding.giftListUrl.trim() ? (
                      <a
                        href={wedding.giftListUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--theme-ink)] px-5 py-3 text-sm font-semibold text-[var(--theme-paper)] transition-opacity hover:opacity-95"
                      >
                        <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Acessar lista de presentes</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                      </a>
                    ) : null}

                    {wedding.giftPixKey.trim() ? (
                      <div className="rounded-2xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] p-3.5 text-left">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]">
                          {wedding.giftPixLabel.trim() || "Chave Pix"}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <code className="min-w-0 break-all text-xs font-semibold text-[var(--theme-ink)]">
                            {wedding.giftPixKey}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyPix(wedding.giftPixKey)}
                            className="keepsake-focus inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--theme-line)] bg-[var(--theme-paper-warm)] px-3 py-1.5 text-xs font-semibold text-[var(--theme-ink)] hover:border-[var(--theme-accent)]"
                          >
                            {copiedPix ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                <span>Copiada</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copiar Pix</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </section>
              </>
            ) : null}

            <StorybookDivider className="my-8" />

            {/* 6. RSVP */}
            {rsvpSlot !== undefined ? (
              rsvpSlot
            ) : (
              <RsvpSection
                slug={rsvpStorageKey ?? event.slug}
                deadlineLabel={event.rsvpDeadlineLabel}
                isPreviewMode={mode === "preview"}
              />
            )}

            <footer className="mt-10 border-t border-[var(--theme-line)] pt-5 text-center">
              <p className="text-[11px] tracking-[0.16em] text-[var(--theme-ink-muted)]">
                KONNEXY CONVITES · ATELIER DE CASAMENTO
              </p>
            </footer>
          </div>
        )}
      </article>
    </div>
  );
}
