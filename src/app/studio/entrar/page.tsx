"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Loader2, Lock } from "lucide-react";

interface ConfigCheckPayload {
  ok: boolean;
  environment: string;
  isRemoteRequired: boolean;
  missingVariables: string[];
  issues: string[];
}

export default function OperatorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("operador@konnexy.com.br");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [configError, setConfigError] = useState<ConfigCheckPayload | null>(null);

  useEffect(() => {
    fetch("/api/health/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: ConfigCheckPayload) => {
        if (data.isRemoteRequired && !data.ok) {
          setConfigError(data);
        }
      })
      .catch(() => undefined);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/operator/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Credenciais inválidas.");
        return;
      }

      router.push("/studio");
      router.refresh();
    } catch {
      setError("Erro de conexão ao tentar entrar.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#EDE5D7] px-4 py-10 text-[#16324F]">
      <section className="keepsake-paper w-full max-w-md rounded-[26px] border border-[#16324F]/15 p-7 shadow-lg sm:p-8">
        <Link
          href="/"
          className="keepsake-focus inline-flex items-center gap-1.5 text-xs font-medium text-[#4A6278] hover:text-[#16324F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Voltar ao início</span>
        </Link>

        <div className="mt-5 flex items-center gap-2 text-[#D95D5B]">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Estúdio Konnexy
          </span>
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#16324F]">
          Acesso do operador
        </h1>
        <p className="mt-1.5 text-sm text-[#4A6278]">
          Entre para criar eventos reais, gerenciar convidados e publicar convites.
        </p>

        {configError ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#D95D5B]/50 bg-[#F5DCDA]/80 p-3.5 text-xs text-[#16324F]"
          >
            <p className="flex items-center gap-1.5 font-semibold text-[#B93836]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Configuração de Preview/Produção incompleta</span>
            </p>
            <p className="mt-1 leading-relaxed">
              Persistência local está bloqueada neste ambiente. Variáveis ausentes ou inválidas:
            </p>
            <p className="mt-1.5 font-mono text-[11px] font-semibold">
              {configError.missingVariables.join(", ")}
            </p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#D95D5B]/40 bg-[#F5DCDA]/70 px-3.5 py-2.5 text-xs font-medium text-[#16324F]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="operator-email"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
            >
              E-mail do operador
            </label>
            <input
              id="operator-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
            />
          </div>

          <div>
            <label
              htmlFor="operator-password"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
            >
              Senha
            </label>
            <input
              id="operator-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-2.5 text-sm text-[#16324F]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="keepsake-focus inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16324F] px-5 py-3 text-sm font-semibold text-[#FAF6EE] transition-opacity hover:opacity-95 disabled:opacity-65"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Entrando...</span>
              </>
            ) : (
              <span>Entrar no estúdio</span>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-[#16324F]/12 pt-4 text-center">
          <Link
            href="/studio/previa"
            className="keepsake-focus text-xs font-medium text-[#4A6278] underline underline-offset-4 hover:text-[#16324F]"
          >
            Ir para a prévia de demonstração aberta (/studio/previa)
          </Link>
        </div>
      </section>
    </main>
  );
}
