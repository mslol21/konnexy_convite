import React, { Suspense } from "react";
import type { Metadata } from "next";
import { MIGUEL_DEFAULT_EVENT } from "@/data/miguel-event";
import { DEFAULT_THEME_ID, getThemeById } from "@/data/themes";
import { KeepsakeInvitation } from "@/components/invitation/KeepsakeInvitation";
import { PublicMiguelView } from "@/components/invitation/PublicMiguelView";

export const metadata: Metadata = {
  title: "Miguel faz 1 aninho — Konnexy Convites",
  description:
    "Convite ilustrado de recordações para comemorar o primeiro aninho do Miguel.",
};

export default function MiguelInvitationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh bg-[#EDE5D7] px-3 py-4 sm:px-6 sm:py-8">
          <KeepsakeInvitation
            event={MIGUEL_DEFAULT_EVENT}
            theme={getThemeById(DEFAULT_THEME_ID)}
            mode="public"
          />
        </main>
      }
    >
      <PublicMiguelView />
    </Suspense>
  );
}
