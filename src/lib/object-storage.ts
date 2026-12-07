import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import {
  ConfigurationError,
  isRemotePersistenceRequired,
} from "@/lib/env-check";
import type { MediaSlot } from "@/types/production";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface ValidatedImage {
  buffer: Buffer;
  mimeType: string;
  extension: string;
  sizeBytes: number;
}

/**
 * Inspects file magic bytes to confirm actual image format (not just client Content-Type).
 */
export function detectImageMimeFromBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export function validateUploadedImage(
  buffer: Buffer,
  declaredMime: string
): { ok: true; image: ValidatedImage } | { ok: false; error: string; status: number } {
  if (buffer.length === 0) {
    return { ok: false, error: "O arquivo enviado está vazio.", status: 400 };
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: "A imagem excede o limite de 5 MB. Reduza o tamanho e tente novamente.",
      status: 413,
    };
  }

  const detectedMime = detectImageMimeFromBytes(buffer);
  if (!detectedMime || !ALLOWED_IMAGE_MIMES.has(detectedMime)) {
    return {
      ok: false,
      error: "Formato não suportado. Envie uma imagem JPG, PNG ou WebP válida.",
      status: 400,
    };
  }

  if (declaredMime && !ALLOWED_IMAGE_MIMES.has(declaredMime)) {
    return {
      ok: false,
      error: "Tipo de arquivo inválido. Use apenas JPG, PNG ou WebP.",
      status: 400,
    };
  }

  return {
    ok: true,
    image: {
      buffer,
      mimeType: detectedMime,
      extension: MIME_TO_EXT[detectedMime] ?? "jpg",
      sizeBytes: buffer.length,
    },
  };
}

export function getStorageDriver(): "vercel-blob" | "s3" | "local" {
  const driver = process.env.STORAGE_DRIVER?.trim().toLowerCase() || "";
  const hasVercelBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());

  if ((driver === "vercel-blob" || !driver) && hasVercelBlobToken) {
    return "vercel-blob";
  }

  if (isRemotePersistenceRequired()) {
    if (driver === "s3") {
      const missing: string[] = [];
      if (!process.env.S3_BUCKET?.trim()) missing.push("S3_BUCKET");
      if (!process.env.S3_ACCESS_KEY_ID?.trim()) missing.push("S3_ACCESS_KEY_ID");
      if (!process.env.S3_SECRET_ACCESS_KEY?.trim()) missing.push("S3_SECRET_ACCESS_KEY");
      if (!process.env.S3_PUBLIC_URL?.trim()) missing.push("S3_PUBLIC_URL");

      if (missing.length > 0) {
        throw new ConfigurationError(
          `Configuração S3/R2 incompleta na Vercel. Defina: ${missing.join(", ")}.`,
          missing,
          503
        );
      }
      return "s3";
    }

    throw new ConfigurationError(
      'Armazenamento local não é permitido na Vercel (Preview/Produção). Conecte o Vercel Blob (BLOB_READ_WRITE_TOKEN) ou configure STORAGE_DRIVER="s3".',
      ["BLOB_READ_WRITE_TOKEN"],
      503
    );
  }

  if (driver === "s3" && process.env.S3_BUCKET) {
    return "s3";
  }
  return "local";
}

export function getLocalUploadsRoot(): string {
  return path.resolve(process.cwd(), ".data", "uploads");
}

/**
 * Uploads an immutable image object using a fresh UUID key so replacing a photo
 * in a draft NEVER overwrites or breaks the image referenced by a published invitation.
 */
export async function storeImmutableEventImage(params: {
  eventId: string;
  slot: MediaSlot;
  image: ValidatedImage;
}): Promise<{ objectKey: string; publicUrl: string; driver: "vercel-blob" | "s3" | "local" }> {
  const uniqueId = crypto.randomUUID();
  const objectKey = `events/${params.eventId}/${params.slot}/${uniqueId}.${params.image.extension}`;
  const driver = getStorageDriver();

  if (driver === "vercel-blob") {
    const blob = await put(objectKey, params.image.buffer, {
      access: "public",
      contentType: params.image.mimeType,
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
    });

    return {
      objectKey,
      publicUrl: blob.url,
      driver: "vercel-blob",
    };
  }

  if (driver === "s3") {
    const bucket = process.env.S3_BUCKET!.trim();
    const region = process.env.S3_REGION?.trim() || "auto";
    const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
    const publicBaseUrl = process.env.S3_PUBLIC_URL?.trim().replace(/\/+$/, "");

    if (!accessKeyId || !secretAccessKey || !publicBaseUrl) {
      throw new Error(
        "Configuração S3 incompleta: defina S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY e S3_PUBLIC_URL."
      );
    }

    const client = new S3Client({
      region,
      endpoint,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: Boolean(endpoint),
    });

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: params.image.buffer,
        ContentType: params.image.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    return {
      objectKey,
      publicUrl: `${publicBaseUrl}/${objectKey}`,
      driver: "s3",
    };
  }

  // Local immutable object store fallback
  const fullPath = path.resolve(getLocalUploadsRoot(), objectKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, params.image.buffer);

  return {
    objectKey,
    publicUrl: `/api/media/${objectKey}`,
    driver: "local",
  };
}
