"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  LogOut,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import type { GuestGroupRsvpState, HostDashboardData } from "@/types/production";

interface HostDashboardClientProps {
  initialData: HostDashboardData;
}

type FilterTab = "all" | GuestGroupRsvpState;

const STATE_LABEL: Record<GuestGroupRsvpState, string> = {
  awaiting: "Aguardando",
  confirmed: "Confirmado",
  declined: "Não vai",
};

export function HostDashboardClient({ initialData }: HostDashboardClientProps) {
  const router = useRouter();
  const [data, setData] = useState<HostDashboardData>(initialData);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      const res = await fetch(
        `/api/host/${encodeURIComponent(data.event.slug)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const fresh = (await res.json()) as HostDashboardData;
        setData(fresh);
      } else if (res.status === 401 || res.status === 403) {
        router.refresh();
      }
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/host/logout", { method: "POST" });
    router.refresh();
  }

  const filteredGroups = useMemo(() => {
    if (filter === "all") return data.groups;
    return data.groups.filter((g) => g.rsvpState === filter);
  }, [data.groups, filter]);

  return (
    <div className="min-h-dvh bg-[#EDE5D7] px-3 py-4 text-[#16324F] sm:px-6 sm:py-8">
      <main className="mx-auto max-w-lg space-y-5">
        {/* Compact header */}
        <header className="flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D95D5B]">
              Painel do anfitrião
            </p>
            <h1 className="mt-1 break-words font-display text-2xl font-bold leading-tight text-[#16324F]">
              {data.event.childName} {data.event.celebrationLine}
            </h1>
            <p className="mt-0.5 text-xs text-[#4A6278]">
              {data.event.dateLabel} · {data.event.timeLabel}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Atualizar confirmações"
              className="keepsake-focus inline-flex items-center gap-1 rounded-full border border-[#16324F]/15 bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#16324F] shadow-sm hover:bg-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sair do painel"
              className="keepsake-focus inline-flex items-center rounded-full border border-[#16324F]/15 bg-[#FAF6EE] p-2 text-[#4A6278] shadow-sm hover:bg-white hover:text-[#16324F]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Primary Mobile-First Answer #1: Quantas pessoas vêm? */}
        <section
          aria-labelledby="host-totals-heading"
          className="keepsake-paper rounded-[24px] border border-[#16324F]/12 p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="host-totals-heading"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A6278]"
            >
              Quantas pessoas vêm
            </h2>
            <Users className="h-4 w-4 text-[#D95D5B]" aria-hidden="true" />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <p
              data-testid="total-confirmed-people"
              className="font-display text-5xl font-bold leading-none text-[#16324F]"
            >
              {data.summary.totalConfirmedPeople}
            </p>
            <span className="text-sm font-medium text-[#4A6278]">
              {data.summary.totalConfirmedPeople === 1
                ? "pessoa confirmada"
                : "pessoas confirmadas"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#16324F]/12 pt-4">
            <div className="rounded-xl bg-[#FFFDF8] px-3.5 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]">
                Adultos
              </p>
              <p
                data-testid="confirmed-adults"
                className="mt-0.5 font-display text-2xl font-bold text-[#16324F]"
              >
                {data.summary.confirmedAdults}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFFDF8] px-3.5 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6278]">
                Crianças
              </p>
              <p
                data-testid="confirmed-children"
                className="mt-0.5 font-display text-2xl font-bold text-[#16324F]"
              >
                {data.summary.confirmedChildren}
              </p>
            </div>
          </div>
        </section>

        {/* Primary Mobile-First Answer #2: Quem ainda não respondeu? */}
        <section
          aria-labelledby="host-groups-heading"
          className="keepsake-paper rounded-[24px] border border-[#16324F]/12 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="host-groups-heading"
              className="font-display text-lg font-bold text-[#16324F]"
            >
              Grupos convidados ({data.summary.totalGroups})
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>{data.summary.awaitingGroups} aguardando</span>
            </span>
          </div>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Filtrar grupos por estado"
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {(
              [
                { id: "all", label: `Todos (${data.summary.totalGroups})` },
                {
                  id: "awaiting",
                  label: `Aguardando (${data.summary.awaitingGroups})`,
                },
                {
                  id: "confirmed",
                  label: `Confirmado (${data.summary.confirmedGroups})`,
                },
                {
                  id: "declined",
                  label: `Não vai (${data.summary.declinedGroups})`,
                },
              ] as Array<{ id: FilterTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`keepsake-focus rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? "bg-[#16324F] text-[#FAF6EE]"
                    : "border border-[#16324F]/15 bg-[#FFFDF8] text-[#4A6278] hover:text-[#16324F]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Groups list */}
          <div className="mt-4 space-y-2.5">
            {filteredGroups.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#16324F]/15 bg-[#FFFDF8]/70 px-4 py-6 text-center text-xs text-[#4A6278]">
                Nenhum grupo neste filtro.
              </p>
            ) : (
              filteredGroups.map((group) => (
                <article
                  key={group.id}
                  className="rounded-2xl border border-[#16324F]/10 bg-[#FFFDF8] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-base font-semibold text-[#16324F]">
                        {group.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4A6278]">
                        Limite: até {group.maxGuests}{" "}
                        {group.maxGuests === 1 ? "pessoa" : "pessoas"}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        group.rsvpState === "confirmed"
                          ? "bg-emerald-100 text-emerald-900"
                          : group.rsvpState === "declined"
                            ? "bg-rose-100 text-rose-900"
                            : "bg-amber-100 text-amber-950"
                      }`}
                    >
                      {group.rsvpState === "confirmed" ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : group.rsvpState === "declined" ? (
                        <XCircle className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{STATE_LABEL[group.rsvpState]}</span>
                    </span>
                  </div>

                  {group.rsvpState === "confirmed" ? (
                    <p className="mt-2 text-xs font-medium text-[#16324F]">
                      {group.adultsCount}{" "}
                      {group.adultsCount === 1 ? "adulto" : "adultos"}
                      {group.childrenCount > 0
                        ? ` · ${group.childrenCount} ${
                            group.childrenCount === 1 ? "criança" : "crianças"
                          }`
                        : ""}
                    </p>
                  ) : null}

                  {group.note ? (
                    <p className="mt-2 border-l-2 border-[#D95D5B]/50 pl-2.5 text-xs italic text-[#4A6278]">
                      “{group.note}”
                    </p>
                  ) : null}
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
