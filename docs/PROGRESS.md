# Progreso del proyecto

Última actualización: **3 de diciembre de 2026**.

## Resumen

| Fase | Estado | Evidencia |
| --- | --- | --- |
| 0. Entorno e instalación | Completada | Node 24.12.0, npm 11.19.1, git 2.51.2; Next 16.5.0; build OK |
| 1. Base, tema, migraciones, RLS, seed y usuarios | Completada a nivel de código | 3 migraciones + seed + `scripts/create-users.mjs`; falta aplicar en Supabase |
| 2. Web pública migrada con contenido y respaldo | Completada | Rutas 200 con contenido real/respaldo; diseño con tokens; portada con imagen local |
| 3. Admisión, mensajes y chatbot | Completada a nivel de código | Rutas con zod, honeypot, rate limit; chatbot con KB de servidor y Groq |
| 4. Panel de administración y login por rol | Completada a nivel de código | 11 rutas de panel, CRUD, ajustes, admisiones, mensajes, usuarios |
| 5. Intranet demo | Completada | 9 vistas con datos ficticios y competencias CNEB |
| 6. Pruebas, accesibilidad, seguridad y documentación | Parcial | lint, typecheck, 35 tests y build OK; RLS 7/7 y formulario verificados; falta prueba manual de login/panel |

## Fase 0 · Entorno

```
node -v        v24.12.0
npm -v         11.19.1
git --version  2.51.2.windows.1
docker -v      no instalado
```

- Proyecto creado con create-next-app en una carpeta temporal y movido a la raíz, sin tocar
  `referencia/` ni `api/`.
- Dependencias instaladas con las últimas versiones estables consultadas en npm.
- Fuentes Nunito y Poppins con `next/font`.
- Tailwind 4 con `@theme` (colores y tipografías como tokens).

## Fase 1 · Base de datos

- `supabase/migrations/0001_schema.sql`: 11 tablas, checks, FKs, índices, triggers de
  `updated_at`, perfil automático y protección de campos.
- `supabase/migrations/0002_rls.sql`: RLS en todas las tablas, helpers `is_admin()` /
  `is_superadmin()` y políticas por rol.
- `supabase/migrations/0003_storage_and_rate_limit.sql`: bucket `site-images` y RPC de rate
  limit.
- `supabase/seed.sql`: contacto, admisión, about, SEO, 2 niveles, 4 talleres, 3 noticias y 7 FAQ
  (una oculta); equipo vacío porque los nombres de la web eran de ejemplo.
- `scripts/create-users.mjs`: crea superadmin, admin y demo_parent con contraseñas aleatorias.

## Fase 2 · Web pública

- Inicio con barra superior, menú de escritorio y móvil, hero con portada.png, nosotros con tabs,
  niveles, talleres, admisión, vista previa de la intranet, noticias, equipo condicional, FAQ,
  ubicación y pie con formulario.
- Páginas `/inicial`, `/primaria`, `/noticias`, `/noticias/[slug]`, `/privacidad` y
  `/libro-de-reclamaciones`.
- Contenido desde Supabase con `getContent()`, timeout de 2.5 s y respaldo local.
- SEO: metadatos, Open Graph, JSON-LD de School, sitemap y robots.
- Correcciones: sin Tailwind CDN, sin Lottie, sin modal bloqueante, sin `alert()`,
  consentimiento en formularios, menú móvil con Equipo cuando hay datos, contraste del amarillo.

## Fase 3 · API

- `/api/admission` y `/api/message`: zod, honeypot, consentimiento, rate limit e inserción con
  `service_role`.
- `/api/chat`: KB armada en servidor, límite de 500 caracteres, 30 mensajes/hora, Groq con
  `GROQ_API_KEY`/`GROQ_MODEL` y respaldo sin clave.
- Flujo de reserva por pasos con validación estricta de nivel/grado y consentimiento.
- `/api/cron/keepalive` protegido con `CRON_SECRET`; cron diario en `vercel.json`.
- Exportación CSV de admisiones protegida por rol.

## Fase 4 · Panel

- Login con `@supabase/ssr`; el proxy y el layout comprueban rol.
- Resumen, contenido (5 bloques JSON), CRUD de noticias/talleres/equipo/niveles/FAQ, admisiones con
  filtros y CSV, mensajes y usuarios (solo superadmin).
- Cada mutación registra `audit_log` e invalida `site-content`.

## Fase 5 · Intranet

- Datos ficticios de una familia con dos hijos: Inicial 5 años y Primaria 3er grado.
- 9 vistas: panel, estudiante, cursos, detalle de curso, asistencia, horario, observaciones,
  recursos y perfil.
- Competencias CNEB reales, escala AD/A/B/C, nota final con pesos configurables, talleres separados.
- Asistencia de marzo a agosto de 2027, B1/B2 cerrados, B3 en curso, B4 sin notas.
- Recursos con URLs verificadas y tarjetas pendientes para Drive.

## Fase 6 · Verificación

```
npm run lint       OK
npm run typecheck  OK
npm run test       6 archivos / 35 pruebas OK
npm run build                      OK (prebuild typecheck)
```

Rutas públicas verificadas por HTTP con contenido de respaldo. El login real, RLS, formularios y
revalidación contra Supabase **no se pudieron probar** porque no hay `.env.local`.

## Qué falta para cerrar la entrega

1. Crear el proyecto Supabase y aplicar las migraciones + seed.
2. Completar `.env.local` y ejecutar `scripts/create-users.mjs`.
3. Probar login de los tres roles, RLS, formularios, honeypot, límite y revalidación.
4. Configurar Groq y el cron en Vercel.
5. Confirmar los datos de `docs/PENDIENTES.md`.
6. Reemplazar las vistas previas SVG por capturas reales y ejecutar Lighthouse/axe.