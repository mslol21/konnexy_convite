import React from "react";
import type { Metadata } from "next";
import { PreviewStudio } from "@/components/studio/PreviewStudio";

export const metadata: Metadata = {
  title: "Estúdio de Prévia — Konnexy Convites",
  description:
    "Personalize textos, fotos, legendas, endereço e paleta do convite em modo demonstração.",
};

export default function StudioPreviewPage() {
  return <PreviewStudio />;
}
