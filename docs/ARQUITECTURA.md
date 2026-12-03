# Arquitectura

## 1. Decisiones principales

- **Next.js 16.5 (App Router) + TypeScript estricto.** Server Components por defecto; Client
  Components solo para interacción (menú móvil, formularios, chat, tabs, Lottie).
- **Tailwind CSS 4 compilado con PostCSS.** Los colores, fuentes, radios y sombras viven en
  `src/app/globals.css` dentro de `@theme`. No hay Tailwind por CDN ni estilos sueltos con
  valores hexadecimales en los componentes.
- **Supabase** para Postgres, Auth, RLS y Storage. La web pública lee con la clave anónima y RLS;
  las escrituras públicas pasan por Route Handlers que validan y usan `service_role` solo en
  servidor.
- **Cache Components desactivado.** El proyecto usa el modelo clásico de ISR: páginas públicas con
  `revalidate = 3600` y datos envueltos en `unstable_cache` con la etiqueta `site-content`.
  Esto simplifica las rutas de panel e intranet, que dependen de cookies de sesión.
- **Next.js 16 renombró Middleware a Proxy.** La protección de `/admin` e `/intranet` vive en
  `src/proxy.ts`. La comprobación definitiva se repite en layouts y Server Actions.
- **Español en la interfaz y la documentación; identificadores en inglés.**

## 2. Capas

```
src/app        Rutas, layouts, páginas y Route Handlers
src/components UI reutilizable y vistas por dominio (public/admin/intranet)
src/lib        Supabase, auth, validación, rate limit, contenido, admin, intranet
src/data/demo  Datos ficticios tipados de la intranet
src/content    Respaldo del contenido público
src/types      Contratos compartidos
```

Regla: las páginas no consultan Supabase directamente salvo el panel, que usa el cliente de
servidor con la sesión del administrador. La web pública siempre pasa por `getContent()`.

## 3. Rutas

### Web pública
- `/` inicio con las secciones: hero, nosotros, niveles, talleres, admisión, intranet demo,
  noticias, equipo (solo si hay integrantes publicados), FAQ, ubicación, contacto y pie.
- `/inicial`, `/primaria` páginas de nivel.
- `/noticias`, `/noticias/[slug]` archivo y detalle con Markdown sanitizado.
- `/privacidad` plantilla de política de datos marcada para validación.
- `/libro-de-reclamaciones` canales de atención; el enlace oficial está pendiente.
- `/sitemap.xml` y `/robots.txt`.

### Panel
`/admin/login`, `/admin`, `/admin/contenido`, `/admin/noticias`, `/admin/talleres`,
`/admin/equipo`, `/admin/niveles`, `/admin/faq`, `/admin/admisiones`, `/admin/mensajes` y
`/admin/usuarios` (solo superadmin). Cada recurso tiene listado, alta y edición; noticias,
talleres, equipo, niveles y FAQ comparten un CRUD genérico configurado en
`src/lib/admin/resources.ts`.

### Intranet demo
`/intranet/login`, `/intranet/panel`, `/intranet/estudiante`, `/intranet/cursos`,
`/intranet/cursos/[courseId]`, `/intranet/asistencia`, `/intranet/horario`,
`/intranet/observaciones`, `/intranet/recursos` y `/intranet/perfil`.

### API
- `POST /api/admission`: zod + honeypot + rate limit + inserción con `service_role`.
- `POST /api/message`: igual, para el formulario de contacto.
- `POST /api/chat`: KB de servidor, Groq, flujo de reserva por pasos y rate limit.
- `GET /api/cron/keepalive`: consulta mínima protegida por `CRON_SECRET`.
- `GET /api/admin/admissions/export`: CSV protegido por rol.

## 4. Contenido y respaldo

`getContent()` en `src/lib/content/get-content.ts`:
1. Si faltan variables de Supabase, devuelve `fallbackContent`.
2. Consulta en paralelo `site_settings`, niveles, noticias, talleres, equipo y FAQ publicados.
3. Usa un `fetch` con límite de 2.5 s; si una consulta falla o expira, devuelve el respaldo.
4. Normaliza y valida cada bloque de `site_settings` con zod; si un bloque es inválido, usa el
   valor de respaldo de ese bloque.
5. El contenido que viene de la base se envuelve en `unstable_cache` con
   `tags: ["site-content"]` y `revalidate: 3600`. El respaldo se devuelve directo (sin caché)
   para que un cambio en `fallback.ts` no quede atrapado hasta la siguiente revalidación.

La web nunca queda vacía. El panel invalida la etiqueta al guardar con
`revalidateTag("site-content", { expire: 0 })`, de modo que la siguiente visita espera el
contenido fresco (read-your-own-writes).

Las páginas públicas declaran `revalidate = 3600` como respaldo temporal. Sin esa invalidación,
un cambio del panel puede tardar hasta una hora en verse.

## 5. Autenticación y autorización

- **Sesión:** `@supabase/ssr` con cookies; no se usan tokens en `localStorage`.
- **Proxy:** refresca la sesión y hace una comprobación optimista de rol para `/admin` e
  `/intranet`. Si no hay sesión, redirige al login correspondiente.
- **Layouts:** `/admin/(panel)/layout.tsx` exige rol `admin` o `superadmin` activo;
  `/intranet/(demo)/layout.tsx` exige `demo_parent` activo.
- **Acciones:** cada Server Action llama a `requireAdmin()`, `requireSuperadmin()` o
  `requireDemoParent()`. No se confía en ocultar botones.
- **Login de demo:** un Server Action lee `DEMO_PARENT_EMAIL` y `DEMO_PARENT_PASSWORD` en el
  servidor, inicia sesión y redirige. La contraseña nunca llega al navegador.
- **Roles:** `superadmin`, `admin` y `demo_parent`. Solo el superadmin gestiona roles y
  cuentas. Un trigger impide que un usuario cambie su propio rol o su estado activo.

## 6. Base de datos

Migraciones:
1. `0001_schema.sql`: tablas, checks, claves foráneas, `created_at`/`updated_at`, triggers de
   actualización, perfil automático al crear un usuario y protección de campos.
2. `0002_rls.sql`: `is_admin()` / `is_superadmin()` con `security definer` y políticas
   por tabla.
3. `0003_storage_and_rate_limit.sql`: bucket `site-images` y RPC
   `consume_rate_limit(...)`.

Tablas: `profiles`, `site_settings`, `news`, `workshops`, `team_members`, `levels`,
`faq`, `admission_requests`, `contact_messages`, `rate_limits` y `audit_log`.

`site_settings` usa una fila por bloque JSON: `contact`, `social`, `admission`, `about` y
`seo`. Así el panel puede editar textos sin migraciones y el respaldo conserva la misma forma.

## 7. Panel

- Un formulario de ajustes edita los cinco bloques JSON con validación zod en servidor.
- El CRUD genérico recibe una configuración (tabla permitida, campos, esquema zod, columnas de
  listado) y nunca acepta nombres de tabla desde el navegador.
- Cada alta, edición, eliminación o cambio de visibilidad registra `audit_log` y llama a
  `revalidateTag`.
- Admisiones: filtros por estado, nivel y apoderado; cambio de estado; exportación CSV.
- Mensajes: filtros y cambio de estado.
- Usuarios: alta con contraseña generada (se muestra una vez), cambio de rol y activación, solo
  para superadmin. No se puede modificar la propia cuenta desde esta pantalla.
- Las acciones usan `service_role` solo para auditoría y creación de usuarios; el resto usa la
  sesión del administrador y RLS.

## 8. Intranet demo

Los datos viven en `src/data/demo/` con la misma forma prevista para las tablas académicas:
estudiante, matrícula, curso, competencia, calificación, asistencia, horario, observación y
recurso. La cookie `ventura_demo_child` solo guarda qué hijo se está viendo; no concede permisos.

Las competencias y áreas siguen el CNEB (MINEDU). La escala es literal AD/A/B/C; la nota final del
bimestre se calcula con pesos configurables por competencia y un valor de ejemplo, no con un
promedio simple. Los talleres (Robótica, Danza, Computación) se muestran como talleres, no como
áreas del CNEB. Educación Religiosa no se publica mientras el colegio no confirme que la ofrece.

Recursos: solo URLs verificadas; YouTube se incrusta con `youtube-nocookie.com` y siempre tiene
enlace externo. Los PDF de Drive no verificados quedan como `ENLACE_PENDIENTE`. Los iframes
admiten únicamente `youtube-nocookie.com` y `drive.google.com`.

## 9. Preparado para módulos académicos

La separación actual deja espacio para añadir, sin reescribir la web:
- Tablas futuras: `guardians`, `students`, `enrollments`, `courses`, `sections`,
  `competencies`, `assessments`, `grades`, `attendance`, `schedule_slots`,
  `observations`, `academic_resources` y `guardian_students`.
- Rutas futuras: `/admin/estudiantes`, `/admin/cursos`, `/admin/asistencia` y
  `/admin/calificaciones`, reutilizando el patrón de recursos y las políticas por rol.
- La intranet ya consume tipos equivalentes; solo habría que sustituir `src/data/demo` por
  consultas a esas tablas y añadir RLS por apoderado.

## 10. Riesgos y límites conocidos

- Sin credenciales de Supabase no se pudieron ejecutar las pruebas RLS ni el flujo real de login.
- La caché de la web pública se llena en el build; si se configura Supabase después, hay que
  reconstruir o esperar la revalidación.
- El rate limit cae a memoria del proceso si falta `service_role` o la RPC; en Vercel eso no es
  consistente entre instancias. Configura Supabase para producción.
- La auditoría también depende de `service_role`; sin esa clave las operaciones funcionan pero
  el registro se omite con una advertencia en el servidor.