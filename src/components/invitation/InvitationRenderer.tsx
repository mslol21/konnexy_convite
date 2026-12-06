"use client";

import React from "react";
import type {
  InvitationEventData,
  InvitationTemplateId,
  InvitationTheme,
} from "@/types/invitation";
import { KeepsakeInvitation } from "./KeepsakeInvitation";
import { WeddingInvitation } from "./WeddingInvitation";

export interface InvitationRendererProps {
  templateId?: string | InvitationTemplateId | null;
  event: InvitationEventData;
  theme: InvitationTheme;
  rsvpStorageKey?: string;
  mode?: "public" | "preview";
  initialOpen?: boolean;
  rsvpSlot?: React.ReactNode;
}

/**
 * Unified template renderer: routes each event to its category-specific editorial
 * invitation component while sharing the same RSVP, theme and accessibility contract.
 */
export function InvitationRenderer({
  templateId,
  event,
  theme,
  rsvpStorageKey,
  mode = "public",
  initialOpen = false,
  rsvpSlot,
}: InvitationRendererProps) {
  if (templateId === "casamento-atelier") {
    return (
      <WeddingInvitation
        event={event}
        theme={theme}
        rsvpStorageKey={rsvpStorageKey}
        mode={mode}
        initialOpen={initialOpen}
        rsvpSlot={rsvpSlot}
      />
    );
  }

  return (
    <KeepsakeInvitation
      event={event}
      theme={theme}
      rsvpStorageKey={rsvpStorageKey}
      mode={mode}
      initialOpen={initialOpen}
      rsvpSlot={rsvpSlot}
    />
  );
}
