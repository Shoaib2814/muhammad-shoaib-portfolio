import React from "react";
import { getAdminDashboardData } from "@/lib/portfolio-data";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  return <AdminOverviewClient data={data} />;
}
