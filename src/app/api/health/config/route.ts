import { NextResponse } from "next/server";
import { inspectRuntimeConfiguration } from "@/lib/env-check";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = inspectRuntimeConfiguration();
  return NextResponse.json(report, { status: report.ok ? 200 : 503 });
}
