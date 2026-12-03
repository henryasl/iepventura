import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Acceso al panel",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ config?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ventura-bg px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image src="/logo.png" alt="" width={64} height={58} className="size-16 rounded-2xl border-2 border-ventura-yellow object-contain" />
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-ventura-purple">
            Panel de administración
          </h1>
          <p className="text-sm text-slate-500">I.E.P. Ventura</p>
        </div>

        <div className="rounded-3xl border border-ventura-border bg-white p-6 shadow-soft sm:p-8">
          {params.error === "inactive" ? (
            <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Tu cuenta está inactiva. Contacta al superadministrador.
            </p>
          ) : null}
          <AdminLoginForm configMissing={params.config === "missing"} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          ¿Eres apoderado?{" "}
          <Link href="/intranet/login" className="font-semibold text-ventura-purple underline">
            Ir a la intranet demo
          </Link>
        </p>
      </div>
    </main>
  );
}
