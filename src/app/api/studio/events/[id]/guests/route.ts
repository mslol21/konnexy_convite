import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import {
  createGuestGroup,
  getEventById,
  listGuestGroupsForEvent,
} from "@/lib/db/events-repo";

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
  return NextResponse.json({ guests });
}

export async function POST(request: Request, context: RouteContext) {
  const session = await getOperatorSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
  }

  const { id } = await context.params;
  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as { name?: string; maxGuests?: number };
    const group = await createGuestGroup({
      eventId: event.id,
      name: body.name ?? "",
      maxGuests: Number(body.maxGuests ?? 1),
    });

    return NextResponse.json({ guest: group }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Não foi possível cadastrar o grupo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
