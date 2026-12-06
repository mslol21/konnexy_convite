import { NextResponse } from "next/server";
import { getHostSession } from "@/lib/auth";
import { getHostDashboardData } from "@/lib/db/events-repo";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getHostSession();
  if (!session) {
    return NextResponse.json(
      { error: "Faça login com o código do anfitrião para acessar este painel." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  if (session.slug !== slug) {
    return NextResponse.json(
      { error: "Seu acesso de anfitrião é restrito apenas ao seu próprio evento." },
      { status: 403 }
    );
  }

  const dashboard = await getHostDashboardData(session.eventId);
  if (!dashboard || dashboard.event.slug !== slug) {
    return NextResponse.json(
      { error: "Evento não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json(dashboard);
}
