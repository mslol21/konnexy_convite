import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getThemeById } from "@/data/themes";
import {
  getPublishedEventBySlug,
  resolvePublicGuestToken,
} from "@/lib/db/events-repo";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { ServerRsvpSection } from "@/components/invitation/ServerRsvpSection";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ convite?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);
  if (!event || !event.publishedData) {
    return { title: "Convite não encontrado — Konnexy Convites" };
  }

  return {
    title: `${event.publishedData.childName} ${event.publishedData.celebrationLine} — Konnexy Convites`,
    description: `Convite ilustrado de recordações para ${event.publishedData.childName}.`,
  };
}

export default async function PublishedEventPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { convite: rawToken } = await searchParams;

  const event = await getPublishedEventBySlug(slug);
  if (!event || !event.publishedData || !event.publishedThemeId) {
    notFound();
  }

  const token = typeof rawToken === "string" ? rawToken.trim() : "";
  const tokenWasProvided = token.length > 0;
  const guest = tokenWasProvided
    ? await resolvePublicGuestToken(event.id, token)
    : null;

  const theme = getThemeById(event.publishedThemeId);

  return (
    <main className="min-h-dvh bg-[#EDE5D7] px-3 py-4 sm:px-6 sm:py-8">
      <InvitationRenderer
        templateId={event.templateId}
        event={event.publishedData}
        theme={theme}
        mode="public"
        rsvpSlot={
          <ServerRsvpSection
            slug={event.slug}
            deadlineLabel={event.publishedData.rsvpDeadlineLabel}
            guest={guest}
            tokenWasProvided={tokenWasProvided}
          />
        }
      />
    </main>
  );
}
