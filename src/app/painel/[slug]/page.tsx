import React from "react";
import { getHostSession } from "@/lib/auth";
import { getHostDashboardData } from "@/lib/db/events-repo";
import { HostLoginForm } from "@/components/host/HostLoginForm";
import { HostDashboardClient } from "@/components/host/HostDashboardClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function HostDashboardPage({ params }: PageProps) {
  const { slug } = await params;
  const session = await getHostSession();

  if (!session) {
    return <HostLoginForm slug={slug} />;
  }

  // Strictly isolate each host to their own event
  if (session.slug !== slug) {
    return <HostLoginForm slug={slug} wrongEventSlug={session.slug} />;
  }

  const dashboard = await getHostDashboardData(session.eventId);
  if (!dashboard || dashboard.event.slug !== slug) {
    return <HostLoginForm slug={slug} />;
  }

  return <HostDashboardClient initialData={dashboard} />;
}
