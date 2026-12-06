"use client";

import React, { useRef, useState } from "react";
import { AlertCircle, Check, Edit3, Loader2, Lock, Trash2, X } from "lucide-react";
import type { RsvpStatus } from "@/types/invitation";
import type { PublicGuestContext, ServerRsvpRecord } from "@/types/production";

interface ServerRsvpSectionProps {
  slug: string;
  deadlineLabel: string;
  guest: PublicGuestContext | null;
  tokenWasProvided: boolean;
  isAuthorizedDraftPreview?: boolean;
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

export function ServerRsvpSection({
  slug,
  deadlineLabel,
  guest,
  tokenWasProvided,
  isAuthorizedDraftPreview = false,
}: ServerRsvpSectionProps) {
  const [savedRsvp, setSavedRsvp] = useState<ServerRsvpRecord | null>(
    guest?.rsvp ?? null
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const [status, setStatus] = useState<RsvpStatus>(
    guest?.rsvp?.status ?? "confirmed"
  );
  const [adultsCount, setAdultsCount] = useState<number>(
    guest?.rsvp?.status === "confirmed"
      ? Math.max(1, guest.rsvp.adultsCount)
      : Math.min(2, guest?.maxGuests ?? 1)
  );
  const [childrenCount, setChildrenCount] = useState<number>(
    guest?.rsvp?.status === "confirmed" ? guest.rsvp.childrenCount : 0
  );
  const [note, setNote] = useState<string>(guest?.rsvp?.note ?? "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  if (isAuthorizedDraftPreview) {
    return (
      <section aria-labelledby={`rsvp-heading-${slug}`} className="pt-8">
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
            Confirmação de presença
          </p>
          <h2
            id={`rsvp-heading-${slug}`}
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
          >
            Prévia autorizada do rascunho
          </h2>
        </div>
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-warm)]/75 px-3.5 py-3 text-xs leading-relaxed text-[var(--theme-ink-muted)]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
          <p>
            Cada família cadastrada no estúdio recebe um link individual para confirmar,
            alterar ou cancelar a presença assim que o evento estiver publicado.
          </p>
        </div>
      </section>
    );
  }

  // Public invitation without an individual guest token
  if (!tokenWasProvided) {
    return (
      <section aria-labelledby={`rsvp-heading-${slug}`} className="pt-8">
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
            Confirmação de presença
          </p>
          <h2
            id={`rsvp-heading-${slug}`}
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
          >
            Confirme pelo seu link individual
          </h2>
          {deadlineLabel.trim() ? (
            <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
              {deadlineLabel}
            </p>
          ) : null}
        </div>
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-warm)]/75 px-3.5 py-3 text-xs leading-relaxed text-[var(--theme-ink-muted)]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
          <p>
            Para manter a lista da festa privativa, a confirmação de presença é feita
            pelo link individual enviado pela família no WhatsApp.
          </p>
        </div>
      </section>
    );
  }

  // Invalid or mismatched token
  if (!guest) {
    return (
      <section aria-labelledby={`rsvp-heading-${slug}`} className="pt-8">
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--theme-accent)]">
            Confirmação de presença
          </p>
          <h2
            id={`rsvp-heading-${slug}`}
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
          >
            Link individual inválido
          </h2>
        </div>
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--theme-accent)]/40 bg-[var(--theme-accent-soft)]/60 px-3.5 py-3 text-xs leading-relaxed text-[var(--theme-ink)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
          <p>
            Este link de confirmação não é válido ou não pertence a este evento. Peça à
            família o link enviado originalmente pelo WhatsApp.
          </p>
        </div>
      </section>
    );
  }

  const maxGuests = guest.maxGuests;
  const totalSelected = status === "confirmed" ? adultsCount + childrenCount : 0;
  const exceedsLimit = status === "confirmed" && totalSelected > maxGuests;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!guest || submitLockRef.current || isSubmitting) return;

    setErrorMessage(null);
    setFeedbackMessage(null);

    if (status === "confirmed") {
      if (adultsCount < 1) {
        setErrorMessage("Informe pelo menos 1 adulto para confirmar presença.");
        return;
      }
      if (adultsCount + childrenCount > maxGuests) {
        setErrorMessage(
          `Este convite permite no máximo ${maxGuests} ${
            maxGuests === 1 ? "pessoa" : "pessoas"
          }.`
        );
        return;
      }
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `/api/rsvp/${encodeURIComponent(slug)}/${encodeURIComponent(guest.token)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            adultsCount: status === "confirmed" ? adultsCount : 0,
            childrenCount: status === "confirmed" ? childrenCount : 0,
            note,
          }),
        }
      );

      const data = (await response.json()) as {
        ok?: boolean;
        rsvp?: ServerRsvpRecord;
        error?: string;
      };

      if (!response.ok || !data.rsvp) {
        setErrorMessage(
          data.error || "Não foi possível salvar sua resposta. Tente novamente."
        );
        return;
      }

      // Show success ONLY after the server confirms persistence
      setSavedRsvp(data.rsvp);
      setIsEditing(false);
      setFeedbackMessage(
        data.rsvp.status === "confirmed"
          ? "Presença confirmada e salva com sucesso!"
          : "Sua resposta foi registrada e salva com sucesso."
      );
    } catch {
      setErrorMessage(
        "Sem conexão com o servidor. Sua resposta ainda não foi salva — tente novamente."
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleStartEdit() {
    if (!savedRsvp) return;
    setStatus(savedRsvp.status);
    setAdultsCount(
      savedRsvp.status === "confirmed"
        ? Math.max(1, savedRsvp.adultsCount)
        : Math.min(2, maxGuests)
    );
    setChildrenCount(
      savedRsvp.status === "confirmed" ? Math.max(0, savedRsvp.childrenCount) : 0
    );
    setNote(savedRsvp.note);
    setErrorMessage(null);
    setFeedbackMessage(null);
    setIsEditing(true);
  }

  async function handleCancelConfirmation() {
    if (!guest || submitLockRef.current || isSubmitting) return;

    setErrorMessage(null);
    setFeedbackMessage(null);
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `/api/rsvp/${encodeURIComponent(slug)}/${encodeURIComponent(guest.token)}`,
        {
          method: "DELETE",
        }
      );

      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) {
        setErrorMessage(
          data.error || "Não foi possível cancelar a confirmação. Tente novamente."
        );
        return;
      }

      setSavedRsvp(null);
      setIsEditing(false);
      setStatus("confirmed");
      setAdultsCount(Math.min(2, maxGuests));
      setChildrenCount(0);
      setNote("");
      setFeedbackMessage(
        "Sua resposta foi desfeita. O convite voltou para “Aguardando” e os participantes foram retirados da contagem."
      );
    } catch {
      setErrorMessage(
        "Sem conexão com o servidor. Não foi possível cancelar agora — tente novamente."
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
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
          className="mt-2 break-words font-display text-2xl font-semibold tracking-tight text-[var(--theme-ink)]"
        >
          Olá, {guest.groupName}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
          Convite válido para até{" "}
          <strong className="font-semibold text-[var(--theme-ink)]">
            {maxGuests} {maxGuests === 1 ? "pessoa" : "pessoas"}
          </strong>
          .
        </p>
        {deadlineLabel.trim() ? (
          <p className="mt-1 text-xs text-[var(--theme-ink-muted)]">
            {deadlineLabel}
          </p>
        ) : null}
      </div>

      {feedbackMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[var(--theme-accent)]/35 bg-[var(--theme-accent-soft)]/55 px-3.5 py-2.5 text-xs font-medium text-[var(--theme-ink)]"
        >
          {feedbackMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--theme-accent)]/50 bg-[var(--theme-accent-soft)]/70 px-3.5 py-2.5 text-xs font-medium text-[var(--theme-ink)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />
          <span>{errorMessage}</span>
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                onClick={() => setStatus("declined")}
                aria-pressed={status === "declined"}
                className={`keepsake-focus flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  status === "declined"
                    ? "border-[var(--theme-ink)] bg-[var(--theme-ink)] text-[var(--theme-paper)]"
                    : "border-[var(--theme-line)] bg-[var(--theme-paper-card)] text-[var(--theme-ink)] hover:bg-[var(--theme-paper-warm)]"
                }`}
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Não vou</span>
              </button>
            </div>
            {status === "declined" ? (
              <p className="mt-2 text-xs leading-relaxed text-[var(--theme-ink-muted)]">
                Avisa a família que vocês não poderão comparecer e marca este convite como{" "}
                <strong className="font-semibold text-[var(--theme-ink)]">Não vai</strong>{" "}
                no painel (0 pessoas na contagem).
              </p>
            ) : null}
          </fieldset>

          {status === "confirmed" ? (
            <div className="space-y-2">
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
                    max={maxGuests}
                    disabled={isSubmitting}
                    value={adultsCount}
                    onChange={(e) =>
                      setAdultsCount(Math.max(1, Number(e.target.value) || 1))
                    }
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
                    max={Math.max(0, maxGuests - 1)}
                    disabled={isSubmitting}
                    value={childrenCount}
                    onChange={(e) =>
                      setChildrenCount(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="keepsake-focus mt-1.5 w-full rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)]"
                  />
                </div>
              </div>
              <p
                className={`text-xs ${
                  exceedsLimit
                    ? "font-semibold text-[var(--theme-accent)]"
                    : "text-[var(--theme-ink-muted)]"
                }`}
              >
                Total selecionado: {totalSelected} de {maxGuests}{" "}
                {maxGuests === 1 ? "pessoa permitida" : "pessoas permitidas"}
              </p>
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
              disabled={isSubmitting}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Alguma restrição alimentar ou mensagem carinhosa?"
              className="keepsake-focus mt-1.5 w-full resize-none rounded-xl border border-[var(--theme-line)] bg-[var(--theme-paper-card)] px-3.5 py-2.5 text-sm text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)]/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={isSubmitting || exceedsLimit}
              className="keepsake-focus inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--theme-accent)] px-5 py-3 text-sm font-semibold text-[var(--theme-accent-contrast)] shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Salvando...</span>
                </>
              ) : (
                <span>{isEditing ? "Salvar alteração" : "Confirmar"}</span>
              )}
            </button>
            {isEditing ? (
              <button
                type="button"
                disabled={isSubmitting}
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
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--theme-ink)]">
              {savedRsvp.status === "confirmed"
                ? "Presença confirmada"
                : "Não vai"}
            </span>
            <p className="mt-2 break-words font-display text-lg font-semibold text-[var(--theme-ink)]">
              {guest.groupName}
            </p>
          </div>

          {savedRsvp.status === "confirmed" ? (
            <p className="mt-1.5 text-sm text-[var(--theme-ink-muted)]">
              {savedRsvp.adultsCount}{" "}
              {savedRsvp.adultsCount === 1 ? "adulto" : "adultos"}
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
            Atualizado em {formatSavedTime(savedRsvp.updatedAt)}.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleStartEdit}
              className="keepsake-focus inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--theme-ink)] px-4 py-2.5 text-xs font-semibold text-[var(--theme-ink)] transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-paper)] disabled:opacity-60"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Alterar resposta</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleCancelConfirmation}
              className="keepsake-focus inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--theme-line)] px-4 py-2.5 text-xs font-medium text-[var(--theme-ink-muted)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)] disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desfazer minha resposta</span>
            </button>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--theme-ink-muted)]">
            “Alterar resposta” permite ajustar pessoas ou avisar “Não vou”. “Desfazer minha resposta” remove o registro e retorna o convite para “Aguardando”.
          </p>
        </div>
      )}
    </section>
  );
}
