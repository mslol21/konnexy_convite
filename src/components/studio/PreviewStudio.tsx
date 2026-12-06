"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  ImageOff,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
} from "lucide-react";
import { DEMO_PHOTO_PRESETS, MIGUEL_DEFAULT_EVENT } from "@/data/miguel-event";
import { DEFAULT_THEME_ID, getThemeById, THEME_LIST } from "@/data/themes";
import { clearStudioDraft, loadStudioDraft, saveStudioDraft } from "@/lib/storage";
import type {
  InvitationEventData,
  StoryMoment,
  ThemePaletteId,
} from "@/types/invitation";
import { KeepsakeInvitation } from "@/components/invitation/KeepsakeInvitation";

type PreviewWidth = 360 | 390;

export function PreviewStudio() {
  const [event, setEvent] = useState<InvitationEventData>(MIGUEL_DEFAULT_EVENT);
  const [themeId, setThemeId] = useState<ThemePaletteId>(DEFAULT_THEME_ID);
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>(390);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string>("Alterações salvas apenas neste navegador");
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadStudioDraft(MIGUEL_DEFAULT_EVENT.slug);
    if (saved) {
      setEvent(saved.event);
      setThemeId(saved.themeId);
    }
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    const ok = saveStudioDraft(MIGUEL_DEFAULT_EVENT.slug, {
      event,
      themeId,
      updatedAt: new Date().toISOString(),
    });
    setSaveNotice(
      ok
        ? "Rascunho salvo apenas neste navegador (modo demonstração)"
        : "Não foi possível salvar no navegador (limite de espaço atingido)"
    );
  }, [event, themeId, hasHydrated]);

  const activeTheme = getThemeById(themeId);

  function updateField<K extends keyof InvitationEventData>(
    key: K,
    value: InvitationEventData[K]
  ) {
    setEvent((prev) => ({ ...prev, [key]: value }));
  }

  function updateMoment(index: number, patch: Partial<StoryMoment>) {
    setEvent((prev) => ({
      ...prev,
      moments: prev.moments.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  }

  function handleLocalFileUpload(
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) {
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith("image/")) {
      setUploadError("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError(
        "Para salvar no navegador em modo demonstração, escolha uma imagem de até 2,5 MB."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleResetDefault() {
    clearStudioDraft(MIGUEL_DEFAULT_EVENT.slug);
    setEvent(MIGUEL_DEFAULT_EVENT);
    setThemeId(DEFAULT_THEME_ID);
    setUploadError(null);
    setSaveNotice("Modelo padrão restaurado neste navegador.");
  }

  function handleApplyPhotoFreePreset() {
    setEvent((prev) => ({
      ...prev,
      showStory: false,
      heroPhoto: { ...prev.heroPhoto, src: "" },
    }));
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DC] text-[#16324F]">
      {/* Studio top bar */}
      <header className="sticky top-0 z-30 border-b border-[#16324F]/12 bg-[#FAF6EE]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="keepsake-focus font-display text-lg font-bold tracking-tight text-[#16324F]"
            >
              Konnexy Convites
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5DCDA] px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F]">
              <Sparkles className="h-3 w-3 text-[#D95D5B]" aria-hidden="true" />
              <span>Estúdio · Modo demonstração</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefault}
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#16324F] transition-colors hover:bg-[#F2EADB]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar padrão</span>
            </button>
            <Link
              href="/convite/miguel?rascunho=1"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition-opacity hover:opacity-95"
            >
              <span>Abrir prévia em tela cheia</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Demo mode banner */}
      <div className="border-b border-[#16324F]/10 bg-[#F4ECE0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[#4A6278] sm:px-6">
          <p className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D95D5B]" aria-hidden="true" />
            <span>{saveNotice}</span>
          </p>
          <Link
            href="/convite/miguel"
            className="keepsake-focus font-medium text-[#16324F] underline decoration-[#D95D5B]/60 underline-offset-4 hover:text-[#D95D5B]"
          >
            Ver convite público padrão (/convite/miguel)
          </Link>
        </div>
      </div>

      {/* Main split workspace: Editor + Live Mobile Preview */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:py-8">
        {/* ================= LEFT COLUMN: EDITOR CONTROLS ================= */}
        <div className="space-y-6">
          {/* 1. Theme Palette (separated from Event Data) */}
          <section
            aria-labelledby="studio-palette-heading"
            className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
              <h1
                id="studio-palette-heading"
                className="font-display text-lg font-semibold text-[#16324F]"
              >
                Paleta do livro ilustrado
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#4A6278]">
              A composição visual do tema é independente dos dados do evento.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {THEME_LIST.map((palette) => {
                const selected = palette.id === themeId;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => setThemeId(palette.id)}
                    aria-pressed={selected}
                    className={`keepsake-focus flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-[#16324F] bg-white shadow-sm"
                        : "border-[#16324F]/12 bg-[#FFFDF8]/70 hover:bg-white"
                    }`}
                  >
                    <div className="mt-0.5 flex shrink-0 -space-x-1.5" aria-hidden="true">
                      {palette.swatches.map((hex) => (
                        <span
                          key={hex}
                          style={{ backgroundColor: hex }}
                          className="h-5 w-5 rounded-full border border-black/15"
                        />
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[#16324F]">
                        {palette.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#4A6278]">
                        {palette.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Event Identity & Family Message */}
          <section
            aria-labelledby="studio-event-heading"
            className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm"
          >
            <h2
              id="studio-event-heading"
              className="font-display text-lg font-semibold text-[#16324F]"
            >
              Nome e mensagem da família
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-child-name"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Nome da criança
                </label>
                <input
                  id="edit-child-name"
                  type="text"
                  value={event.childName}
                  onChange={(e) => updateField("childName", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-celebration-line"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Subtítulo da capa
                </label>
                <input
                  id="edit-celebration-line"
                  type="text"
                  value={event.celebrationLine}
                  onChange={(e) => updateField("celebrationLine", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-family-message"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Mensagem da família
                </label>
                <textarea
                  id="edit-family-message"
                  rows={4}
                  value={event.familyMessage}
                  onChange={(e) => updateField("familyMessage", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#16324F]"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-family-signature"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Assinatura
                </label>
                <input
                  id="edit-family-signature"
                  type="text"
                  value={event.familySignature}
                  onChange={(e) => updateField("familySignature", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-rsvp-deadline"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Aviso de confirmação
                </label>
                <input
                  id="edit-rsvp-deadline"
                  type="text"
                  value={event.rsvpDeadlineLabel}
                  onChange={(e) => updateField("rsvpDeadlineLabel", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>
            </div>
          </section>

          {/* 3. Date, Time, Venue, Address & Map Link */}
          <section
            aria-labelledby="studio-details-heading"
            className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm"
          >
            <h2
              id="studio-details-heading"
              className="font-display text-lg font-semibold text-[#16324F]"
            >
              Data, horário, endereço e mapa
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-date"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Data
                </label>
                <input
                  id="edit-date"
                  type="text"
                  value={event.dateLabel}
                  onChange={(e) => updateField("dateLabel", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-time"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Horário
                </label>
                <input
                  id="edit-time"
                  type="text"
                  value={event.timeLabel}
                  onChange={(e) => updateField("timeLabel", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-venue"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Nome do local
                </label>
                <input
                  id="edit-venue"
                  type="text"
                  value={event.venueName}
                  onChange={(e) => updateField("venueName", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-address"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Endereço completo
                </label>
                <input
                  id="edit-address"
                  type="text"
                  value={event.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-map-url"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Link do mapa (Google Maps ou Waze)
                </label>
                <input
                  id="edit-map-url"
                  type="url"
                  value={event.mapUrl}
                  onChange={(e) => updateField("mapUrl", e.target.value)}
                  placeholder="https://www.google.com/maps/..."
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>
            </div>
          </section>

          {/* 4. Photos & Story Section */}
          <section
            aria-labelledby="studio-photos-heading"
            className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="studio-photos-heading"
                  className="font-display text-lg font-semibold text-[#16324F]"
                >
                  Fotos e história do primeiro ano
                </h2>
                <p className="mt-0.5 text-xs text-[#4A6278]">
                  Troque as imagens locais, envie fotos do aparelho ou oculte a história se a família não tiver fotos.
                </p>
              </div>
              <button
                type="button"
                onClick={handleApplyPhotoFreePreset}
                className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
              >
                <ImageOff className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                <span>Simular evento sem fotos</span>
              </button>
            </div>

            {uploadError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[#D95D5B]/30 bg-[#F5DCDA]/60 px-3 py-2 text-xs font-medium text-[#16324F]"
              >
                {uploadError}
              </p>
            ) : null}

            {/* Hero photo controls */}
            <div className="mt-4 rounded-xl border border-[#16324F]/12 bg-white/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#16324F]">
                  Foto protagonista da capa
                </h3>
                {event.heroPhoto.src ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateField("heroPhoto", { ...event.heroPhoto, src: "" })
                    }
                    className="keepsake-focus text-xs font-medium text-[#D95D5B] hover:underline"
                  >
                    Remover foto da capa
                  </button>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select
                  aria-label="Selecionar foto de demonstração para a capa"
                  value={
                    DEMO_PHOTO_PRESETS.some((p) => p.src === event.heroPhoto.src)
                      ? event.heroPhoto.src
                      : ""
                  }
                  onChange={(e) => {
                    const preset = DEMO_PHOTO_PRESETS.find(
                      (p) => p.src === e.target.value
                    );
                    if (preset) {
                      updateField("heroPhoto", {
                        src: preset.src,
                        alt: preset.alt,
                        width: preset.width,
                        height: preset.height,
                      });
                    }
                  }}
                  className="keepsake-focus flex-1 rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                >
                  <option value="">Escolher imagem local de demonstração...</option>
                  {DEMO_PHOTO_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.src}>
                      {preset.label}
                    </option>
                  ))}
                </select>

                <label className="keepsake-focus inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#16324F]/20 bg-[#FAF6EE] px-3 py-2 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enviar foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleLocalFileUpload(e.target.files?.[0], (dataUrl) =>
                        updateField("heroPhoto", {
                          ...event.heroPhoto,
                          src: dataUrl,
                        })
                      )
                    }
                  />
                </label>
              </div>

              <div className="mt-3">
                <label
                  htmlFor="edit-hero-alt"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Texto alternativo da foto da capa
                </label>
                <input
                  id="edit-hero-alt"
                  type="text"
                  value={event.heroPhoto.alt}
                  onChange={(e) =>
                    updateField("heroPhoto", {
                      ...event.heroPhoto,
                      alt: e.target.value,
                    })
                  }
                  className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                />
              </div>
            </div>

            {/* Toggle to hide story when family has no photos */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#16324F]/12 bg-white/80 px-4 py-3">
              <div>
                <p className="font-display text-sm font-semibold text-[#16324F]">
                  Exibir seção de história (3 momentos)
                </p>
                <p className="text-xs text-[#4A6278]">
                  Desative quando a família optar por um convite sem fotos internas.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={event.showStory}
                onClick={() => updateField("showStory", !event.showStory)}
                className={`keepsake-focus inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  event.showStory
                    ? "bg-[#16324F] text-[#FAF6EE]"
                    : "border border-[#16324F]/20 bg-[#F2EADB] text-[#16324F]"
                }`}
              >
                {event.showStory ? (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Visível</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Oculta</span>
                  </>
                )}
              </button>
            </div>

            {/* Three moments editors */}
            {event.showStory ? (
              <div className="mt-4 space-y-4">
                {event.moments.map((moment, idx) => (
                  <div
                    key={moment.id}
                    className="rounded-xl border border-[#16324F]/12 bg-white/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-[#16324F]">
                        Momento {idx + 1}
                      </h3>
                      {moment.photoSrc ? (
                        <button
                          type="button"
                          onClick={() => updateMoment(idx, { photoSrc: "" })}
                          className="keepsake-focus text-xs font-medium text-[#D95D5B] hover:underline"
                        >
                          Remover foto
                        </button>
                      ) : null}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Selecionar foto de demonstração do momento ${idx + 1}`}
                          value={
                            DEMO_PHOTO_PRESETS.some((p) => p.src === moment.photoSrc)
                              ? moment.photoSrc
                              : ""
                          }
                          onChange={(e) => {
                            const preset = DEMO_PHOTO_PRESETS.find(
                              (p) => p.src === e.target.value
                            );
                            if (preset) {
                              updateMoment(idx, {
                                photoSrc: preset.src,
                                photoAlt: preset.alt,
                                width: preset.width,
                                height: preset.height,
                              });
                            }
                          }}
                          className="keepsake-focus flex-1 rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                        >
                          <option value="">Escolher imagem local...</option>
                          {DEMO_PHOTO_PRESETS.map((preset) => (
                            <option key={preset.id} value={preset.src}>
                              {preset.label}
                            </option>
                          ))}
                        </select>

                        <label className="keepsake-focus inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#16324F]/20 bg-[#FAF6EE] px-3 py-2 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Enviar</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) =>
                              handleLocalFileUpload(e.target.files?.[0], (dataUrl) =>
                                updateMoment(idx, { photoSrc: dataUrl })
                              )
                            }
                          />
                        </label>
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-moment-period-${idx}`}
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                        >
                          Título do capítulo
                        </label>
                        <input
                          id={`edit-moment-period-${idx}`}
                          type="text"
                          value={moment.period}
                          onChange={(e) => updateMoment(idx, { period: e.target.value })}
                          className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-moment-caption-${idx}`}
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                        >
                          Legenda
                        </label>
                        <textarea
                          id={`edit-moment-caption-${idx}`}
                          rows={2}
                          value={moment.caption}
                          onChange={(e) => updateMoment(idx, { caption: e.target.value })}
                          className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs leading-relaxed text-[#16324F]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        {/* ================= RIGHT COLUMN: LIVE MOBILE PREVIEW ================= */}
        <aside
          aria-label="Prévia ao vivo do convite"
          className="lg:sticky lg:top-20"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16324F]">
              <Smartphone className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
              <span>Prévia ao vivo</span>
            </div>

            <div
              role="group"
              aria-label="Largura da tela de celular"
              className="hidden items-center rounded-full border border-[#16324F]/15 bg-[#FAF6EE] p-0.5 text-xs sm:inline-flex"
            >
              {([360, 390] as PreviewWidth[]).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setPreviewWidth(w)}
                  aria-pressed={previewWidth === w}
                  className={`keepsake-focus rounded-full px-2.5 py-1 font-medium transition-colors ${
                    previewWidth === w
                      ? "bg-[#16324F] text-[#FAF6EE]"
                      : "text-[#4A6278] hover:text-[#16324F]"
                  }`}
                >
                  {w} px
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <div
              style={{ maxWidth: `${previewWidth}px` }}
              className="w-full transition-[max-width] duration-200"
            >
              <KeepsakeInvitation
                event={event}
                theme={activeTheme}
                rsvpStorageKey="studio-previa-miguel"
                mode="preview"
              />
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
