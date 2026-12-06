"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ImageOff,
  KeyRound,
  Loader2,
  MessageCircle,
  Palette,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { DEMO_PHOTO_PRESETS } from "@/data/miguel-event";
import { getThemeById, THEME_LIST } from "@/data/themes";
import type {
  InvitationEventData,
  StoryMoment,
  ThemePaletteId,
  WeddingDetails,
} from "@/types/invitation";
import type {
  GuestGroupWithRsvp,
  MediaAssetRecord,
  MediaSlot,
  ProductionEventRecord,
} from "@/types/production";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { ServerRsvpSection } from "@/components/invitation/ServerRsvpSection";

interface ProductionEventEditorProps {
  initialEvent: ProductionEventRecord;
  initialGuests: GuestGroupWithRsvp[];
  appBaseUrl: string;
}

type EditorTab = "content" | "guests" | "publish";
type PreviewWidth = 360 | 390;

interface SlotUploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
  success: string | null;
}

const DEFAULT_UPLOAD_STATE: SlotUploadState = {
  uploading: false,
  progress: 0,
  error: null,
  success: null,
};

export function ProductionEventEditor({
  initialEvent,
  initialGuests,
  appBaseUrl,
}: ProductionEventEditorProps) {
  const [eventRecord, setEventRecord] = useState<ProductionEventRecord>(initialEvent);
  const [draft, setDraft] = useState<InvitationEventData>(initialEvent.draftData);
  const [themeId, setThemeId] = useState<ThemePaletteId>(initialEvent.draftThemeId);
  const [guests, setGuests] = useState<GuestGroupWithRsvp[]>(initialGuests);

  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>(390);

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [uploadStates, setUploadStates] = useState<Record<MediaSlot, SlotUploadState>>({
    hero: DEFAULT_UPLOAD_STATE,
    "momento-1": DEFAULT_UPLOAD_STATE,
    "momento-2": DEFAULT_UPLOAD_STATE,
    "momento-3": DEFAULT_UPLOAD_STATE,
  });

  // Guest group creation state
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupMax, setNewGroupMax] = useState(4);
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [guestError, setGuestError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Host code regeneration
  const [isRegeneratingCode, setIsRegeneratingCode] = useState(false);
  const [latestHostCode, setLatestHostCode] = useState<string | null>(null);

  const activeTheme = getThemeById(themeId);

  const isLocalDirty = useMemo(() => {
    return (
      themeId !== eventRecord.draftThemeId ||
      JSON.stringify(draft) !== JSON.stringify(eventRecord.draftData)
    );
  }, [draft, themeId, eventRecord]);

  const hasUnpublished = eventRecord.hasUnpublishedChanges || isLocalDirty;

  function resolveOrigin(): string {
    if (typeof window !== "undefined" && window.location?.origin) {
      return window.location.origin;
    }
    return appBaseUrl.replace(/\/+$/, "");
  }

  function updateField<K extends keyof InvitationEventData>(
    key: K,
    value: InvitationEventData[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function updateMoment(index: number, patch: Partial<StoryMoment>) {
    setDraft((prev) => ({
      ...prev,
      moments: prev.moments.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  }

  function updateWeddingField<K extends keyof WeddingDetails>(
    key: K,
    value: WeddingDetails[K]
  ) {
    setDraft((prev) => ({
      ...prev,
      weddingDetails: {
        monogram: prev.weddingDetails?.monogram ?? "",
        ceremonyTitle: prev.weddingDetails?.ceremonyTitle ?? "Cerimônia",
        ceremonyTime: prev.weddingDetails?.ceremonyTime ?? "",
        ceremonyVenue: prev.weddingDetails?.ceremonyVenue ?? "",
        ceremonyAddress: prev.weddingDetails?.ceremonyAddress ?? "",
        receptionTitle: prev.weddingDetails?.receptionTitle ?? "Recepção & Jantar",
        receptionTime: prev.weddingDetails?.receptionTime ?? "",
        receptionVenue: prev.weddingDetails?.receptionVenue ?? "",
        dressCode: prev.weddingDetails?.dressCode ?? "",
        giftMessage: prev.weddingDetails?.giftMessage ?? "",
        giftListUrl: prev.weddingDetails?.giftListUrl ?? "",
        giftPixKey: prev.weddingDetails?.giftPixKey ?? "",
        giftPixLabel: prev.weddingDetails?.giftPixLabel ?? "Chave Pix",
        [key]: value,
      },
    }));
  }

  const isWeddingTemplate = eventRecord.templateId === "casamento-atelier";

  async function persistDraftToServer(
    overrideDraft?: InvitationEventData,
    overrideTheme?: ThemePaletteId
  ): Promise<ProductionEventRecord | null> {
    setStatusError(null);
    setStatusMessage(null);
    setIsSaving(true);

    try {
      const res = await fetch(`/api/studio/events/${eventRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftData: overrideDraft ?? draft,
          draftThemeId: overrideTheme ?? themeId,
        }),
      });

      const data = (await res.json()) as {
        event?: ProductionEventRecord;
        error?: string;
      };

      if (!res.ok || !data.event) {
        setStatusError(data.error || "Não foi possível salvar o rascunho.");
        return null;
      }

      setEventRecord(data.event);
      setStatusMessage(
        data.event.status === "published"
          ? "Rascunho salvo! O convite publicado permanece inalterado até você publicar."
          : "Rascunho salvo com sucesso."
      );
      return data.event;
    } catch {
      setStatusError("Erro de conexão ao salvar o rascunho.");
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    setStatusError(null);
    setStatusMessage(null);
    setIsPublishing(true);

    try {
      // Save any pending local draft edits first
      if (isLocalDirty) {
        const saved = await persistDraftToServer();
        if (!saved) {
          return;
        }
      }

      const res = await fetch(`/api/studio/events/${eventRecord.id}/publish`, {
        method: "POST",
      });

      const data = (await res.json()) as {
        event?: ProductionEventRecord;
        error?: string;
      };

      if (!res.ok || !data.event) {
        setStatusError(data.error || "Não foi possível publicar o convite.");
        return;
      }

      setEventRecord(data.event);
      setStatusMessage(
        `Convite publicado com sucesso (versão ${data.event.publishedVersion}) em /convite/${data.event.slug}.`
      );
    } catch {
      setStatusError("Erro de conexão ao publicar.");
    } finally {
      setIsPublishing(false);
    }
  }

  function setSlotUploadState(slot: MediaSlot, patch: Partial<SlotUploadState>) {
    setUploadStates((prev) => ({
      ...prev,
      [slot]: { ...prev[slot], ...patch },
    }));
  }

  function uploadImageWithProgress(
    slot: MediaSlot,
    file: File | undefined,
    altText: string,
    onSuccess: (asset: MediaAssetRecord) => void
  ) {
    if (!file) return;

    setSlotUploadState(slot, {
      uploading: true,
      progress: 5,
      error: null,
      success: null,
    });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("slot", slot);
    formData.append("altText", altText);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/studio/events/${eventRecord.id}/uploads`);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
        setSlotUploadState(slot, { progress: pct });
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}") as {
          asset?: MediaAssetRecord;
          error?: string;
        };

        if (xhr.status >= 200 && xhr.status < 300 && parsed.asset) {
          onSuccess(parsed.asset);
          setSlotUploadState(slot, {
            uploading: false,
            progress: 100,
            error: null,
            success: "Imagem enviada! Salve o rascunho ou publique para aplicar.",
          });
        } else {
          // Keep previous image intact on error
          setSlotUploadState(slot, {
            uploading: false,
            progress: 0,
            error:
              parsed.error ||
              "Falha no envio da imagem. A foto anterior foi mantida.",
            success: null,
          });
        }
      } catch {
        setSlotUploadState(slot, {
          uploading: false,
          progress: 0,
          error: "Resposta inesperada do servidor. A foto anterior foi mantida.",
          success: null,
        });
      }
    };

    xhr.onerror = () => {
      setSlotUploadState(slot, {
        uploading: false,
        progress: 0,
        error: "Erro de rede durante o upload. A foto anterior foi mantida.",
        success: null,
      });
    };

    xhr.send(formData);
  }

  async function handleAddGuestGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGuestError(null);
    setIsAddingGroup(true);

    try {
      const res = await fetch(`/api/studio/events/${eventRecord.id}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newGroupName,
          maxGuests: newGroupMax,
        }),
      });

      const data = (await res.json()) as {
        guest?: GuestGroupWithRsvp;
        error?: string;
      };

      if (!res.ok || !data.guest) {
        setGuestError(data.error || "Não foi possível cadastrar o grupo.");
        return;
      }

      setGuests((prev) => [...prev, data.guest!]);
      setNewGroupName("");
      setNewGroupMax(4);
    } catch {
      setGuestError("Erro de conexão ao cadastrar grupo.");
    } finally {
      setIsAddingGroup(false);
    }
  }

  async function handleDeleteGuestGroup(groupId: string) {
    const res = await fetch(
      `/api/studio/events/${eventRecord.id}/guests/${groupId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setGuests((prev) => prev.filter((g) => g.id !== groupId));
    }
  }

  function buildGuestInviteLink(token: string): string {
    return `${resolveOrigin()}/convite/${eventRecord.slug}?convite=${encodeURIComponent(
      token
    )}`;
  }

  function buildWhatsAppMessage(group: GuestGroupWithRsvp): string {
    const link = buildGuestInviteLink(group.token);
    const displayData = eventRecord.publishedData ?? draft;
    return [
      `Olá, ${group.name}! 🎈`,
      `Temos um convite muito especial: ${displayData.childName} ${displayData.celebrationLine}!`,
      `📅 ${displayData.dateLabel} · ${displayData.timeLabel}`,
      ``,
      `Abra o livro de recordações e confirme sua presença (até ${group.maxGuests} ${
        group.maxGuests === 1 ? "pessoa" : "pessoas"
      }) pelo seu link individual:`,
      link,
    ].join("\n");
  }

  async function copyToClipboard(key: string, text: string) {
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopiedId(key);
    setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2000);
  }

  async function handleRegenerateHostCode() {
    setIsRegeneratingCode(true);
    try {
      const res = await fetch(`/api/studio/events/${eventRecord.id}/host-code`, {
        method: "POST",
      });
      const data = (await res.json()) as { hostAccessCode?: string };
      if (res.ok && data.hostAccessCode) {
        setLatestHostCode(data.hostAccessCode);
      }
    } finally {
      setIsRegeneratingCode(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DC] text-[#16324F]">
      {/* Top sticky action bar */}
      <header className="sticky top-0 z-30 border-b border-[#16324F]/12 bg-[#FAF6EE]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/studio"
              className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/15 bg-white px-2.5 py-1 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eventos</span>
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-[#16324F]">
                {draft.childName || "Evento"} ·{" "}
                <span className="font-mono text-xs font-normal text-[#4A6278]">
                  /convite/{eventRecord.slug}
                </span>
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                eventRecord.status === "published"
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {eventRecord.status === "published"
                ? `Publicado v${eventRecord.publishedVersion}`
                : "Rascunho"}
            </span>
            {hasUnpublished ? (
              <span className="hidden shrink-0 items-center rounded-full bg-[#F5DCDA] px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F] md:inline-flex">
                Alterações não publicadas
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/studio/eventos/${eventRecord.id}/previa`}
              target="_blank"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prévia autorizada</span>
            </Link>

            <button
              type="button"
              disabled={isSaving || isPublishing}
              onClick={() => persistDraftToServer()}
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB] disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Salvar rascunho</span>
            </button>

            <button
              type="button"
              disabled={isPublishing || isSaving}
              onClick={handlePublish}
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#D95D5B] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {isPublishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {eventRecord.status === "published"
                  ? "Publicar alterações"
                  : "Publicar convite"}
              </span>
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="mx-auto flex max-w-7xl items-center gap-1 border-t border-[#16324F]/10 px-4 sm:px-6">
          {(
            [
              { id: "content", label: "Conteúdo, Fotos & Tema" },
              { id: "guests", label: `Convidados & WhatsApp (${guests.length})` },
              { id: "publish", label: "Publicação & Anfitrião" },
            ] as Array<{ id: EditorTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`keepsake-focus border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "border-[#D95D5B] text-[#16324F]"
                  : "border-transparent text-[#4A6278] hover:text-[#16324F]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Feedback banners */}
      {statusMessage || statusError ? (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          {statusMessage ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-950"
            >
              {statusMessage}
            </div>
          ) : null}
          {statusError ? (
            <div
              role="alert"
              className="rounded-xl border border-[#D95D5B]/40 bg-[#F5DCDA]/75 px-4 py-2.5 text-xs font-medium text-[#16324F]"
            >
              {statusError}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= TAB 1: CONTENT, PHOTOS & THEME ================= */}
      {activeTab === "content" ? (
        <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
          <div className="space-y-6">
            {/* Theme palette */}
            <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#16324F]">
                  Paleta do livro ilustrado
                </h2>
              </div>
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

            {/* Name & Message */}
            <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
              <h2 className="font-display text-lg font-semibold text-[#16324F]">
                Nome e mensagem da família
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prod-child-name"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Nome da criança
                  </label>
                  <input
                    id="prod-child-name"
                    type="text"
                    value={draft.childName}
                    onChange={(e) => updateField("childName", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-celebration-line"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Subtítulo da capa
                  </label>
                  <input
                    id="prod-celebration-line"
                    type="text"
                    value={draft.celebrationLine}
                    onChange={(e) => updateField("celebrationLine", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-family-message"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Mensagem da família
                  </label>
                  <textarea
                    id="prod-family-message"
                    rows={4}
                    value={draft.familyMessage}
                    onChange={(e) => updateField("familyMessage", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#16324F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-signature"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Assinatura
                  </label>
                  <input
                    id="prod-signature"
                    type="text"
                    value={draft.familySignature}
                    onChange={(e) => updateField("familySignature", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-deadline"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Aviso de confirmação
                  </label>
                  <input
                    id="prod-deadline"
                    type="text"
                    value={draft.rsvpDeadlineLabel}
                    onChange={(e) => updateField("rsvpDeadlineLabel", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
              </div>
            </section>

            {/* Date, Time, Venue, Address, Map */}
            <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
              <h2 className="font-display text-lg font-semibold text-[#16324F]">
                Data, horário, endereço e mapa
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prod-date"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Data
                  </label>
                  <input
                    id="prod-date"
                    type="text"
                    value={draft.dateLabel}
                    onChange={(e) => updateField("dateLabel", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-time"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Horário
                  </label>
                  <input
                    id="prod-time"
                    type="text"
                    value={draft.timeLabel}
                    onChange={(e) => updateField("timeLabel", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-venue"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Nome do local
                  </label>
                  <input
                    id="prod-venue"
                    type="text"
                    value={draft.venueName}
                    onChange={(e) => updateField("venueName", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-address"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Endereço completo
                  </label>
                  <input
                    id="prod-address"
                    type="text"
                    value={draft.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-map-url"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Link do mapa
                  </label>
                  <input
                    id="prod-map-url"
                    type="url"
                    value={draft.mapUrl}
                    onChange={(e) => updateField("mapUrl", e.target.value)}
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                  />
                </div>
              </div>
            </section>

            {/* Wedding-specific editorial section */}
            {isWeddingTemplate ? (
              <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
                <h2 className="font-display text-lg font-semibold text-[#16324F]">
                  Detalhes do casamento (Monograma, Cerimônia, Dress Code e Presentes)
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="wed-monogram"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Monograma da capa
                    </label>
                    <input
                      id="wed-monogram"
                      type="text"
                      value={draft.weddingDetails?.monogram ?? ""}
                      onChange={(e) => updateWeddingField("monogram", e.target.value)}
                      placeholder="Ex.: C & L"
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wed-ceremony-time"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Horário da cerimônia
                    </label>
                    <input
                      id="wed-ceremony-time"
                      type="text"
                      value={draft.weddingDetails?.ceremonyTime ?? ""}
                      onChange={(e) => updateWeddingField("ceremonyTime", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="wed-ceremony-venue"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Local da cerimônia
                    </label>
                    <input
                      id="wed-ceremony-venue"
                      type="text"
                      value={draft.weddingDetails?.ceremonyVenue ?? ""}
                      onChange={(e) => updateWeddingField("ceremonyVenue", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wed-reception-time"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Horário da recepção
                    </label>
                    <input
                      id="wed-reception-time"
                      type="text"
                      value={draft.weddingDetails?.receptionTime ?? ""}
                      onChange={(e) => updateWeddingField("receptionTime", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wed-reception-venue"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Local da recepção
                    </label>
                    <input
                      id="wed-reception-venue"
                      type="text"
                      value={draft.weddingDetails?.receptionVenue ?? ""}
                      onChange={(e) => updateWeddingField("receptionVenue", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="wed-dress-code"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Dress Code (orientação de traje)
                    </label>
                    <textarea
                      id="wed-dress-code"
                      rows={2}
                      value={draft.weddingDetails?.dressCode ?? ""}
                      onChange={(e) => updateWeddingField("dressCode", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="wed-gift-url"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Link da lista de presentes
                    </label>
                    <input
                      id="wed-gift-url"
                      type="url"
                      value={draft.weddingDetails?.giftListUrl ?? ""}
                      onChange={(e) => updateWeddingField("giftListUrl", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wed-pix-key"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Chave Pix (opcional)
                    </label>
                    <input
                      id="wed-pix-key"
                      type="text"
                      value={draft.weddingDetails?.giftPixKey ?? ""}
                      onChange={(e) => updateWeddingField("giftPixKey", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wed-pix-label"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                    >
                      Rótulo do Pix
                    </label>
                    <input
                      id="wed-pix-label"
                      type="text"
                      value={draft.weddingDetails?.giftPixLabel ?? ""}
                      onChange={(e) => updateWeddingField("giftPixLabel", e.target.value)}
                      className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                    />
                  </div>
                </div>
              </section>
            ) : null}

            {/* Permanent Photos & Story */}
            <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#16324F]">
                    Fotos permanentes e história
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4A6278]">
                    Envie imagens JPG, PNG ou WebP (até 5 MB). Cada envio cria um objeto imutável para preservar a foto publicada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      showStory: false,
                      heroPhoto: { ...prev.heroPhoto, src: "" },
                    }))
                  }
                  className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
                >
                  <ImageOff className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                  <span>Evento sem fotos</span>
                </button>
              </div>

              {/* Hero upload */}
              <div className="mt-4 rounded-xl border border-[#16324F]/12 bg-white/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#16324F]">
                    Foto protagonista da capa
                  </h3>
                  {draft.heroPhoto.src ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateField("heroPhoto", { ...draft.heroPhoto, src: "" })
                      }
                      className="keepsake-focus text-xs font-medium text-[#D95D5B] hover:underline"
                    >
                      Remover foto
                    </button>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Selecionar foto padrão para a capa"
                    value={
                      DEMO_PHOTO_PRESETS.some((p) => p.src === draft.heroPhoto.src)
                        ? draft.heroPhoto.src
                        : ""
                    }
                    onChange={(e) => {
                      const preset = DEMO_PHOTO_PRESETS.find(
                        (p) => p.src === e.target.value
                      );
                      if (preset) {
                        updateField("heroPhoto", {
                          src: preset.src,
                          alt: draft.heroPhoto.alt || preset.alt,
                          width: preset.width,
                          height: preset.height,
                        });
                      }
                    }}
                    className="keepsake-focus flex-1 rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                  >
                    <option value="">Usar imagem do modelo...</option>
                    {DEMO_PHOTO_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.src}>
                        {preset.label}
                      </option>
                    ))}
                  </select>

                  <label className="keepsake-focus inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#16324F]/20 bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB]">
                    <Upload className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                    <span>
                      {uploadStates.hero.uploading ? "Enviando..." : "Enviar foto"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadStates.hero.uploading}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        uploadImageWithProgress(
                          "hero",
                          file,
                          draft.heroPhoto.alt,
                          (asset) => {
                            updateField("heroPhoto", {
                              ...draft.heroPhoto,
                              src: asset.publicUrl,
                            });
                          }
                        );
                      }}
                    />
                  </label>
                </div>

                {uploadStates.hero.uploading ? (
                  <div className="mt-2.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                      <div
                        style={{ width: `${uploadStates.hero.progress}%` }}
                        className="h-full bg-[#D95D5B] transition-all"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#4A6278]">
                      Enviando imagem... {uploadStates.hero.progress}%
                    </p>
                  </div>
                ) : null}

                {uploadStates.hero.error ? (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#D95D5B]">
                    {uploadStates.hero.error}
                  </p>
                ) : null}

                {uploadStates.hero.success ? (
                  <p role="status" className="mt-2 text-xs font-medium text-emerald-800">
                    {uploadStates.hero.success}
                  </p>
                ) : null}

                <div className="mt-3">
                  <label
                    htmlFor="prod-hero-alt"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                  >
                    Texto alternativo (acessibilidade)
                  </label>
                  <input
                    id="prod-hero-alt"
                    type="text"
                    value={draft.heroPhoto.alt}
                    onChange={(e) =>
                      updateField("heroPhoto", {
                        ...draft.heroPhoto,
                        alt: e.target.value,
                      })
                    }
                    className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                  />
                </div>
              </div>

              {/* Story toggle */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#16324F]/12 bg-white/80 px-4 py-3">
                <div>
                  <p className="font-display text-sm font-semibold text-[#16324F]">
                    Exibir seção de história (3 momentos)
                  </p>
                  <p className="text-xs text-[#4A6278]">
                    Desative quando a família não enviar fotos para a história.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.showStory}
                  onClick={() => updateField("showStory", !draft.showStory)}
                  className={`keepsake-focus inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    draft.showStory
                      ? "bg-[#16324F] text-[#FAF6EE]"
                      : "border border-[#16324F]/20 bg-[#F2EADB] text-[#16324F]"
                  }`}
                >
                  {draft.showStory ? (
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

              {/* 3 moments */}
              {draft.showStory ? (
                <div className="mt-4 space-y-4">
                  {draft.moments.map((moment, idx) => {
                    const slot = `momento-${idx + 1}` as MediaSlot;
                    const up = uploadStates[slot] ?? DEFAULT_UPLOAD_STATE;

                    return (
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

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Foto padrão do momento ${idx + 1}`}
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
                                  photoAlt: moment.photoAlt || preset.alt,
                                  width: preset.width,
                                  height: preset.height,
                                });
                              }
                            }}
                            className="keepsake-focus flex-1 rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                          >
                            <option value="">Usar imagem do modelo...</option>
                            {DEMO_PHOTO_PRESETS.map((preset) => (
                              <option key={preset.id} value={preset.src}>
                                {preset.label}
                              </option>
                            ))}
                          </select>

                          <label className="keepsake-focus inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#16324F]/20 bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB]">
                            <Upload className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                            <span>{up.uploading ? "Enviando..." : "Enviar"}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={up.uploading}
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                uploadImageWithProgress(
                                  slot,
                                  file,
                                  moment.photoAlt,
                                  (asset) => {
                                    updateMoment(idx, { photoSrc: asset.publicUrl });
                                  }
                                );
                              }}
                            />
                          </label>
                        </div>

                        {up.uploading ? (
                          <div className="mt-2">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                              <div
                                style={{ width: `${up.progress}%` }}
                                className="h-full bg-[#D95D5B] transition-all"
                              />
                            </div>
                            <p className="mt-1 text-[11px] text-[#4A6278]">
                              Enviando... {up.progress}%
                            </p>
                          </div>
                        ) : null}

                        {up.error ? (
                          <p role="alert" className="mt-2 text-xs font-medium text-[#D95D5B]">
                            {up.error}
                          </p>
                        ) : null}

                        {up.success ? (
                          <p role="status" className="mt-2 text-xs font-medium text-emerald-800">
                            {up.success}
                          </p>
                        ) : null}

                        <div className="mt-3 grid grid-cols-1 gap-2.5">
                          <div>
                            <label
                              htmlFor={`prod-moment-period-${idx}`}
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                            >
                              Título do capítulo
                            </label>
                            <input
                              id={`prod-moment-period-${idx}`}
                              type="text"
                              value={moment.period}
                              onChange={(e) =>
                                updateMoment(idx, { period: e.target.value })
                              }
                              className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`prod-moment-caption-${idx}`}
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                            >
                              Legenda
                            </label>
                            <textarea
                              id={`prod-moment-caption-${idx}`}
                              rows={2}
                              value={moment.caption}
                              onChange={(e) =>
                                updateMoment(idx, { caption: e.target.value })
                              }
                              className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs leading-relaxed text-[#16324F]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`prod-moment-alt-${idx}`}
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]"
                            >
                              Texto alternativo (alt)
                            </label>
                            <input
                              id={`prod-moment-alt-${idx}`}
                              type="text"
                              value={moment.photoAlt}
                              onChange={(e) =>
                                updateMoment(idx, { photoAlt: e.target.value })
                              }
                              className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3 py-2 text-xs text-[#16324F]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </section>
          </div>

          {/* Live Mobile Preview */}
          <aside className="lg:sticky lg:top-28">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16324F]">
                <Smartphone className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
                <span>Prévia do rascunho</span>
              </div>
              <div className="hidden items-center rounded-full border border-[#16324F]/15 bg-[#FAF6EE] p-0.5 text-xs sm:inline-flex">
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
                <InvitationRenderer
                  templateId={eventRecord.templateId}
                  event={draft}
                  theme={activeTheme}
                  mode="preview"
                  rsvpSlot={
                    <ServerRsvpSection
                      slug={eventRecord.slug}
                      deadlineLabel={draft.rsvpDeadlineLabel}
                      guest={null}
                      tokenWasProvided={false}
                      isAuthorizedDraftPreview
                    />
                  }
                />
              </div>
            </div>
          </aside>
        </main>
      ) : null}

      {/* ================= TAB 2: GUEST GROUPS & WHATSAPP ================= */}
      {activeTab === "guests" ? (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
          <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-[#16324F]">
                Cadastrar grupo de convidados
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#4A6278]">
              Cada grupo recebe um token aleatório exclusivo para confirmar, alterar ou cancelar presença em qualquer aparelho.
            </p>

            {guestError ? (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-[#D95D5B]/40 bg-[#F5DCDA]/70 px-3.5 py-2.5 text-xs font-medium text-[#16324F]"
              >
                {guestError}
              </div>
            ) : null}

            <form
              onSubmit={handleAddGuestGroup}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]"
            >
              <div>
                <label
                  htmlFor="guest-group-name"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Nome do grupo / família
                </label>
                <input
                  id="guest-group-name"
                  type="text"
                  required
                  placeholder="Ex.: Família da Ana"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-group-max"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
                >
                  Limite de pessoas
                </label>
                <input
                  id="guest-group-max"
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={newGroupMax}
                  onChange={(e) =>
                    setNewGroupMax(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="keepsake-focus mt-1 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isAddingGroup}
                  className="keepsake-focus inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#16324F] px-5 py-2.5 text-sm font-semibold text-[#FAF6EE] hover:opacity-95 disabled:opacity-60 sm:w-auto"
                >
                  {isAddingGroup ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Adicionar</span>
                </button>
              </div>
            </form>
          </section>

          {eventRecord.status !== "published" ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Este evento ainda está em <strong>rascunho</strong>. Publique o convite antes de enviar os links individuais pelo WhatsApp.
              </p>
            </div>
          ) : null}

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#16324F]">
              Grupos cadastrados ({guests.length})
            </h3>

            {guests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#16324F]/20 bg-[#FAF6EE]/70 p-8 text-center text-sm text-[#4A6278]">
                Nenhum grupo cadastrado ainda. Adicione o primeiro grupo acima.
              </div>
            ) : (
              guests.map((group) => {
                const inviteLink = buildGuestInviteLink(group.token);
                const whatsappText = buildWhatsAppMessage(group);
                return (
                  <article
                    key={group.id}
                    className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-base font-bold text-[#16324F]">
                            {group.name}
                          </h4>
                          <span className="rounded-full bg-[#EFE8DC] px-2.5 py-0.5 text-[11px] font-medium text-[#16324F]">
                            Até {group.maxGuests}{" "}
                            {group.maxGuests === 1 ? "pessoa" : "pessoas"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              group.rsvpState === "confirmed"
                                ? "bg-emerald-100 text-emerald-900"
                                : group.rsvpState === "declined"
                                  ? "bg-rose-100 text-rose-900"
                                  : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {group.rsvpState === "confirmed"
                              ? `Confirmado (${group.rsvp?.adultsCount ?? 0}A + ${
                                  group.rsvp?.childrenCount ?? 0
                                }C)`
                              : group.rsvpState === "declined"
                                ? "Não vai"
                                : "Aguardando"}
                          </span>
                        </div>
                        <p className="mt-1.5 break-all font-mono text-[11px] text-[#4A6278]">
                          {inviteLink}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteGuestGroup(group.id)}
                        aria-label={`Remover ${group.name}`}
                        className="keepsake-focus rounded-full p-1.5 text-[#4A6278] hover:bg-[#F5DCDA]/60 hover:text-[#D95D5B]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(`link-${group.id}`, inviteLink)
                        }
                        className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB]"
                      >
                        {copiedId === `link-${group.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                            <span>Link copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiar link individual</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(`wa-${group.id}`, whatsappText)
                        }
                        className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        {copiedId === `wa-${group.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mensagem copiada</span>
                          </>
                        ) : (
                          <>
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiar mensagem WhatsApp</span>
                          </>
                        )}
                      </button>

                      {eventRecord.status === "published" ? (
                        <a
                          href={`/convite/${eventRecord.slug}?convite=${encodeURIComponent(
                            group.token
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#4A6278] hover:text-[#16324F]"
                        >
                          <span>Abrir link</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      ) : null}

      {/* ================= TAB 3: PUBLICATION & HOST ACCESS ================= */}
      {activeTab === "publish" ? (
        <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
          <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-[#16324F]">
              Endereços deste evento
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl border border-[#16324F]/10 bg-white p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]">
                  URL pública do convite
                </dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <code className="text-xs text-[#16324F]">
                    /convite/{eventRecord.slug}
                  </code>
                  {eventRecord.status === "published" ? (
                    <Link
                      href={`/convite/${eventRecord.slug}`}
                      target="_blank"
                      className="keepsake-focus inline-flex items-center gap-1 rounded-full bg-[#16324F] px-3 py-1 text-xs font-semibold text-[#FAF6EE]"
                    >
                      <span>Abrir público</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="text-xs text-amber-800">
                      Disponível após publicar
                    </span>
                  )}
                </dd>
              </div>

              <div className="rounded-xl border border-[#16324F]/10 bg-white p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]">
                  Prévia autorizada do rascunho (somente operador)
                </dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <code className="text-xs text-[#16324F]">
                    /studio/eventos/{eventRecord.id}/previa
                  </code>
                  <Link
                    href={`/studio/eventos/${eventRecord.id}/previa`}
                    target="_blank"
                    className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 px-3 py-1 text-xs font-semibold text-[#16324F]"
                  >
                    <span>Abrir prévia</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </dd>
              </div>

              <div className="rounded-xl border border-[#16324F]/10 bg-white p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]">
                  Painel do anfitrião (restrito a este evento)
                </dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <code className="text-xs text-[#16324F]">
                    /painel/{eventRecord.slug}
                  </code>
                  <Link
                    href={`/painel/${eventRecord.slug}`}
                    target="_blank"
                    className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 px-3 py-1 text-xs font-semibold text-[#16324F]"
                  >
                    <span>Abrir painel</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-[#16324F]">
                Código de acesso do anfitrião
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#4A6278]">
              Por segurança, o código é armazenado apenas como hash criptográfico. Caso a família perca o código, gere um novo abaixo.
            </p>

            {latestHostCode ? (
              <div
                role="status"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5"
              >
                <div>
                  <p className="text-xs font-medium text-emerald-900">
                    Novo código gerado (entregue à família):
                  </p>
                  <code className="mt-1 block font-mono text-lg font-bold text-[#16324F]">
                    {latestHostCode}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("host-code", latestHostCode)}
                  className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EE]"
                >
                  {copiedId === "host-code" ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar código</span>
                    </>
                  )}
                </button>
              </div>
            ) : null}

            <button
              type="button"
              disabled={isRegeneratingCode}
              onClick={handleRegenerateHostCode}
              className="keepsake-focus mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#16324F] bg-white px-4 py-2 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB] disabled:opacity-60"
            >
              {isRegeneratingCode ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Gerar novo código do anfitrião</span>
            </button>
          </section>
        </main>
      ) : null}
    </div>
  );
}
