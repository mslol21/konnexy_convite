import React from "react";
import { notFound, redirect } from "next/navigation";
import { getOperatorSession } from "@/lib/auth";
import { getEventById, listGuestGroupsForEvent } from "@/lib/db/events-repo";
import { resolvePublicAppBaseUrl } from "@/lib/env-check";
import { ProductionEventEditor } from "@/components/studio/ProductionEventEditor";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function StudioEventEditorPage({ params }: PageProps) {
  const session = await getOperatorSession();
  if (!session) {
    redirect("/studio/entrar");
  }

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) {
    notFound();
  }

  const guests = await listGuestGroupsForEvent(event.id);
  const appBaseUrl = resolvePublicAppBaseUrl().url;

  return (
    <ProductionEventEditor
      initialEvent={event}
      initialGuests={guests}
      appBaseUrl={appBaseUrl}
    />
  );
}
