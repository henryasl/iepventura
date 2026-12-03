import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentProfile } from "@/lib/auth/guard";
import { DEMO_STUDENTS, DEMO_NOTIFICATIONS, DEMO_GUARDIAN } from "@/data/demo";
import { DEMO_CHILD_COOKIE, resolveActiveStudent } from "@/lib/intranet/active-student";
import { IntranetShell } from "@/components/intranet/intranet-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Intranet de apoderados",
    template: "%s | Intranet Ventura",
  },
  robots: { index: false, follow: false },
};

export default async function IntranetLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.role !== "demo_parent") {
    redirect("/intranet/login");
  }

  const store = await cookies();
  const activeStudent = resolveActiveStudent(store.get(DEMO_CHILD_COOKIE)?.value);

  return (
    <IntranetShell
      guardianName={DEMO_GUARDIAN.name}
      students={DEMO_STUDENTS}
      activeStudent={activeStudent}
      notifications={DEMO_NOTIFICATIONS}
    >
      {children}
    </IntranetShell>
  );
}
