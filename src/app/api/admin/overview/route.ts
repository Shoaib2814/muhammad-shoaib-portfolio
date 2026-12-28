import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const data = await getAdminDashboardData();
  return NextResponse.json(data);
}
