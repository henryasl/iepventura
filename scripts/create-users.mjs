#!/usr/bin/env node
/**
 * Crea (o actualiza) las cuentas iniciales:
 *   superadmin, admin y demo_parent.
 *
 * Uso:
 *   node scripts/create-users.mjs
 *
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local.
 * Las contraseñas se generan aleatoriamente y se muestran UNA sola vez.
 * No se escribe ningún secreto en el repositorio.
 */
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { randomBytes } from "node:crypto";
import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

loadEnv({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.\n" +
      "Copia .env.example a .env.local y completa los valores del proyecto Supabase.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const rl = createInterface({ input, output });

function generatePassword() {
  return `Vt-${randomBytes(12).toString("base64url")}`;
}

async function askEmail(label, envName) {
  if (process.env[envName]) return process.env[envName].trim();
  while (true) {
    const value = (await rl.question(`${label}: `)).trim();
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return value;
    console.log("  Ingresa un correo válido.");
  }
}

async function findUserByEmail(email) {
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const found = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (data.users.length < 1000) return null;
    page += 1;
  }
}

async function upsertAccount({ email, password, nombre, role }) {
  let user = await findUserByEmail(email);

  if (user) {
    const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: { nombre },
    });
    if (error) throw error;
    user = data.user;
    console.log(`  Cuenta existente actualizada: ${email}`);
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nombre },
    });
    if (error) throw error;
    user = data.user;
    console.log(`  Cuenta creada: ${email}`);
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    nombre,
    email,
    role,
    active: true,
  });
  if (profileError) throw profileError;

  return { email, password, role };
}

async function main() {
  console.log("\nI.E.P. Ventura · creación de usuarios iniciales");
  console.log("Las contraseñas se generarán y mostrarán una sola vez.\n");

  const emails = {
    superadmin: await askEmail("Correo del superadministrador", "SUPERADMIN_EMAIL"),
    admin: await askEmail("Correo del administrador", "ADMIN_EMAIL"),
    demoParent: await askEmail("Correo de la cuenta demo de apoderados", "DEMO_PARENT_EMAIL"),
  };

  if (new Set(Object.values(emails)).size !== 3) {
    console.error("Los tres correos deben ser distintos.");
    process.exit(1);
  }

  const accounts = [
    {
      email: emails.superadmin,
      password: process.env.SUPERADMIN_PASSWORD || generatePassword(),
      nombre: "Superadministrador",
      role: "superadmin",
    },
    {
      email: emails.admin,
      password: process.env.ADMIN_PASSWORD || generatePassword(),
      nombre: "Administrador",
      role: "admin",
    },
    {
      email: emails.demoParent,
      password: process.env.DEMO_PARENT_PASSWORD || generatePassword(),
      nombre: "Apoderada demo",
      role: "demo_parent",
    },
  ];

  const created = [];
  for (const account of accounts) {
    console.log(`\nProcesando ${account.role}...`);
    created.push(await upsertAccount(account));
  }

  console.log("\n================ CREDENCIALES (GUÁRDALAS AHORA) ================");
  for (const item of created) {
    console.log(`\nRol:      ${item.role}`);
    console.log(`Correo:   ${item.email}`);
    console.log(`Password: ${item.password}`);
  }
  console.log("\n================================================================\n");

  console.log("Agrega estas dos líneas a .env.local para habilitar el botón de demo:");
  console.log(`DEMO_PARENT_EMAIL=${created[2].email}`);
  console.log(`DEMO_PARENT_PASSWORD=${created[2].password}`);
  console.log("\nNo subas .env.local ni estas credenciales al repositorio.\n");
}

main()
  .catch((error) => {
    console.error("\nError:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
