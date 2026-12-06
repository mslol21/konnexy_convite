import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Heart,
  Lock,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { TEMPLATE_LIST, UPCOMING_CATEGORIES } from "@/data/templates";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-[#EDE5D7] text-[#16324F]">
      <header className="border-b border-[#16324F]/10 bg-[#FAF6EE]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-[#16324F]">
              Konnexy Convites
            </span>
            <span className="rounded-full bg-[#F5DCDA] px-2.5 py-0.5 text-[11px] font-semibold text-[#16324F]">
              Catálogo Editorial
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/studio/previa"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#16324F] hover:bg-[#F2EADB]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
              <span>Prévia aberta (demo)</span>
            </Link>
            <Link
              href="/studio"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-4 py-2 text-xs font-semibold text-[#FAF6EE] hover:opacity-95"
            >
              <Lock className="h-3.5 w-3.5 text-[#F4A39F]" aria-hidden="true" />
              <span>Estúdio Konnexy</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="keepsake-paper relative overflow-hidden rounded-[28px] border border-[#16324F]/15 px-7 py-9 text-center shadow-[0_24px_60px_-28px_rgba(22,50,79,0.18)] sm:px-10 sm:py-11">
          <div
            aria-hidden="true"
            className="book-spine-shadow pointer-events-none absolute inset-y-0 left-0 w-5"
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D95D5B]">
            Convites digitais sob medida
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-[#16324F] sm:text-4xl">
            Papelaria editorial para casamentos, aniversários e celebrações
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#4A6278] sm:text-base">
            Modelos pensados para celular com confirmação de presença individual por
            família, links prontos para WhatsApp e painel do anfitrião.
          </p>
        </section>

        {/* Active Templates Catalog */}
        <section aria-labelledby="catalog-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="catalog-heading"
                className="font-display text-2xl font-bold text-[#16324F]"
              >
                Modelos disponíveis para demonstração
              </h2>
              <p className="mt-1 text-sm text-[#4A6278]">
                Cada demonstração é isolada dos eventos reais criados no estúdio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {TEMPLATE_LIST.map((tpl) => {
              const isWedding = tpl.id === "casamento-atelier";
              return (
                <article
                  key={tpl.id}
                  className="keepsake-paper flex flex-col justify-between rounded-[24px] border border-[#16324F]/15 p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5DCDA]/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16324F]">
                        {isWedding ? (
                          <Heart className="h-3 w-3 text-[#A6824B]" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-3 w-3 text-[#D95D5B]" aria-hidden="true" />
                        )}
                        <span>{tpl.categoryLabel}</span>
                      </span>
                      <span className="text-xs font-medium text-[#4A6278]">
                        Pronto para uso
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold text-[#16324F]">
                      {tpl.shortTitle}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#D95D5B]">
                      {tpl.name}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A6278]">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#16324F]/10 pt-4">
                    <Link
                      href={tpl.demoPath}
                      className="keepsake-focus inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#16324F] px-5 py-3 text-sm font-semibold text-[#FAF6EE] hover:opacity-95"
                    >
                      <BookOpen className="h-4 w-4 text-[#F4A39F]" aria-hidden="true" />
                      <span>Ver convite demo</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Upcoming Categories Roadmap */}
        <section aria-labelledby="upcoming-heading" className="space-y-4">
          <h2
            id="upcoming-heading"
            className="font-display text-xl font-bold text-[#16324F]"
          >
            Próximas categorias da plataforma
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {UPCOMING_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border border-dashed border-[#16324F]/20 bg-[#FAF6EE]/75 p-4"
              >
                <span className="inline-block rounded-full bg-[#EFE8DC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A6278]">
                  Em breve
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-[#16324F]">
                  {cat.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A6278]">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
