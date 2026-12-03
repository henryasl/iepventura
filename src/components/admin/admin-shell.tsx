"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  GraduationCap,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings2,
  UserCog,
  Users,
  Wrench,
  X,
} from "lucide-react";
import type { CurrentProfile } from "@/lib/auth/guard";
import { logoutAdminAction } from "@/app/admin/actions/auth";

const mainLinks = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/contenido", label: "Contenido", icon: Settings2 },
  { href: "/admin/noticias", label: "Noticias", icon: Newspaper },
  { href: "/admin/talleres", label: "Talleres", icon: Wrench },
  { href: "/admin/equipo", label: "Equipo", icon: Users },
  { href: "/admin/niveles", label: "Niveles", icon: BookOpen },
  { href: "/admin/faq", label: "Preguntas frecuentes", icon: HelpCircle },
  { href: "/admin/admisiones", label: "Admisiones", icon: Inbox },
  { href: "/admin/mensajes", label: "Mensajes", icon: Mail },
];

export function AdminShell({
  profile,
  children,
}: {
  profile: CurrentProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isSuperadmin = profile.role === "superadmin";

  const links = isSuperadmin
    ? [...mainLinks, { href: "/admin/usuarios", label: "Usuarios", icon: UserCog }]
    : mainLinks;

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-heading font-extrabold text-ventura-purple">
          <GraduationCap aria-hidden className="size-5" /> Panel Ventura
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          className="inline-flex size-10 items-center justify-center rounded-full border border-slate-200"
        >
          {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </header>

      {open ? (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      ) : null}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-slate-100 px-5 py-5">
          <Link href="/admin" className="font-heading text-lg font-extrabold text-ventura-purple">
            VENTURA<span className="text-ventura-yellow">.</span> admin
          </Link>
          <p className="mt-1 truncate text-xs text-slate-500">{profile.email}</p>
        </div>

        <nav aria-label="Menú del panel" className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-ventura-purple text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-ventura-purple"
                }`}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 rounded-xl bg-slate-50 px-3 py-2">
            <p className="truncate text-sm font-bold text-slate-800">{profile.nombre}</p>
            <p className="text-xs text-slate-500">
              {profile.role === "superadmin" ? "Superadministrador" : "Administrador"}
            </p>
          </div>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut aria-hidden className="size-4" /> Cerrar sesión
            </button>
          </form>
          <Link
            href="/"
            className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-500 hover:text-ventura-purple"
          >
            <FileText aria-hidden className="size-3.5" /> Ver web pública
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
