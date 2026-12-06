# I.E.P. Ventura · Plataforma web, panel e intranet demo

Plataforma para la **I.E.P. Ventura** (Tacna, Perú): web pública migrada, panel de contenidos para
administradores e intranet de demostración para apoderados. Construida con Next.js 16 (App Router),
TypeScript, Tailwind CSS 4, Supabase y despliegue previsto en Vercel.

> **Estado actual:** el código de las tres partes está implementado y el proyecto compila. El
> proyecto Supabase ya está configurado en `.env.local` (no versionado). La lectura pública, RLS y
> el formulario de admisión fueron verificados contra la base real. Ver
> [docs/QA.md](docs/QA.md) y [docs/PENDIENTES.md](docs/PENDIENTES.md).

## 1. Stack

| Pieza | Versión |
| --- | --- |
| Node.js | 24.12.0 (requisito: 20 LTS o superior) |
| Next.js | 16.5.0 |
| React | 19.3.1 |
| TypeScript | 5.x |
| Tailwind CSS | 4.3.5 (PostCSS, sin CDN) |
| Supabase JS / SSR | 2.120.0 / 0.12.7 |
| Zod | 4.6.7 |
| Vitest | 5.1.2 |

## 2. Estructura

```
src/
├─ app/
│  ├─ (public)/           # inicio, inicial, primaria, noticias, privacidad, reclamos
│  ├─ admin/              # login + panel de contenido
│  ├─ intranet/           # login + 9 vistas demo de apoderados
│  └─ api/                # admisión, mensajes, chat y cron keepalive
├─ components/            # ui, public, admin, intranet
├─ lib/                   # supabase, auth, validación, rate-limit, contenido, admin
├─ data/demo/             # datos estáticos ficticios y competencias CNEB
├─ content/fallback.ts    # contenido real de respaldo
└─ types/                 # tipos compartidos
supabase/migrations/      # 0001 esquema, 0002 RLS, 0003 storage + rate limit
supabase/seed.sql         # contenido inicial migrado de la web anterior
scripts/                  # create-users.mjs, verify-security.mjs
tests/                    # pruebas Vitest
docs/                     # arquitectura, seguridad, QA, pendientes, progreso
```

`referencia/` y `api/` son material de origen de solo lectura. Los assets usados por la app se
copiaron a `public/`. La web pública no depende de esas carpetas.

## 3. Instalación local

```bash
npm install
cp .env.example .env.local    # Windows: Copy-Item .env.example .env.local
# completa las variables (ver sección 4)
npm run dev
```

Abre <http://localhost:3000>. Sin variables de Supabase la web pública se muestra con
`src/content/fallback.ts`; el panel y la intranet redirigen al login y muestran un aviso de
configuración.

### Variables de entorno

| Variable | Dónde se usa | Pública |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | clientes de Supabase | sí |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clientes de Supabase | sí |
| `SUPABASE_SERVICE_ROLE_KEY` | scripts, cron, inserciones validadas, auditoría y usuarios | **no** |
| `GROQ_API_KEY` | `/api/chat` | **no** |
| `GROQ_MODEL` | `/api/chat` | **no** |
| `DEMO_PARENT_EMAIL` | login de la demo | **no** |
| `DEMO_PARENT_PASSWORD` | login de la demo | **no** |
| `CRON_SECRET` | `/api/cron/keepalive` y sal del hash de IP | **no** |
| `NEXT_PUBLIC_SITE_URL` | metadatos, sitemap y JSON-LD | sí |
| `GOOGLE_SITE_VERIFICATION` | verificación de Google Search Console (opcional) | no |

`.env.local` está en `.gitignore`. Nunca uses `NEXT_PUBLIC_` con `service_role`.

## 4. Configurar Supabase (proyecto remoto)

1. Crea un proyecto en <https://supabase.com>.
2. En **SQL Editor**, ejecuta en este orden:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_storage_and_rate_limit.sql`
   - `supabase/seed.sql`
3. En **Authentication > Providers > Email**, desactiva el registro público de nuevos usuarios.
4. En **Project Settings > API**, copia la URL y las claves a `.env.local`.
5. Crea las cuentas iniciales:

```bash
   node scripts/create-users.mjs
```

   El script pide los correos y genera contraseñas aleatorias que muestra **una sola vez**.
   Copia las líneas `DEMO_PARENT_EMAIL` y `DEMO_PARENT_PASSWORD` que imprime en `.env.local`.
6. Reinicia `npm run dev`.

### Alternativa con Supabase CLI

```bash
npx supabase login
npx supabase link --project-ref <REF>
npx supabase db push          # aplica supabase/migrations
psql "<cadena-de-conexión>" -f supabase/seed.sql
```

El seed es idempotente (`on conflict do nothing`), así que no sobrescribe cambios del panel.

## 5. Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | servidor de desarrollo |
| `npm run build` | build de producción |
| `npm run start` | sirve el build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin emitir |
| `npm run test` | Vitest |
| `npm run format` | Prettier |
| `node scripts/create-users.mjs` | crea superadmin, admin y demo_parent |
| `node scripts/verify-security.mjs` | comprueba RLS con la clave anónima |

> El script `prebuild` ejecuta `next typegen && tsc --noEmit` antes de `next build`. Así el build no depende
> del proceso hijo de validación de Next (bloqueado en algunos sandboxes) y los tipos siguen siendo
> obligatorios.

## 6. Desplegar en Vercel

1. Sube el repositorio a GitHub/GitLab.
2. Importa el proyecto en Vercel. Framework: **Next.js**; build: `npm run build`.
3. Configura las variables de entorno de la tabla anterior (Production y Preview). Usa la URL
   pública final en `NEXT_PUBLIC_SITE_URL`.
4. En Supabase, agrega la URL de Vercel en **Authentication > URL Configuration**.
5. `vercel.json` ya declara el cron diario `/api/cron/keepalive` a las 12:00 UTC. Vercel envía
   `Authorization: Bearer <CRON_SECRET>`; la ruta devuelve 401 si el secreto no coincide.
6. Despliega y verifica `/api/cron/keepalive` manualmente con el header.
7. Configura el dominio y actualiza `NEXT_PUBLIC_SITE_URL`.

## 7. Qué está conectado y qué es estático

**Conectado por código a Supabase**
- Contenido público: `site_settings`, `news`, `workshops`, `team_members`, `levels`, `faq`.
- Formularios de admisión y contacto: insertan en `admission_requests` y `contact_messages`
  usando `service_role` solo en el servidor, después de validar.
- Chatbot: base de conocimiento armada en servidor; guarda reservas con `origen = chatbot`.
- Autenticación y roles: Supabase Auth + `profiles` + RLS + trigger de protección de rol.
- Panel: CRUD de contenido, ajustes, admisiones, mensajes, usuarios y auditoría.
- Portada editable: textos del hero, imagen, botones y beneficios desde `/admin/contenido`.
- Comunicado modal editable y activable desde `/admin/contenido`.
- Storage: bucket `site-images` con lectura pública y escritura solo admin (el panel acepta URL;
  la carga de archivos queda preparada a nivel de bucket/políticas).
- Cron keepalive y exportación CSV.

**Estático / ficticio**
- Toda la intranet: estudiantes, cursos, competencias calificadas, asistencia, horario,
  observaciones, notificaciones y recursos salen de `src/data/demo/`. No escribe en Supabase.
- Los recursos con Drive no verificados aparecen como `ENLACE_PENDIENTE`.
- La web pública usa `src/content/fallback.ts` si Supabase falla o no está configurado.

## 8. Verificación

Resultados de la última ejecución en este equipo:

```
npm run lint       -> OK
npm run typecheck  -> OK
npm run test       -> 6 archivos, 35 pruebas OK
npm run build    -> OK (incluye prebuild typecheck)
node scripts/verify-security.mjs -> 7/7 comprobaciones OK
```

Las comprobaciones RLS reales requieren credenciales y se ejecutan con:

```bash
node scripts/verify-security.mjs
```

Ver [docs/QA.md](docs/QA.md) para el checklist completo y [docs/PENDIENTES.md](docs/PENDIENTES.md)
para los datos que debe confirmar el colegio.

## 9. Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Seguridad](docs/SEGURIDAD.md)
- [QA](docs/QA.md)
- [Pendientes](docs/PENDIENTES.md)
- [Progreso](docs/PROGRESS.md)