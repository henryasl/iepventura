import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/guard";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Panel de administración",
    template: "%s | Panel Ventura",
  },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/admin/login");
  if (!profile.active || !["admin", "superadmin"].includes(profile.role)) {
    redirect(profile.role === "demo_parent" ? "/intranet/panel" : "/");
  }

  return <AdminShell profile={profile}>{children}</AdminShell>;
}
