"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, KeyRound, Loader2, ShieldAlert } from "lucide-react";

interface HostLoginFormProps {
  slug: string;
  wrongEventSlug?: string | null;
}

export function HostLoginForm({ slug, wrongEventSlug = null }: HostLoginFormProps) {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/host/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, accessCode }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Código de acesso inválido para este evento.");
        return;
      }

      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#EDE5D7] px-4 py-8 text-[#16324F]">
      <section className="keepsake-paper w-full max-w-md rounded-[26px] border border-[#16324F]/15 p-6 shadow-lg sm:p-8">
        <Link
          href="/"
          className="keepsake-focus inline-flex items-center gap-1.5 text-xs font-medium text-[#4A6278] hover:text-[#16324F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Konnexy Convites</span>
        </Link>

        <div className="mt-5 flex items-center gap-2 text-[#D95D5B]">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Painel do anfitrião
          </span>
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#16324F]">
          Acesso restrito ao evento
        </h1>
        <p className="mt-1.5 text-sm text-[#4A6278]">
          Digite o código de acesso fornecido pela Konnexy para acompanhar as confirmações de{" "}
          <code className="rounded bg-[#F2EADB] px-1.5 py-0.5 font-mono text-xs text-[#16324F]">
            /convite/{slug}
          </code>
          .
        </p>

        {wrongEventSlug ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Acesso negado para este evento.
              </p>
              <p className="mt-0.5">
                Sua sessão atual pertence apenas ao evento{" "}
                <strong>{wrongEventSlug}</strong>. Para ver este painel, informe o código de acesso de{" "}
                <strong>{slug}</strong>.
              </p>
            </div>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#D95D5B]/40 bg-[#F5DCDA]/70 px-3.5 py-2.5 text-xs font-medium text-[#16324F]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D5B]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="host-access-code"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#4A6278]"
            >
              Código do anfitrião
            </label>
            <input
              id="host-access-code"
              type="text"
              required
              autoComplete="off"
              placeholder="Ex.: ABCD-2345"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              className="keepsake-focus mt-1.5 w-full rounded-xl border border-[#16324F]/15 bg-white px-3.5 py-3 font-mono text-base tracking-widest text-[#16324F]"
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
                <span>Verificando...</span>
              </>
            ) : (
              <span>Entrar no painel</span>
            )}
          </button>
        </form>
      </section>
    </main>
  );
}
