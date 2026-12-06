import type { InvitationEventData } from "@/types/invitation";

export interface DemoPhotoPreset {
  id: string;
  label: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const DEMO_PHOTO_PRESETS: DemoPhotoPreset[] = [
  {
    id: "capa",
    label: "Miguel sorrindo (capa)",
    src: "/images/miguel/miguel-capa.jpg",
    alt: "Miguel sorrindo sentado sobre um tapete claro em uma sala iluminada pelo sol",
    width: 900,
    height: 1200,
  },
  {
    id: "momento-1",
    label: "Primeiros dias",
    src: "/images/miguel/miguel-momento-1.jpg",
    alt: "Mãozinhas do Miguel segurando o dedo de um adulto sobre uma manta de tricô marfim",
    width: 1200,
    height: 900,
  },
  {
    id: "momento-2",
    label: "Brincadeiras no chão",
    src: "/images/miguel/miguel-momento-2.jpg",
    alt: "Miguel rindo sentado no chão de madeira cercado por brinquedos simples de madeira",
    width: 1200,
    height: 900,
  },
  {
    id: "momento-3",
    label: "Primeiros passinhos",
    src: "/images/miguel/miguel-momento-3.jpg",
    alt: "Miguel dando os primeiros passos apoiado em um sofá de linho sob luz natural",
    width: 1200,
    height: 900,
  },
];

export const MIGUEL_DEFAULT_EVENT: InvitationEventData = {
  slug: "miguel",
  childName: "Miguel",
  celebrationLine: "faz 1 aninho",
  dateLabel: "Sábado, 16 de maio de 2026",
  timeLabel: "Das 15h às 19h",
  venueName: "Casa Jardim das Palmeiras",
  address: "Rua dos Ipês, 248 — Jardim Paulista, São Paulo - SP",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+dos+Ipes+248+Jardim+Paulista+Sao+Paulo+SP",
  familyMessage:
    "Há um ano a nossa casa ficou mais barulhenta, mais leve e infinitamente mais feliz. Cada descoberta do Miguel virou uma página preciosa na nossa memória — e queremos celebrar o primeiro capítulo dele cercados por quem mais amamos.",
  familySignature: "Com carinho, Clara e Rafael",
  rsvpDeadlineLabel: "Pedimos a gentileza de confirmar até 8 de maio.",
  heroPhoto: {
    src: "/images/miguel/miguel-capa.jpg",
    alt: "Miguel sorrindo sentado sobre um tapete claro em uma sala iluminada pelo sol",
    width: 900,
    height: 1200,
  },
  showStory: true,
  moments: [
    {
      id: "momento-1",
      period: "Capítulo I · Primeiros dias",
      caption:
        "Mãozinhas que cabiam na palma da nossa mão e já seguravam o nosso coração inteiro.",
      photoSrc: "/images/miguel/miguel-momento-1.jpg",
      photoAlt:
        "Mãozinhas do Miguel segurando o dedo de um adulto sobre uma manta de tricô marfim",
      width: 1200,
      height: 900,
    },
    {
      id: "momento-2",
      period: "Capítulo II · Risada fácil",
      caption:
        "Descobrindo o mundo no tapete da sala, entre blocos de madeira e gargalhadas altas.",
      photoSrc: "/images/miguel/miguel-momento-2.jpg",
      photoAlt:
        "Miguel rindo sentado no chão de madeira cercado por brinquedos simples de madeira",
      width: 1200,
      height: 900,
    },
    {
      id: "momento-3",
      period: "Capítulo III · Primeiros passos",
      caption:
        "Um pé na frente do outro, coragem de sobra e um sorriso que ilumina a casa inteira.",
      photoSrc: "/images/miguel/miguel-momento-3.jpg",
      photoAlt:
        "Miguel dando os primeiros passos apoiado em um sofá de linho sob luz natural",
      width: 1200,
      height: 900,
    },
  ],
};
