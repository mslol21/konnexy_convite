import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import {
  getEventById,
  listGuestGroupsForEvent,
  saveEventDraft,
} from "@/lib/db/events-repo";
import type { InvitationEventData, ThemePaletteId } from "@/types/invitation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getOperatorSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
  }

  const { id } = await context.params;
  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  const guests = await listGuestGroupsForEvent(event.id);
  return NextResponse.json({ event, guests });
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getOperatorSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      draftData?: InvitationEventData;
      draftThemeId?: ThemePaletteId;
    };

    if (!body.draftData || !body.draftThemeId) {
      return NextResponse.json(
        { error: "Informe os dados do rascunho e a paleta do tema." },
        { status: 400 }
      );
    }

    const updated = await saveEventDraft(id, body.draftData, body.draftThemeId);
    if (!updated) {
      return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
    }

    return NextResponse.json({ event: updated });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível salvar o rascunho." },
      { status: 400 }
    );
  }
}
