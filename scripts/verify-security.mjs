#!/usr/bin/env node
/**
 * Comprobaciones de seguridad con la clave anónima (nunca con service_role).
 * Verifica que RLS impida leer datos privados y escribir contenido.
 *
 * Uso: node scripts/verify-security.mjs
 */
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!url || !anonKey) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.");
  process.exit(1);
}

const headers = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
};

const checks = [];

async function get(path) {
  const response = await fetch(`${url}/rest/v1/${path}`, { headers });
  const body = await response.json().catch(() => null);
  return { status: response.status, body };
}

async function post(path, payload) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(payload),
  });
  return { status: response.status, body: null };
}

async function main() {
  const publicNews = await get("news?select=id,title&published=eq.true&limit=1");
  checks.push({
    name: "Lectura pública de noticias publicadas",
    pass: publicNews.status === 200 && Array.isArray(publicNews.body),
    detail: `HTTP ${publicNews.status}`,
  });

  for (const table of ["profiles", "admission_requests", "contact_messages", "audit_log"]) {
    const result = await get(`${table}?select=*&limit=1`);
    const empty = Array.isArray(result.body) && result.body.length === 0;
    checks.push({
      name: `Anónimo no lee ${table}`,
      pass: result.status === 200 && empty,
      detail: `HTTP ${result.status}, filas: ${Array.isArray(result.body) ? result.body.length : "n/d"}`,
    });
  }

  const insertNews = await post("news", {
    slug: "intento-anonimo",
    title: "Intento anónimo",
    category: "Test",
    published: false,
  });
  checks.push({
    name: "Anónimo no inserta contenido",
    pass: insertNews.status === 401 || insertNews.status === 403,
    detail: `HTTP ${insertNews.status}`,
  });

  const insertAdmission = await post("admission_requests", {
    apoderado: "Intento anónimo",
    celular: "900000000",
    nivel: "Inicial",
    grado: "3 Años",
    consent: true,
  });
  checks.push({
    name: "Anónimo no inserta admisiones",
    pass: insertAdmission.status === 401 || insertAdmission.status === 403,
    detail: `HTTP ${insertAdmission.status}`,
  });

  let failed = 0;
  for (const check of checks) {
    console.log(`${check.pass ? "PASS" : "FAIL"}  ${check.name} (${check.detail})`);
    if (!check.pass) failed += 1;
  }

  console.log(`\n${checks.length - failed}/${checks.length} comprobaciones correctas.`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error("Error:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
