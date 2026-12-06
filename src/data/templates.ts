import type {
  EventCategoryId,
  InvitationEventData,
  InvitationTemplateId,
  ThemePaletteId,
} from "@/types/invitation";
import { MIGUEL_DEFAULT_EVENT } from "./miguel-event";

export interface TemplateDefinition {
  id: InvitationTemplateId;
  category: EventCategoryId;
  categoryLabel: string;
  name: string;
  shortTitle: string;
  description: string;
  demoPath: string;
  defaultThemeId: ThemePaletteId;
  recommendedThemes: ThemePaletteId[];
  defaultData: InvitationEventData;
}

export const WEDDING_DEFAULT_EVENT: InvitationEventData = {
  slug: "clara-e-lucas",
  childName: "Clara & Lucas",
  celebrationLine: "Vão se casar",
  dateLabel: "Sábado, 17 de outubro de 2026",
  timeLabel: "Cerimônia às 16h30",
  venueName: "Fazenda das Oliveiras",
  address: "Estrada da Serra, km 14 — Itatiba, SP",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Itatiba+Sao+Paulo+Fazenda+das+Oliveiras",
  familyMessage:
    "Com a bênção de nossas famílias, decidimos unir nossos caminhos e celebrar o amor cercados por quem fez parte da nossa história. Será uma alegria imensa viver esse dia ao seu lado.",
  familySignature: "Com carinho, Clara & Lucas",
  rsvpDeadlineLabel: "Pedimos a gentileza de confirmar presença até 25 de setembro.",
  heroPhoto: {
    src: "",
    alt: "Retrato de Clara e Lucas para o convite de casamento",
    width: 900,
    height: 1200,
  },
  showStory: false,
  moments: [
    {
      id: "momento-1",
      period: "Capítulo I · O primeiro encontro",
      caption:
        "Um café sem pressa que se transformou em horas de conversa e no começo de tudo.",
      photoSrc: "",
      photoAlt: "Foto do primeiro encontro do casal",
      width: 1200,
      height: 900,
    },
    {
      id: "momento-2",
      period: "Capítulo II · Nossas viagens",
      caption:
        "Colecionando memórias, estradas e planos para uma vida inteira lado a lado.",
      photoSrc: "",
      photoAlt: "Foto de viagem do casal",
      width: 1200,
      height: 900,
    },
    {
      id: "momento-3",
      period: "Capítulo III · O pedido",
      caption:
        "O sim mais fácil das nossas vidas, sob a luz do fim de tarde.",
      photoSrc: "",
      photoAlt: "Foto do pedido de casamento",
      width: 1200,
      height: 900,
    },
  ],
  weddingDetails: {
    monogram: "C & L",
    ceremonyTitle: "Cerimônia",
    ceremonyTime: "16h30",
    ceremonyVenue: "Capela ao Ar Livre — Fazenda das Oliveiras",
    ceremonyAddress: "Estrada da Serra, km 14 — Itatiba, SP",
    receptionTitle: "Recepção & Jantar",
    receptionTime: "18h30",
    receptionVenue: "Salão do Laranjal (no mesmo local)",
    dressCode:
      "Traje Passeio Completo. Sugerimos sapatos confortáveis para o gramado e tons claros ou terrosos.",
    giftMessage:
      "A sua presença é o nosso maior presente. Caso deseje nos abençoar com um mimo para a nossa casa nova ou lua de mel, deixamos as opções abaixo:",
    giftListUrl: "https://lista.konnexyconvites.com.br/clara-e-lucas",
    giftPixKey: "casamento@claraelucas.com.br",
    giftPixLabel: "Chave Pix · Lua de mel",
  },
};

export const TEMPLATE_REGISTRY: Record<InvitationTemplateId, TemplateDefinition> = {
  "miguel-1-aninho": {
    id: "miguel-1-aninho",
    category: "aniversario-infantil",
    categoryLabel: "Aniversário Infantil",
    name: "Livro de Recordações (1 Aninho)",
    shortTitle: "Miguel faz 1 aninho",
    description:
      "Livro ilustrado com papel marfim, balão desenhado, foto protagonista e linha do tempo de 3 momentos.",
    demoPath: "/convite/miguel",
    defaultThemeId: "marfim-goiaba",
    recommendedThemes: ["marfim-goiaba", "areia-oliva", "ceu-terracota", "linho-ameixa"],
    defaultData: MIGUEL_DEFAULT_EVENT,
  },
  "casamento-atelier": {
    id: "casamento-atelier",
    category: "casamento",
    categoryLabel: "Casamento",
    name: "Atelier Editorial (Casamento)",
    shortTitle: "Clara & Lucas",
    description:
      "Papelaria clássica com monograma gravado, cerimônia e recepção, dress code, lista de presentes com Pix e RSVP.",
    demoPath: "/convite/clara-e-lucas",
    defaultThemeId: "perola-oliva",
    recommendedThemes: ["perola-oliva", "champanhe-borgonha", "areia-oliva", "marfim-goiaba"],
    defaultData: WEDDING_DEFAULT_EVENT,
  },
};

export const TEMPLATE_LIST: TemplateDefinition[] = Object.values(TEMPLATE_REGISTRY);

export const UPCOMING_CATEGORIES: Array<{
  id: EventCategoryId;
  label: string;
  description: string;
}> = [
  {
    id: "aniversario-adulto",
    label: "Aniversário Adulto & 15 Anos",
    description: "Convite editorial noturno com programação, dress code e confirmação rápida.",
  },
  {
    id: "cha-bebe",
    label: "Chá de Bebê & Batizado",
    description: "Papelaria delicada com lista de fraldas/presentes e confirmação por família.",
  },
  {
    id: "eventos",
    label: "Eventos Corporativos & Formaturas",
    description: "Agenda do evento, credenciamento por link individual e painel de presença.",
  },
];

export function getTemplateById(
  templateId: string | null | undefined
): TemplateDefinition {
  if (templateId && templateId in TEMPLATE_REGISTRY) {
    return TEMPLATE_REGISTRY[templateId as InvitationTemplateId];
  }
  return TEMPLATE_REGISTRY["miguel-1-aninho"];
}
