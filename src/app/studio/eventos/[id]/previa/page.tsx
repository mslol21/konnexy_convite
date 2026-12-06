import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getOperatorSession } from "@/lib/auth";
import { getEventById } from "@/lib/db/events-repo";
import { getThemeById } from "@/data/themes";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { ServerRsvpSection } from "@/components/invitation/ServerRsvpSection";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AuthorizedDraftPreviewPage({ params }: PageProps) {
  const session = await getOperatorSession();
  if (!session) {
    redirect("/studio/entrar");
  }

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) {
    notFound();
  }

  const theme = getThemeById(event.draftThemeId);

  return (
    <main className="min-h-dvh bg-[#EDE5D7] px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto mb-3 flex max-w-[430px] items-center justify-between gap-2 rounded-full border border-[#16324F]/15 bg-[#FAF6EE]/95 px-3.5 py-2 text-xs text-[#16324F] shadow-sm">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#D95D5B]" aria-hidden="true" />
          <span className="truncate">
            Prévia autorizada do rascunho ({event.status === "published" ? "não publicado" : "inédito"})
          </span>
        </span>
        <Link
          href={`/studio/eventos/${event.id}`}
          className="keepsake-focus inline-flex shrink-0 items-center gap-1 rounded-full bg-[#16324F] px-2.5 py-1 text-[11px] font-semibold text-[#FAF6EE]"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          <span>Voltar</span>
        </Link>
      </div>

      <InvitationRenderer
        templateId={event.templateId}
        event={event.draftData}
        theme={theme}
        mode="preview"
        rsvpSlot={
          <ServerRsvpSection
            slug={event.slug}
            deadlineLabel={event.draftData.rsvpDeadlineLabel}
            guest={null}
            tokenWasProvided={false}
            isAuthorizedDraftPreview
          />
        }
      />
    </main>
  );
}
