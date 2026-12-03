import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

const STATUSES = ["nueva", "contactada", "matriculada"] as const;

function csvCell(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  let supabase;
  try {
    const context = await requireAdmin();
    supabase = context.supabase;
  } catch {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("estado");
  const level = url.searchParams.get("nivel");
  const search = (url.searchParams.get("q") ?? "").replace(/[%_]/g, "").trim().slice(0, 80);

  let query = supabase
    .from("admission_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (status && STATUSES.includes(status as (typeof STATUSES)[number])) {
    query = query.eq("estado", status);
  }
  if (level === "Inicial" || level === "Primaria") query = query.eq("nivel", level);
  if (search) query = query.ilike("apoderado", `%${search}%`);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const header = [
    "Fecha",
    "Apoderado",
    "Celular",
    "Correo",
    "Nivel",
    "Grado",
    "Origen",
    "Estado",
    "Consentimiento",
    "Consentimiento registrado",
  ];

  const lines = [
    header.map(csvCell).join(","),
    ...(data ?? []).map((row) =>
      [
        row.created_at,
        row.apoderado,
        row.celular,
        row.correo,
        row.nivel,
        row.grado,
        row.origen,
        row.estado,
        row.consent ? "sí" : "no",
        row.consent_at,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  const csv = "\uFEFF" + lines.join("\r\n");
  const filename = `admisiones-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
