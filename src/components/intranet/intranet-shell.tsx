"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  UserCog,
  UserRound,
  X,
} from "lucide-react";
import type { DemoNotification, Student } from "@/types/intranet";
import { logoutParentAction, selectChildAction } from "@/app/intranet/actions/auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/intranet/panel", label: "Panel principal", icon: LayoutDashboard },
  { href: "/intranet/estudiante", label: "Estudiante", icon: UserRound },
  { href: "/intranet/cursos", label: "Cursos", icon: BookOpen },
  { href: "/intranet/asistencia", label: "Asistencia", icon: CalendarCheck },
  { href: "/intranet/horario", label: "Horario", icon: CalendarDays },
  { href: "/intranet/observaciones", label: "Observaciones", icon: MessageSquare },
  { href: "/intranet/recursos", label: "Recursos", icon: FolderOpen },
  { href: "/intranet/perfil", label: "Mi perfil", icon: UserCog },
];

const bottomLinks = [
  { href: "/intranet/panel", label: "Panel", icon: LayoutDashboard },
  { href: "/intranet/cursos", label: "Cursos", icon: BookOpen },
  { href: "/intranet/asistencia", label: "Asistencia", icon: CalendarCheck },
  { href: "/intranet/horario", label: "Horario", icon: CalendarDays },
  { href: "/intranet/perfil", label: "Perfil", icon: UserCog },
];

export function IntranetShell({
  guardianName,
  students,
  activeStudent,
  notifications,
  children,
}: {
  guardianName: string;
  students: Student[];
  activeStudent: Student;
  notifications: DemoNotification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((item) => !item.read).length;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
        <Image src="/logo.png" alt="" width={36} height={33} className="size-9 rounded-lg object-contain" />
        <div>
          <p className="font-heading text-sm font-extrabold text-ventura-purple">VENTURA</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Intranet demo</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar menú"
          className="ml-auto rounded-full p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="border-b border-slate-100 p-4">
        <label htmlFor="child-switcher" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
          Estudiante
        </label>
        <form action={selectChildAction} className="relative">
          <input type="hidden" name="_next" value={pathname} />
          <select
            id="child-switcher"
            name="studentId"
            defaultValue={activeStudent.id}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className="w-full appearance-none rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 pr-9 text-sm font-semibold text-slate-800"
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.fullName} · {student.grade}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
        </form>
      </div>

      <nav aria-label="Secciones de la intranet" className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-ventura-purple text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-ventura-purple",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <p className="truncate px-2 text-xs font-bold text-slate-700">{guardianName}</p>
        <p className="px-2 text-[11px] text-slate-400">Apoderada demo</p>
        <form action={logoutParentAction} className="mt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut aria-hidden className="size-4" /> Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-slate-50">
      <div className="sticky top-0 z-40">
        <div className="bg-amber-100 px-4 py-2 text-center text-xs font-bold text-amber-900">
          Modo demostración · Datos ficticios · Solo lectura
        </div>
        <header className="border-b border-slate-200 bg-white">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
              className="inline-flex size-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 lg:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>

            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-extrabold text-ventura-purple sm:text-base">
                Hola, {guardianName.split(" ")[0]}
              </p>
              <p className="truncate text-xs text-slate-500">
                {activeStudent.fullName} · {activeStudent.grade} {activeStudent.section}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <details className="relative">
                <summary
                  aria-label={`Notificaciones: ${unread} sin leer`}
                  className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 text-slate-700 marker:hidden"
                >
                  <span className="relative">
                    <Bell aria-hidden className="size-5" />
                    {unread > 0 ? (
                      <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-ventura-yellow text-[10px] font-black text-ventura-purple">
                        {unread}
                      </span>
                    ) : null}
                  </span>
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  <p className="px-1 pb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Notificaciones de ejemplo
                  </p>
                  <ul className="space-y-2">
                    {notifications.map((item) => (
                      <li key={item.id} className="rounded-xl bg-slate-50 p-3">
                        <p className="text-sm font-bold text-slate-800">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>

              <Link
                href="/intranet/perfil"
                className="hidden min-h-10 items-center gap-2 rounded-full border border-slate-200 px-3 text-sm font-semibold text-slate-700 sm:inline-flex"
              >
                <UserCog aria-hidden className="size-4" />
                Mi perfil
              </Link>
            </div>
          </div>
        </header>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      ) : null}

      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-[104px] lg:z-0 lg:h-[calc(100dvh-104px)] lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {sidebar}
        </aside>

        <main className="min-w-0 flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">{children}</main>
      </div>

      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="flex items-stretch justify-around">
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-bold",
                  active ? "text-ventura-purple" : "text-slate-500",
                )}
              >
                <Icon aria-hidden className="size-5" />
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-500"
          >
            <Menu aria-hidden className="size-5" />
            Más
          </button>
        </div>
      </nav>
    </div>
  );
}
