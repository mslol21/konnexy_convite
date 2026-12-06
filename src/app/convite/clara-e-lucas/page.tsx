import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { WEDDING_DEFAULT_EVENT } from "@/data/templates";
import { getThemeById } from "@/data/themes";
import { WeddingInvitation } from "@/components/invitation/WeddingInvitation";

export const metadata: Metadata = {
  title: "Clara & Lucas — Convite de Casamento | Konnexy Convites",
  description:
    "Modelo demonstrativo de convite de casamento editorial com monograma, cerimônia, recepção, dress code, lista de presentes e RSVP.",
};

export default function WeddingDemoPage() {
  return (
    <main className="min-h-dvh bg-[#ECE6DC] px-3 py-4 sm:px-6 sm:py-8">
      <WeddingInvitation
        event={WEDDING_DEFAULT_EVENT}
        theme={getThemeById("perola-oliva")}
        rsvpStorageKey="demo-casamento-clara-e-lucas"
        mode="public"
      />

      <div className="mx-auto mt-4 flex max-w-[430px] justify-center">
        <Link
          href="/"
          className="keepsake-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#586B60] transition-colors hover:text-[#24372C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Voltar ao catálogo Konnexy Convites</span>
        </Link>
      </div>
    </main>
  );
}
