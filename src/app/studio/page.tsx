import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { getOperatorSession } from "@/lib/auth";
import { listEvents } from "@/lib/db/events-repo";
import { inspectRuntimeConfiguration } from "@/lib/env-check";
import { OperatorDashboard } from "@/components/studio/OperatorDashboard";

export const dynamic = "force-dynamic";

export default async function OperatorStudioPage() {
  const config = inspectRuntimeConfiguration();
  if (config.isRemoteRequired && !config.ok) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#EDE5D7] px-4 py-10 text-[#16324F]">
        <section
          role="alert"
          className="keepsake-paper w-full max-w-xl rounded-[26px] border border-[#D95D5B]/40 p-7 shadow-lg sm:p-8"
        >
          <div className="flex items-center gap-2 text-[#D95D5B]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              Erro de configuração ({config.environment})
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#16324F]">
            Persistência remota obrigatória não configurada
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6278]">
            Em ambiente Preview ou Produção na Vercel, eventos reais não podem usar persistência local (PGlite ou disco local). Configure as variáveis abaixo no projeto da Vercel:
          </p>

          <ul className="mt-4 space-y-1.5 rounded-xl border border-[#16324F]/12 bg-white p-4 font-mono text-xs text-[#16324F]">
            {config.missingVariables.map((name) => (
              <li key={name}>• {name}</li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 text-xs text-[#4A6278]">
            {config.issues.map((issue, idx) => (
              <p key={idx}>— {issue}</p>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/convite/miguel"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full bg-[#16324F] px-4 py-2 text-xs font-semibold text-[#FAF6EE]"
            >
              <span>Abrir demonstração (/convite/miguel)</span>
            </Link>
            <Link
              href="/studio/previa"
              className="keepsake-focus inline-flex items-center gap-1.5 rounded-full border border-[#16324F]/20 bg-white px-4 py-2 text-xs font-semibold text-[#16324F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ir para prévia de demonstração</span>
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const session = await getOperatorSession();
  if (!session) {
    redirect("/studio/entrar");
  }

  const events = await listEvents();

  return (
    <OperatorDashboard
      operatorEmail={session.email}
      initialEvents={events}
    />
  );
}
