import { NextResponse } from "next/server";
import {
  cancelRsvpByToken,
  getPublishedEventBySlug,
  resolvePublicGuestToken,
  upsertRsvpByToken,
} from "@/lib/db/events-repo";
import type { RsvpStatus } from "@/types/invitation";

interface RouteContext {
  params: Promise<{ slug: string; token: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug, token } = await context.params;
  const event = await getPublishedEventBySlug(slug);
  if (!event) {
    return NextResponse.json(
      { error: "Convite não publicado ou não encontrado." },
      { status: 404 }
    );
  }

  const guest = await resolvePublicGuestToken(event.id, token);
  if (!guest) {
    return NextResponse.json(
      { error: "Link individual inválido ou não pertence a este evento." },
      { status: 404 }
    );
  }

  return NextResponse.json({ guest });
}

async function handleUpsert(request: Request, context: RouteContext) {
  const { slug, token } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: RsvpStatus;
      adultsCount?: number;
      childrenCount?: number;
      note?: string;
    };

    const result = await upsertRsvpByToken({
      slug,
      token,
      status: body.status ?? "confirmed",
      adultsCount: Number(body.adultsCount ?? 0),
      childrenCount: Number(body.childrenCount ?? 0),
      note: body.note ?? "",
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      );
    }

    return NextResponse.json({
      ok: true,
      rsvp: result.rsvp,
      groupName: result.groupName,
      maxGuests: result.maxGuests,
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível registrar sua resposta." },
      { status: 400 }
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  return handleUpsert(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return handleUpsert(request, context);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { slug, token } = await context.params;
  const result = await cancelRsvpByToken({ slug, token });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.statusCode });
  }
  return NextResponse.json({ ok: true });
}
