import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import { publishEvent } from "@/lib/db/events-repo";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const session = await getOperatorSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
  }

  const { id } = await context.params;
  const published = await publishEvent(id);
  if (!published) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ event: published });
}
