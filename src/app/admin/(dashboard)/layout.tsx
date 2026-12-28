import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminPage();
  const unreadMessages = await prisma.contactMessage.count({
    where: { isRead: false },
  });

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
      }}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}
