"use client";

import React, { useEffect, useState } from "react";
import { Check, Edit3, Info, Trash2, X } from "lucide-react";
import type { LocalRsvpResponse, RsvpStatus } from "@/types/invitation";
import { clearLocalRsvp, loadLocalRsvp, saveLocalRsvp } from "@/lib/storage";

interface RsvpSectionProps {
  slug: string;
  deadlineLabel: string;
  isPreviewMode?: boolean;
}

function formatSavedTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "agora";
  }
}

export function RsvpSection({
  slug,
  deadlineLabel,
  isPreviewMode = false,
}: RsvpSectionProps) {
  const [savedRsvp, setSavedRsvp] = useState<LocalRsvpResponse | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [status, setStatus] = useState<RsvpStatus>("confirmed");
  const [guestName, setGuestName] = useState("");
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const existing = loadLocalRsvp(slug);
    setSavedRsvp(existing);
    if (existing) {
      setStatus(existing.status);
      setGuestName(existing.guestName);
      setAdultsCount(existing.adultsCount);
      setChildrenCount(existing.childrenCount);
      setNote(existing.note);
    }
  }, [slug]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setErrorMessage("Por favor, informe seu nome ou o nome da família.");
      return;
    }

    const payload: LocalRsvpResponse = {
      status,
      guestName: trimmedName,
      adultsCount: status === "confirmed" ? Math.max(1, adultsCount) : 0,
      childrenCount: status === "confirmed" ? Math.max(0, childrenCount) : 0,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    };

    const stored = saveLocalRsvp(slug, payload);
    setSavedRsvp(payload);
    setIsEditing(false);
    setErrorMessage(null);
    setFeedbackMessage(
      stored
        ? "Sua resposta foi salva neste navegador."
        : "Resposta registrada na tela (armazenamento local indisponível)."
    );
  }

  function handleStartEdit() {
    if (!savedRsvp) return;
    setStatus(savedRsvp.status);
    setGuestName(savedRsvp.guestName);
    setAdultsCount(Math.max(1, savedRsvp.adultsCount || 1));
    setChildrenCount(Math.max(0, savedRsvp.childrenCount || 0));
    setNote(savedRsvp.note);
    setIsEditing(true);
    setFeedbackMessage(null);
    setErrorMessage(null);
  }

  function handleCancelResponse() {
    clearLocalRsvp(slug);
    setSavedRsvp(null);
    setIsEditing(false);
    setGuestName("");
    setStatus("confirmed");
    setAdultsCount(2);
    setChildrenCount(0);
    setNote("");
    setErrorMessage(null);
    setFeedbackMessage("Sua resposta foi cancelada e removida deste navegador.");
  }

  const showForm = !savedRsvp || isEditing;

  return (
    <section
      id={`rsvp-${slug}`}
      aria-labelledby={`rsvp-heading-${slug}`}
      className="pt-8"
    >
      <div className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
          Confirmação de presença
        </p>
        <h2
          id={`rsvp-heading-${slug}`}
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
        >
          Vamos celebrar juntos?
        </h2>
        {deadlineLabel.trim() ? (
          <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
            {deadlineLabel}
          </p>
        ) : null}
      </div>

      {/* Explicit notice that RSVP is stored locally in this browser only */}
      <div
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-warm)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--theme-ink-muted)]"
        role="note"
      >
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
        <p>
          {isPreviewMode
            ? "Modo demonstração: a confirmação abaixo fica salva apenas neste navegador para você testar o fluxo."
            : "Modo demonstração: sua resposta fica salva apenas neste navegador e não é enviada a uma lista externa de convidados."}
        </p>
      </div>

      {feedbackMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[var(--theme-accent)]/30 bg-[var(--theme-accent-soft)]/55 px-3.5 py-2.5 text-xs font-medium text-[var(--theme-ink)]"
        >
          {feedbackMessage}
        </div>
      ) : null}

      {showForm ? (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]">
              Sua resposta
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStatus("confirmed")}
                aria-pressed={status === "confirmed"}
                className={`keepsake-focus flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  status === "confirmed"
                    ? "border-[var(--theme-ink)] bg-[var(--theme-ink)] text-[var(--theme-paper)]"
                    : "border-[var(--theme-line)] bg-[var(--theme-paper-card)] text-[var(--theme-ink)] hover:bg-[var(--theme-paper-warm)]"
                }`}
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Vou comparecer</span>
              </button>
              <button
                type="button"
                onClick={() => setStatus("declined")}
                aria-pressed={status === "declined"}
                className={`keepsake-focus flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  status === "declined"
                    ? "border-[var(--theme-ink)] bg-[var(--theme-ink)] text-[var(--theme-paper)]"
                    : "border-[var(--theme-line)] bg-[var(--theme-paper-card)] text-[var(--theme-ink)] hover:bg-[var(--theme-paper-warm)]"
                }`}
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Não poderei ir</span>
              </button>
            </div>
          </fieldset>

          <div>
            <label
              htmlFor={`rsvp-name-${slug}`}
              className="block text-xs font-medium uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]"
            >
              Seu nome ou família
            </label>
            <input
              id={`rsvp-name-${slug}`}
              type="text"
              required
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Ex.: Tia Mariana e Pedro"
              className="keepsake-focus mt-1.5 w-full rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)]/60"
            />
            {errorMessage ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--theme-accent)]">
                {errorMessage}
              </p>
            ) : null}
          </div>

          {status === "confirmed" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`rsvp-adults-${slug}`}
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]"
                >
                  Adultos
                </label>
                <input
                  id={`rsvp-adults-${slug}`}
                  type="number"
                  min={1}
                  max={10}
                  value={adultsCount}
                  onChange={(e) => setAdultsCount(Number(e.target.value) || 1)}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)]"
                />
              </div>
              <div>
                <label
                  htmlFor={`rsvp-children-${slug}`}
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]"
                >
                  Crianças
                </label>
                <input
                  id={`rsvp-children-${slug}`}
                  type="number"
                  min={0}
                  max={10}
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(Math.max(0, Number(e.target.value) || 0))}
                  className="keepsake-focus mt-1.5 w-full rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)]"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor={`rsvp-note-${slug}`}
              className="block text-xs font-medium uppercase tracking-[0.14em] text-[var(--theme-ink-muted)]"
            >
              Recadinho para a família (opcional)
            </label>
            <textarea
              id={`rsvp-note-${slug}`}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Alguma restrição alimentar ou mensagem carinhosa?"
              className="keepsake-focus mt-1.5 w-full resize-none rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)]/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="keepsake-focus flex-1 rounded-full bg-[var(--theme-accent)] px-5 py-3 text-sm font-semibold text-[var(--theme-accent-contrast)] shadow-sm transition-opacity hover:opacity-95"
            >
              {isEditing ? "Salvar alteração" : "Confirmar resposta"}
            </button>
            {isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setErrorMessage(null);
                }}
                className="keepsake-focus rounded-full border border-[var(--theme-line)] bg-transparent px-4 py-3 text-sm font-medium text-[var(--theme-ink)] hover:bg-[var(--theme-paper-warm)]"
              >
                Voltar
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <div className="mt-5 rounded-2xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--theme-ink)]">
                {savedRsvp.status === "confirmed" ? "Presença confirmada" : "Ausência informada"}
              </span>
              <p className="mt-2 break-words font-display text-lg font-semibold text-[var(--theme-ink)]">
                {savedRsvp.guestName}
              </p>
            </div>
          </div>

          {savedRsvp.status === "confirmed" ? (
            <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
              {savedRsvp.adultsCount} {savedRsvp.adultsCount === 1 ? "adulto" : "adultos"}
              {savedRsvp.childrenCount > 0
                ? ` · ${savedRsvp.childrenCount} ${
                    savedRsvp.childrenCount === 1 ? "criança" : "crianças"
                  }`
                : ""}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
              Sentiremos sua falta na comemoração.
            </p>
          )}

          {savedRsvp.note ? (
            <p className="mt-2.5 border-l-2 border-[var(--theme-accent)]/50 pl-3 text-sm italic text-[var(--theme-ink)]">
              “{savedRsvp.note}”
            </p>
          ) : null}

          <p className="mt-3 text-[11px] text-[var(--theme-ink-muted)]">
            Salvo apenas neste navegador em {formatSavedTime(savedRsvp.updatedAt)}.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleStartEdit}
              className="keepsake-focus inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--theme-ink)] px-4 py-2.5 text-xs font-semibold text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-paper)]"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Alterar resposta</span>
            </button>
            <button
              type="button"
              onClick={handleCancelResponse}
              className="keepsake-focus inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--theme-line)] px-4 py-2.5 text-xs font-medium text-[var(--theme-ink-muted)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancelar resposta</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
