import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { isAdmin } from "@/lib/auth";
import { getChatSessions } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const waiting = getChatSessions().filter(
    (c) => c.status === "waiting" || c.status === "live",
  ).length;
  return <AdminShell pendingChats={waiting}>{children}</AdminShell>;
}
