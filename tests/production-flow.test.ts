import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db/client";
import {
  cancelRsvpByToken,
  createEventFromMiguelTemplate,
  createGuestGroup,
  getHostDashboardData,
  getPublishedEventBySlug,
  publishEvent,
  saveEventDraft,
  upsertRsvpByToken,
  verifyHostLogin,
} from "@/lib/db/events-repo";
import { createHostToken, verifyHostToken } from "@/lib/auth";
import {
  inspectRuntimeConfiguration,
  resolvePublicAppBaseUrl,
} from "@/lib/env-check";
import { MAX_IMAGE_BYTES, validateUploadedImage } from "@/lib/object-storage";

describe("Konnexy Convites — Fluxo de Produção (PostgreSQL)", () => {
  beforeAll(async () => {
    process.env.DATABASE_URL = "pglite://memory";
    await resetDbForTests();
    await getDb();
  });

  beforeEach(async () => {
    const db = await getDb();
    await db.exec("TRUNCATE TABLE rsvp_responses, guest_groups, media_assets, events CASCADE;");
  });

  afterAll(async () => {
    await resetDbForTests();
  });

  it("isola a demonstração bloqueando os slugs reservados 'miguel' e 'clara-e-lucas'", async () => {
    await expect(
      createEventFromMiguelTemplate({
        slug: "miguel",
        childName: "Miguel",
      })
    ).rejects.toThrow(/reservado/i);

    await expect(
      createEventFromMiguelTemplate({
        slug: "clara-e-lucas",
        childName: "Clara & Lucas",
        templateId: "casamento-atelier",
      })
    ).rejects.toThrow(/reservado/i);
  });

  it("cria e publica evento de Casamento com monograma, dress code, lista de presentes e paleta própria", async () => {
    const { event: weddingEvent } = await createEventFromMiguelTemplate({
      slug: "beatriz-e-mateus",
      childName: "Beatriz & Mateus",
      templateId: "casamento-atelier",
    });

    expect(weddingEvent.templateId).toBe("casamento-atelier");
    expect(weddingEvent.draftThemeId).toBe("perola-oliva");
    expect(weddingEvent.draftData.weddingDetails?.dressCode).toBeTruthy();
    expect(weddingEvent.draftData.weddingDetails?.giftPixKey).toBeTruthy();

    const published = await publishEvent(weddingEvent.id);
    expect(published?.status).toBe("published");
    expect(published?.publishedThemeId).toBe("perola-oliva");
    expect(published?.publishedData?.childName).toBe("Beatriz & Mateus");
  });

  it("separa rascunho de versão publicada e preserva data publicada após edição de rascunho", async () => {
    const { event: ev1 } = await createEventFromMiguelTemplate({
      slug: "sofia-1-ano",
      childName: "Sofia",
    });

    // Rascunho inédito não aparece como publicado
    expect(await getPublishedEventBySlug("sofia-1-ano")).toBeNull();

    // Publica primeira versão
    const published = await publishEvent(ev1.id);
    expect(published?.status).toBe("published");
    expect(published?.publishedVersion).toBe(1);

    const originalDate = published!.publishedData!.dateLabel;
    const publicViewBefore = await getPublishedEventBySlug("sofia-1-ano");
    expect(publicViewBefore?.publishedData?.dateLabel).toBe(originalDate);

    // Edita data no rascunho sem publicar
    const updatedDraft = await saveEventDraft(
      ev1.id,
      {
        ...published!.draftData,
        dateLabel: "Domingo, 24 de maio de 2026",
      },
      "areia-oliva"
    );
    expect(updatedDraft?.hasUnpublishedChanges).toBe(true);
    expect(updatedDraft?.draftData.dateLabel).toBe("Domingo, 24 de maio de 2026");

    // Convidados continuam vendo a data e paleta publicadas
    const publicViewAfterDraftEdit = await getPublishedEventBySlug("sofia-1-ano");
    expect(publicViewAfterDraftEdit?.publishedData?.dateLabel).toBe(originalDate);
    expect(publicViewAfterDraftEdit?.publishedThemeId).toBe("marfim-goiaba");

    // Após publicar novamente, a nova data vai ao ar
    const republished = await publishEvent(ev1.id);
    expect(republished?.publishedVersion).toBe(2);
    expect(republished?.publishedData?.dateLabel).toBe("Domingo, 24 de maio de 2026");
    expect(republished?.publishedThemeId).toBe("areia-oliva");
  });

  it("valida ciclo completo de RSVP (confirmar 2A+1C, clique duplo, alterar 1A+1C, cancelar) e isolamento entre 2 eventos", async () => {
    const { event: ev1, hostAccessCode: code1 } = await createEventFromMiguelTemplate({
      slug: "sofia-1-ano",
      childName: "Sofia",
    });
    const { event: ev2, hostAccessCode: code2 } = await createEventFromMiguelTemplate({
      slug: "lucas-1-ano",
      childName: "Lucas",
    });

    await publishEvent(ev1.id);
    // Evento 2 permanece como rascunho não publicado
    expect(await getPublishedEventBySlug("lucas-1-ano")).toBeNull();

    const anaGroup = await createGuestGroup({
      eventId: ev1.id,
      name: "Família da Ana",
      maxGuests: 4,
    });
    expect(anaGroup.token.length).toBeGreaterThanOrEqual(32);

    // 1. Confirma 2 adultos + 1 criança -> painel mostra 3 pessoas
    const res1 = await upsertRsvpByToken({
      slug: "sofia-1-ano",
      token: anaGroup.token,
      status: "confirmed",
      adultsCount: 2,
      childrenCount: 1,
      note: "Vamos comemorar!",
    });
    expect(res1.ok).toBe(true);

    // 2. Clique duplo / reenvio idempotente -> mantém exatamente 3 pessoas
    const [dupA, dupB] = await Promise.all([
      upsertRsvpByToken({
        slug: "sofia-1-ano",
        token: anaGroup.token,
        status: "confirmed",
        adultsCount: 2,
        childrenCount: 1,
        note: "Vamos comemorar!",
      }),
      upsertRsvpByToken({
        slug: "sofia-1-ano",
        token: anaGroup.token,
        status: "confirmed",
        adultsCount: 2,
        childrenCount: 1,
        note: "Vamos comemorar!",
      }),
    ]);
    expect(dupA.ok).toBe(true);
    expect(dupB.ok).toBe(true);

    let dashboard = await getHostDashboardData(ev1.id);
    expect(dashboard?.summary.totalConfirmedPeople).toBe(3);
    expect(dashboard?.summary.confirmedAdults).toBe(2);
    expect(dashboard?.summary.confirmedChildren).toBe(1);
    expect(dashboard?.summary.confirmedGroups).toBe(1);
    expect(dashboard?.summary.awaitingGroups).toBe(0);

    // 3. Limite excedido é bloqueado no servidor (maxGuests = 4)
    const overLimit = await upsertRsvpByToken({
      slug: "sofia-1-ano",
      token: anaGroup.token,
      status: "confirmed",
      adultsCount: 3,
      childrenCount: 2,
      note: "",
    });
    expect(overLimit.ok).toBe(false);

    // 4. Altera para 1 adulto + 1 criança -> total cai para 2
    const resUpdated = await upsertRsvpByToken({
      slug: "sofia-1-ano",
      token: anaGroup.token,
      status: "confirmed",
      adultsCount: 1,
      childrenCount: 1,
      note: "Atualizado",
    });
    expect(resUpdated.ok).toBe(true);

    dashboard = await getHostDashboardData(ev1.id);
    expect(dashboard?.summary.totalConfirmedPeople).toBe(2);
    expect(dashboard?.summary.confirmedAdults).toBe(1);
    expect(dashboard?.summary.confirmedChildren).toBe(1);

    // 5. Altera para "Não vou" (declined) -> total cai para 0 e estado vira "declined" (Não vai)
    const resDeclined = await upsertRsvpByToken({
      slug: "sofia-1-ano",
      token: anaGroup.token,
      status: "declined",
      adultsCount: 0,
      childrenCount: 0,
      note: "Não conseguiremos ir",
    });
    expect(resDeclined.ok).toBe(true);

    dashboard = await getHostDashboardData(ev1.id);
    expect(dashboard?.summary.totalConfirmedPeople).toBe(0);
    expect(dashboard?.summary.declinedGroups).toBe(1);
    expect(dashboard?.summary.confirmedGroups).toBe(0);
    expect(dashboard?.summary.awaitingGroups).toBe(0);

    // 6. Desfaz a resposta -> total permanece 0 e grupo volta para "awaiting" (Aguardando)
    const resCancelled = await cancelRsvpByToken({
      slug: "sofia-1-ano",
      token: anaGroup.token,
    });
    expect(resCancelled.ok).toBe(true);

    dashboard = await getHostDashboardData(ev1.id);
    expect(dashboard?.summary.totalConfirmedPeople).toBe(0);
    expect(dashboard?.summary.confirmedAdults).toBe(0);
    expect(dashboard?.summary.confirmedChildren).toBe(0);
    expect(dashboard?.summary.declinedGroups).toBe(0);
    expect(dashboard?.summary.awaitingGroups).toBe(1);

    // 6. Link inválido é rejeitado
    const invalidToken = await upsertRsvpByToken({
      slug: "sofia-1-ano",
      token: "token-invalido-12345678901234567890123456",
      status: "confirmed",
      adultsCount: 1,
      childrenCount: 0,
      note: "",
    });
    expect(invalidToken.ok).toBe(false);

    // 7. Isolamento de autenticação do anfitrião entre Evento 1 e Evento 2
    const host1 = await verifyHostLogin("sofia-1-ano", code1);
    expect(host1?.id).toBe(ev1.id);
    expect(await verifyHostLogin("lucas-1-ano", code1)).toBeNull();
    expect(await verifyHostLogin("sofia-1-ano", code2)).toBeNull();

    const host1Cookie = createHostToken(ev1.id, ev1.slug);
    const verifiedSession = verifyHostToken(host1Cookie);
    expect(verifiedSession?.slug).toBe("sofia-1-ano");
    expect(verifiedSession?.slug).not.toBe(ev2.slug);
  });

  it("valida tipo real (magic bytes) e tamanho máximo no upload de imagens", () => {
    // Fake text disguised as image/jpeg
    const fakeJpeg = Buffer.from("isto nao e uma imagem jpeg real", "utf8");
    const badMime = validateUploadedImage(fakeJpeg, "image/jpeg");
    expect(badMime.ok).toBe(false);

    // Valid PNG header
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const okPng = validateUploadedImage(validPng, "image/png");
    expect(okPng.ok).toBe(true);

    // Oversized image (> 5 MB)
    const oversized = Buffer.alloc(MAX_IMAGE_BYTES + 1, 0);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    const tooLarge = validateUploadedImage(oversized, "image/jpeg");
    expect(tooLarge.ok).toBe(false);
  });

  it("sinaliza erro de configuração na Vercel Preview se tentar usar persistência local e resolve URL de prévia", () => {
    const prevVercel = process.env.VERCEL;
    const prevVercelEnv = process.env.VERCEL_ENV;
    const prevVercelUrl = process.env.VERCEL_URL;
    const prevDb = process.env.DATABASE_URL;
    const prevStorage = process.env.STORAGE_DRIVER;
    const prevAppUrl = process.env.NEXT_PUBLIC_APP_URL;

    try {
      process.env.VERCEL = "1";
      process.env.VERCEL_ENV = "preview";
      process.env.VERCEL_URL = "konnexy-convites-git-homolog.vercel.app";
      process.env.DATABASE_URL = "pglite://./.data/konnexy-pg";
      process.env.STORAGE_DRIVER = "local";
      delete process.env.NEXT_PUBLIC_APP_URL;

      const report = inspectRuntimeConfiguration();
      expect(report.isRemoteRequired).toBe(true);
      expect(report.ok).toBe(false);
      expect(report.missingVariables).toContain("DATABASE_URL");
      expect(report.missingVariables).toContain("BLOB_READ_WRITE_TOKEN");
      expect(report.missingVariables).toContain("OPERATOR_EMAIL");
      expect(report.missingVariables).toContain("SESSION_SECRET");

      // Quando Neon + Vercel Blob + Auth estão configurados, o ambiente Preview passa com ok = true
      process.env.DATABASE_URL = "postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=require";
      process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_token";
      delete process.env.STORAGE_DRIVER;
      process.env.OPERATOR_EMAIL = "operador@konnexy.com.br";
      process.env.OPERATOR_PASSWORD = "senha-segura-homolog";
      process.env.SESSION_SECRET = "segredo-super-aleatorio-com-mais-de-32-caracteres";

      const validReport = inspectRuntimeConfiguration();
      expect(validReport.ok).toBe(true);
      expect(validReport.databaseMode).toBe("postgres");
      expect(validReport.storageMode).toBe("vercel-blob");

      const base = resolvePublicAppBaseUrl();
      expect(base.url).toBe("https://konnexy-convites-git-homolog.vercel.app");
      expect(base.source).toBe("VERCEL_URL");
    } finally {
      delete process.env.BLOB_READ_WRITE_TOKEN;
      delete process.env.OPERATOR_EMAIL;
      delete process.env.OPERATOR_PASSWORD;
      delete process.env.SESSION_SECRET;
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
      if (prevVercelEnv === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = prevVercelEnv;
      if (prevVercelUrl === undefined) delete process.env.VERCEL_URL;
      else process.env.VERCEL_URL = prevVercelUrl;
      if (prevDb === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = prevDb;
      if (prevStorage === undefined) delete process.env.STORAGE_DRIVER;
      else process.env.STORAGE_DRIVER = prevStorage;
      if (prevAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
      else process.env.NEXT_PUBLIC_APP_URL = prevAppUrl;
    }
  });
});
