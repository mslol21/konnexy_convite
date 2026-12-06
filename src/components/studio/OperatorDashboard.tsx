"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { getTemplateById, TEMPLATE_LIST } from "@/data/templates";
import type { InvitationTemplateId } from "@/types/invitation";
import type { ProductionEventRecord } from "@/types/production";

interface OperatorDashboardProps {
  operatorEmail: string;
  initialEvents: ProductionEventRecord[];
}

function slugifyClient(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function OperatorDashboard({
  operatorEmail,
  initialEvents,
}: OperatorDashboardProps) {
  const router = useRouter();
  const [events, setEvents] = useState<ProductionEventRecord[]>(initialEvents);
  const [templateId, setTemplateId] = useState<InvitationTemplateId>("miguel-1-aninho");
  const [childName, setChildName] = useState("");
  const [slug, setSlug] = useState("");
  const [celebrationLine, setCelebrationLine] = useState("faz 1 aninho");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBanner, setCreatedBanner] = useState<{
    event: ProductionEventRecord;
    hostAccessCode: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  async function handleCreateEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsCreating(true);

    try {
      const res = await fetch("/api/studio/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          childName,
          slug: slug || slugifyClient(childName),
          celebrationLine,
        }),
      });

      const data = (await res.json()) as {
        event?: ProductionEventRecord;
        hostAccessCode?: string;
        error?: string;
      };

      if (!res.ok || !data.event || !data.hostAccessCode) {
        setError(data.error || "Não foi possível criar o evento.");
        return;
      }

      setEvents((prev) => [data.event!, ...prev]);
      setCreatedBanner({
        event: data.event,
        hostAccessCode: data.hostAccessCode,
      });
      setChildName("");
      setSlug("");
      setCelebrationLine("faz 1 aninho");
    } catch {
      setError("Erro de conexão ao criar o evento.");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/operator/logout", { method: "POST" });
    router.push("/studio/entrar");
    router.refresh();
  }

  async function handleCopyCode(code: string) {
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DC] text-[#16324F]">
      <header className="sticky top-0 z-30 border-b border-[#16324F]/12 bg-[#FAF6EE]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="keepsake-focus font-display text-lg font-bold tracking-tight text-[#16324F]"
            >
              Konnexy Convites
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF6EE]">
              <Sparkles className="h-3 w-3 text-[#F4A39F]" aria-hidden="true" />
              <span>Estúdio de Produção</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-xs text-[#4A6278] sm:inline">
              {operatorEmail}
            </span>
            <Link
              href="/studio/previa"
              className="keepsake-focus rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
            >
              Demo aberta
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* Create new event card */}
        <section className="rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#16324F]">
                Criar novo evento real
              </h1>
              <p className="mt-1 text-sm text-[#4A6278]">
                Escolha a categoria e o modelo abaixo. O evento nasce como rascunho privado até você publicar.
              </p>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#D95D5B]/40 bg-[#F5DCDA]/70 px-4 py-3 text-xs font-medium text-[#16324F]"
            >
              {error}
            </div>
          ) : null}

          {createdBanner ? (
            <div
              role="status"
              className="mt-4 rounded-2xl border border-[#16324F]/20 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D95D5B]">
                    Evento criado como rascunho
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-[#16324F]">
                    {createdBanner.event.draftData.childName}{" "}
                    {createdBanner.event.draftData.celebrationLine} (
                    <code>/convite/{createdBanner.event.slug}</code>)
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#4A6278]">
                    <KeyRound className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                    <span>Código de acesso do anfitrião (salve para entregar à família):</span>
                    <code className="rounded-md bg-[#F2EADB] px-2 py-0.5 font-mono text-sm font-bold text-[#16324F]">
                      {createdBanner.hostAccessCode}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(createdBanner.hostAccessCode)}
                      className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F] hover:bg-[#FAF6EE]"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </p>
                </div>

                <Link
                  href={`/studio/eventos/${createdBanner.event.id}`}
                  className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-4 py-2 text-xs font-semibold text-[#FAF6EE]"
                >
                  <span>Abrir editor do evento</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : null}

          <form
            onSubmit={handleCreateEvent}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="sm:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]">
                Categoria e modelo do convite
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TEMPLATE_LIST.map((tpl) => {
                  const selected = tpl.id === templateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setTemplateId(tpl.id);
                        setCelebrationLine(tpl.defaultData.celebrationLine);
                      }}
                      className={`keepsake-focus rounded-xl border p-3.5 text-left transition-colors ${
                        selected
                          ? "border-[#16324F] bg-white shadow-sm"
                          : "border-[#16324F]/12 bg-[#FFFDF8]/70 hover:bg-white"
                      }`}
                    >
                      <span className="inline-block rounded-full bg-[#F5DCDA]/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#16324F]">
                        {tpl.categoryLabel}
                      </span>
                      <p className="mt-1.5 font-display text-sm font-bold text-[#16324F]">
                        {tpl.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#4A6278]">
                        {tpl.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="new-child-name"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
              >
                {templateId === "casamento-atelier"
                  ? "Nomes do casal"
                  : "Nome da criança / anfitrião"}
              </label>
              <input
                id="new-child-name"
                type="text"
                required
                placeholder={
                  templateId === "casamento-atelier"
                    ? "Ex.: Beatriz & Mateus"
                    : "Ex.: Sofia"
                }
                value={childName}
                onChange={(e) => {
                  const val = e.target.value;
                  setChildName(val);
                  if (!slug) {
                    setSlug(
                      slugifyClient(
                        templateId === "casamento-atelier" ? val : `${val}-1-ano`
                      )
                    );
                  }
                }}
                className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
              />
            </div>

            <div>
              <label
                htmlFor="new-event-slug"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
              >
                Slug único (/convite/...)
              </label>
              <input
                id="new-event-slug"
                type="text"
                required
                placeholder="Ex.: sofia-1-ano"
                value={slug}
                onChange={(e) => setSlug(slugifyClient(e.target.value))}
                className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 font-mono text-sm text-[#16324F]"
              />
            </div>

            <div>
              <label
                htmlFor="new-celebration-line"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
              >
                Subtítulo
              </label>
              <input
                id="new-celebration-line"
                type="text"
                value={celebrationLine}
                onChange={(e) => setCelebrationLine(e.target.value)}
                className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={isCreating}
                className="keepsake-focus inline-flex items-center gap-2 rounded-full bg-[#D95D5B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-65"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Criando evento...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Criar evento ({getTemplateById(templateId).categoryLabel})</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Events list */}
        <section aria-labelledby="events-list-heading" className="space-y-4">
          <h2
            id="events-list-heading"
            className="font-display text-xl font-bold text-[#16324F]"
          >
            Eventos cadastrados ({events.length})
          </h2>

          {events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#16324F]/20 bg-[#FAF6EE]/70 p-8 text-center text-sm text-[#4A6278]">
              Nenhum evento real criado ainda. Use o formulário acima para criar o primeiro evento a partir do modelo Miguel.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {events.map((ev) => (
                <article
                  key={ev.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#16324F]/12 bg-[#FAF6EE] p-5 shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#EFE8DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F]">
                        {getTemplateById(ev.templateId).categoryLabel}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ev.status === "published"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {ev.status === "published"
                          ? `Publicado (v${ev.publishedVersion})`
                          : "Rascunho não publicado"}
                      </span>
                      {ev.status === "published" && ev.hasUnpublishedChanges ? (
                        <span className="inline-flex items-center rounded-full bg-[#F5DCDA] px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F]">
                          Alterações pendentes no rascunho
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-2.5 font-display text-xl font-bold text-[#16324F]">
                      {ev.draftData.childName} {ev.draftData.celebrationLine}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-[#4A6278]">
                      /convite/{ev.slug}
                    </p>
                    <p className="mt-2 text-xs text-[#4A6278]">
                      Data no rascunho: <strong className="text-[#16324F]">{ev.draftData.dateLabel}</strong>
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#16324F]/10 pt-4">
                    <Link
                      href={`/studio/eventos/${ev.id}`}
                      className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-4 py-2 text-xs font-semibold text-[#FAF6EE]"
                    >
                      <span>Editar & Convidados</span>
                    </Link>

                    <Link
                      href={`/studio/eventos/${ev.id}/previa`}
                      className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3 py-2 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Prévia do rascunho</span>
                    </Link>

                    {ev.status === "published" ? (
                      <Link
                        href={`/convite/${ev.slug}`}
                        target="_blank"
                        className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 bg-white px-3 py-2 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
                      >
                        <span>Público</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ) : null}

                    <Link
                      href={`/painel/${ev.slug}`}
                      className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/20 bg-white px-3 py-2 text-xs font-medium text-[#16324F] hover:bg-[#F2EADB]"
                    >
                      <Users className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
                      <span>Painel anfitrião</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
