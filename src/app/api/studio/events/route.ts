import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import { createEventFromTemplate, listEvents } from "@/lib/db/events-repo";
import { ConfigurationError } from "@/lib/env-check";
import type { InvitationTemplateId } from "@/types/invitation";

export async function GET() {
  try {
    const session = await getOperatorSession();
    if (!session) {
      return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
    }

    const events = await listEvents();
    return NextResponse.json({ events });
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json(
        { error: err.message, missingVariables: err.missingVariables },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Erro ao consultar eventos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getOperatorSession();
    if (!session) {
      return NextResponse.json({ error: "Acesso restrito ao operador." }, { status: 401 });
    }

    const body = (await request.json()) as {
      slug?: string;
      childName?: string;
      celebrationLine?: string;
      templateId?: InvitationTemplateId;
    };

    const result = await createEventFromTemplate({
      slug: body.slug ?? "",
      childName: body.childName ?? "",
      celebrationLine: body.celebrationLine,
      templateId: body.templateId,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json(
        { error: err.message, missingVariables: err.missingVariables },
        { status: err.statusCode }
      );
    }
    const message =
      err instanceof Error ? err.message : "Não foi possível criar o evento.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
