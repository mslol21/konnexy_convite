import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Lock, SlidersHorizontal } from "lucide-react";
import { OneWithBalloonIllustration } from "@/components/invitation/BookIllustrations";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#EDE5D7] px-4 py-10">
      <section className="keepsake-paper relative w-full max-w-xl overflow-hidden rounded-[28px] border border-[#16324F]/15 px-7 py-10 text-center shadow-[0_24px_60px_-28px_rgba(22,50,79,0.22)] sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="book-spine-shadow pointer-events-none absolute inset-y-0 left-0 w-5"
        />

        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#D95D5B]">
          Konnexy Convites
        </p>

        <div className="mt-4 flex justify-center">
          <OneWithBalloonIllustration className="h-[108px] w-[118px]" />
        </div>

        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#16324F] sm:text-4xl">
          Convites digitais com alma de livro impresso
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#4A6278] sm:text-base">
          Explore a demonstração aberta do modelo{" "}
          <strong className="font-semibold text-[#16324F]">Miguel faz 1 aninho</strong>{" "}
          ou acesse o estúdio autenticado para criar e publicar eventos reais.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/convite/miguel"
              className="keepsake-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#16324F] px-6 py-3.5 text-sm font-semibold text-[#FAF6EE] shadow-sm transition-opacity hover:opacity-95"
            >
              <BookOpen className="h-4 w-4 text-[#F4A39F]" aria-hidden="true" />
              <span>Abrir convite do Miguel (demo)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/studio/previa"
              className="keepsake-focus inline-flex items-center justify-center gap-2 rounded-full border border-[#16324F]/20 bg-[#FFFDF8] px-6 py-3.5 text-sm font-semibold text-[#16324F] transition-colors hover:bg-[#F2EADB]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
              <span>Prévia aberta (demo)</span>
            </Link>
          </div>

          <div className="pt-1">
            <Link
              href="/studio"
              className="keepsake-focus inline-flex items-center justify-center gap-2 rounded-full border border-[#D95D5B]/40 bg-[#F5DCDA]/50 px-5 py-2.5 text-xs font-semibold text-[#16324F] transition-colors hover:bg-[#F5DCDA]"
            >
              <Lock className="h-3.5 w-3.5 text-[#D95D5B]" aria-hidden="true" />
              <span>Estúdio de Produção (Operador Konnexy)</span>
            </Link>
          </div>
        </div>

        <p className="mt-7 text-xs text-[#4A6278]">
          A demonstração em <code>/convite/miguel</code> permanece isolada dos eventos reais.
        </p>
      </section>
    </main>
  );
}
