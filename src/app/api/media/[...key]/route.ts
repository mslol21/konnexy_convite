import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getLocalUploadsRoot } from "@/lib/object-storage";

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

interface RouteContext {
  params: Promise<{ key: string[] }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { key } = await context.params;
  if (!key || key.length === 0) {
    return NextResponse.json({ error: "Arquivo não encontrado." }, { status: 404 });
  }

  const root = getLocalUploadsRoot();
  const safeRelative = key.join("/");
  if (safeRelative.includes("..") || safeRelative.startsWith("/")) {
    return NextResponse.json({ error: "Caminho inválido." }, { status: 400 });
  }

  const resolvedPath = path.resolve(root, safeRelative);
  if (!resolvedPath.startsWith(root)) {
    return NextResponse.json({ error: "Caminho inválido." }, { status: 400 });
  }

  try {
    const data = await fs.readFile(resolvedPath);
    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = EXT_TO_MIME[ext] ?? "application/octet-stream";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Imagem não encontrada." }, { status: 404 });
  }
}
