import type { CSSProperties } from "react";
import type { InvitationTheme, ThemePaletteId } from "@/types/invitation";

export const INVITATION_THEMES: Record<ThemePaletteId, InvitationTheme> = {
  "marfim-goiaba": {
    id: "marfim-goiaba",
    name: "Marfim & Goiaba",
    description: "Papel marfim, azul profundo e detalhes em cor de goiaba.",
    swatches: ["#FAF6EE", "#16324F", "#D95D5B"],
    tokens: {
      paper: "#FAF6EE",
      paperWarm: "#F2EADB",
      paperCard: "#FFFDF8",
      ink: "#16324F",
      inkMuted: "#4A6278",
      accent: "#D95D5B",
      accentSoft: "#F5DCDA",
      accentContrast: "#FFFDF9",
      line: "rgba(22, 50, 79, 0.14)",
      balloonFill: "#D95D5B",
      balloonHighlight: "#F4A39F",
      shadowTint: "rgba(22, 50, 79, 0.12)",
    },
  },
  "areia-oliva": {
    id: "areia-oliva",
    name: "Areia & Oliva",
    description: "Papel areia clara, verde bosque e detalhe em mel queimado.",
    swatches: ["#F8F4EC", "#233D32", "#C97A40"],
    tokens: {
      paper: "#F8F4EC",
      paperWarm: "#EFE7D8",
      paperCard: "#FFFDF9",
      ink: "#233D32",
      inkMuted: "#516B5F",
      accent: "#C97A40",
      accentSoft: "#F3E1D1",
      accentContrast: "#FFFDF9",
      line: "rgba(35, 61, 50, 0.15)",
      balloonFill: "#C97A40",
      balloonHighlight: "#E7B48A",
      shadowTint: "rgba(35, 61, 50, 0.12)",
    },
  },
  "ceu-terracota": {
    id: "ceu-terracota",
    name: "Nuvem & Terracota",
    description: "Papel algodão frio, azul petróleo e acento terracota.",
    swatches: ["#F5F7F8", "#1B3B4B", "#C85A44"],
    tokens: {
      paper: "#F5F7F8",
      paperWarm: "#E8EEF1",
      paperCard: "#FFFFFF",
      ink: "#1B3B4B",
      inkMuted: "#516E7C",
      accent: "#C85A44",
      accentSoft: "#F3DCD6",
      accentContrast: "#FFFFFF",
      line: "rgba(27, 59, 75, 0.14)",
      balloonFill: "#C85A44",
      balloonHighlight: "#E8A294",
      shadowTint: "rgba(27, 59, 75, 0.12)",
    },
  },
  "linho-ameixa": {
    id: "linho-ameixa",
    name: "Linho & Ameixa",
    description: "Papel linho rosado, azul noite e destaque em ameixa suave.",
    swatches: ["#FAF5F2", "#25294A", "#A84A63"],
    tokens: {
      paper: "#FAF5F2",
      paperWarm: "#F1E6E1",
      paperCard: "#FFFDFC",
      ink: "#25294A",
      inkMuted: "#5B607D",
      accent: "#A84A63",
      accentSoft: "#F0D9E0",
      accentContrast: "#FFFDFC",
      line: "rgba(37, 41, 74, 0.14)",
      balloonFill: "#A84A63",
      balloonHighlight: "#D893A5",
      shadowTint: "rgba(37, 41, 74, 0.12)",
    },
  },
  "perola-oliva": {
    id: "perola-oliva",
    name: "Pérola & Oliva",
    description: "Papelaria clássica de casamento: pérola, oliva profundo e ouro fosco.",
    swatches: ["#FBF9F5", "#24372C", "#B08D57"],
    tokens: {
      paper: "#FBF9F5",
      paperWarm: "#F2EDE3",
      paperCard: "#FFFFFF",
      ink: "#24372C",
      inkMuted: "#586B60",
      accent: "#A6824B",
      accentSoft: "#EFE6D6",
      accentContrast: "#FFFFFF",
      line: "rgba(36, 55, 44, 0.14)",
      balloonFill: "#A6824B",
      balloonHighlight: "#D4BA8E",
      shadowTint: "rgba(36, 55, 44, 0.11)",
    },
  },
  "champanhe-borgonha": {
    id: "champanhe-borgonha",
    name: "Champanhe & Borgonha",
    description: "Papel champanhe, vinho borgonha e detalhes em dourado antigo.",
    swatches: ["#FAF6F2", "#4B1E2B", "#B3844E"],
    tokens: {
      paper: "#FAF6F2",
      paperWarm: "#F0E7DF",
      paperCard: "#FFFDFB",
      ink: "#4B1E2B",
      inkMuted: "#744D58",
      accent: "#A87943",
      accentSoft: "#EFE2D3",
      accentContrast: "#FFFDFB",
      line: "rgba(75, 30, 43, 0.14)",
      balloonFill: "#A87943",
      balloonHighlight: "#D6B084",
      shadowTint: "rgba(75, 30, 43, 0.12)",
    },
  },
};

export const THEME_LIST: InvitationTheme[] = Object.values(INVITATION_THEMES);

export const DEFAULT_THEME_ID: ThemePaletteId = "marfim-goiaba";

export function getThemeById(themeId: ThemePaletteId): InvitationTheme {
  return INVITATION_THEMES[themeId] ?? INVITATION_THEMES[DEFAULT_THEME_ID];
}

export function getThemeStyleVars(theme: InvitationTheme): CSSProperties {
  return {
    "--theme-paper": theme.tokens.paper,
    "--theme-paper-warm": theme.tokens.paperWarm,
    "--theme-paper-card": theme.tokens.paperCard,
    "--theme-ink": theme.tokens.ink,
    "--theme-ink-muted": theme.tokens.inkMuted,
    "--theme-accent": theme.tokens.accent,
    "--theme-accent-soft": theme.tokens.accentSoft,
    "--theme-accent-contrast": theme.tokens.accentContrast,
    "--theme-line": theme.tokens.line,
    "--theme-balloon-fill": theme.tokens.balloonFill,
    "--theme-balloon-highlight": theme.tokens.balloonHighlight,
    "--theme-shadow-tint": theme.tokens.shadowTint,
  } as CSSProperties;
}
