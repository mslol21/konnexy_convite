import { NextResponse } from "next/server";
import { getOperatorSession } from "@/lib/auth";
import { getEventById, recordMediaAsset } from "@/lib/db/events-repo";
import {
  storeImmutableEventImage,
  validateUploadedImage,
} from "@/lib/object-storage";
import { ConfigurationError } from "@/lib/env-check";
import type { MediaSlot } from "@/types/production";

const VALID_SLOTS = new Set<MediaSlot>([
  "hero",
  "momento-1",
  "momento-2",
  "momento-3",
]);

interface RouteContext {
  params: Promise<{ id: string }>;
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
    const formData = await request.formData();
    const file = formData.get("file");
    const slotRaw = String(formData.get("slot") ?? "hero") as MediaSlot;
    const altText = String(formData.get("altText") ?? "").trim().slice(0, 300);

    if (!VALID_SLOTS.has(slotRaw)) {
      return NextResponse.json({ error: "Posição de imagem inválida." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Selecione um arquivo de imagem para enviar." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validation = validateUploadedImage(buffer, file.type);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: validation.status }
      );
    }

    const stored = await storeImmutableEventImage({
      eventId: event.id,
      slot: slotRaw,
      image: validation.image,
    });

    const asset = await recordMediaAsset({
      eventId: event.id,
      slot: slotRaw,
      objectKey: stored.objectKey,
      publicUrl: stored.publicUrl,
      mimeType: validation.image.mimeType,
      sizeBytes: validation.image.sizeBytes,
      altText,
    });

    return NextResponse.json({ asset, driver: stored.driver }, { status: 201 });
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json(
        { error: err.message, missingVariables: err.missingVariables },
        { status: err.statusCode }
      );
    }
    const message =
      err instanceof Error ? err.message : "Erro ao armazenar a imagem.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
