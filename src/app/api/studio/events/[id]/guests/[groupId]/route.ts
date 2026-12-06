import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import { deleteGuestGroup, getEventById } from "@/lib/db/events-repo";

interface RouteContext {
  params: Promise<{ id: string; groupId: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getOperatorSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
  }

  const { id, groupId } = await context.params;
  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  const deleted = await deleteGuestGroup(event.id, groupId);
  if (!deleted) {
    return NextResponse.json({ error: "Grupo não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
