import { NextResponse } from "next/server";
import {
  createHostToken,
  getSessionCookieOptions,
  HOST_COOKIE_NAME,
} from "@/lib/auth";
import { verifyHostLogin } from "@/lib/db/events-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string; accessCode?: string };
    const slug = body.slug?.trim() ?? "";
    const accessCode = body.accessCode?.trim() ?? "";

    if (!slug || !accessCode) {
      return NextResponse.json(
        { error: "Informe o endereço do evento e o código de acesso do anfitrião." },
        { status: 400 }
      );
    }

    const event = await verifyHostLogin(slug, accessCode);
    if (!event) {
      return NextResponse.json(
        { error: "Código de acesso inválido para este evento." },
        { status: 401 }
      );
    }

    const token = createHostToken(event.id, event.slug);
    const response = NextResponse.json({
      ok: true,
      slug: event.slug,
      eventId: event.id,
    });
    response.cookies.set(HOST_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Não foi possível validar o acesso do anfitrião." },
      { status: 400 }
    );
  }
}
