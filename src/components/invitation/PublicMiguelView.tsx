"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { MIGUEL_DEFAULT_EVENT } from "@/data/miguel-event";
import { DEFAULT_THEME_ID, getThemeById } from "@/data/themes";
import { loadStudioDraft } from "@/lib/storage";
import type { InvitationEventData, ThemePaletteId } from "@/types/invitation";
import { KeepsakeInvitation } from "./KeepsakeInvitation";

export function PublicMiguelView() {
  const searchParams = useSearchParams();
  const isDraftMode = searchParams.get("rascunho") === "1";

  const [event, setEvent] = useState<InvitationEventData>(MIGUEL_DEFAULT_EVENT);
  const [themeId, setThemeId] = useState<ThemePaletteId>(DEFAULT_THEME_ID);

  useEffect(() => {
    if (!isDraftMode) {
      setEvent(MIGUEL_DEFAULT_EVENT);
      setThemeId(DEFAULT_THEME_ID);
      return;
    }

    const draft = loadStudioDraft(MIGUEL_DEFAULT_EVENT.slug);
    if (draft) {
      setEvent(draft.event);
      setThemeId(draft.themeId);
    }
  }, [isDraftMode]);

  const theme = getThemeById(themeId);

  return (
    <main className="min-h-dvh bg-[#EDE5D7] px-3 py-4 sm:px-6 sm:py-8">
      {isDraftMode ? (
        <div className="mx-auto mb-3 flex max-w-[430px] items-center justify-between gap-2 rounded-full border border-[#16324F]/15 bg-[#FAF6EE]/95 px-3.5 py-2 text-xs text-[#16324F] shadow-sm">
          <span className="truncate font-medium">
            Prévia local do estúdio (salva neste navegador)
          </span>
          <Link
            href="/studio/previa"
            className="keepsake-focus inline-flex shrink-0 items-center gap-1 rounded-full bg-[#16324F] px-2.5 py-1 text-[11px] font-semibold text-[#FAF6EE]"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>Estúdio</span>
          </Link>
        </div>
      ) : null}

      <KeepsakeInvitation
        event={event}
        theme={theme}
        rsvpStorageKey={isDraftMode ? `${event.slug}-rascunho` : event.slug}
        mode="public"
      />

      {!isDraftMode ? (
        <div className="mx-auto mt-4 flex max-w-[430px] justify-center">
          <Link
            href="/studio/previa"
            className="keepsake-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#4A6278] transition-colors hover:text-[#16324F]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Personalizar no Estúdio Konnexy</span>
          </Link>
        </div>
      ) : null}
    </main>
  );
}
