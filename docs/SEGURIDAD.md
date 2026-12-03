# Seguridad

## 1. Modelo de amenaza y principios

- La web pública es anónima; el panel y la intranet requieren sesión.
- Ninguna decisión de autorización se toma en el navegador. El proxy hace una comprobación
  optimista, pero cada layout y cada Server Action vuelven a comprobar la sesión y el rol.
- Los datos personales de admisiones y mensajes **no** son legibles por la clave anónima.
- Los secretos viven solo en variables de entorno de servidor. `service_role` nunca se importa
  desde un Client Component; `src/lib/supabase/admin.ts` incluye `server-only`.

## 2. Matriz RLS

| Tabla | anónimo | demo_parent | admin | superadmin |
| --- | --- | --- | --- | --- |
| `site_settings` | lee | lee | lee y escribe | lee y escribe |
| `news`, `workshops`, `team_members`, `levels`, `faq` | lee solo `published = true` | lee solo publicado | lee todo y escribe | lee todo y escribe |
| `profiles` | sin acceso | lee/edita su propio nombre | lee todos | lee y edita todos |
| `admission_requests` | sin acceso | sin acceso | lee y cambia estado | lee, cambia estado y elimina |
| `contact_messages` | sin acceso | sin acceso | lee y cambia estado | lee, cambia estado y elimina |
| `rate_limits` | sin acceso | sin acceso | sin acceso | sin acceso (solo `service_role`) |
| `audit_log` | sin acceso | sin acceso | lee | lee |
| `storage.objects` (bucket `site-images`) | lee | lee | lee y escribe | lee y escribe |

RLS está activada en **todas** las tablas. `rate_limits` no tiene políticas: solo el
`service_role` (que omite RLS) puede usarla.

### Funciones

- `is_admin()` y `is_superadmin()` son `security definer` con `search_path = public`;
  consultan `profiles` sin recursionar en RLS.
- `handle_new_user()` crea el perfil al registrar un usuario en Auth. Siempre asigna
  `demo_parent`; un rol elevado solo se asigna después con `service_role`.
- `protect_profile_fields()` impide cambiar `role` o `active` salvo que quien ejecute sea
  superadmin o `service_role`.
- `protect_admission_fields()` y `protect_contact_fields()` impiden que un administrador edite
  los datos personales desde el panel; solo puede cambiar el estado.
- `consume_rate_limit(...)` incrementa el contador de forma atómica y está revocada para
  `anon` y `authenticated`.

## 3. Inserción pública de formularios

Los formularios no insertan con la clave anónima. El flujo es:

1. El navegador envía JSON a `/api/admission` o `/api/message`.
2. El servidor valida con zod (longitudes, celular de 9 dígitos que empieza con 9, correo, grado
   válido para el nivel, consentimiento obligatorio).
3. Comprueba el campo trampa `website`; si tiene contenido, rechaza.
4. Aplica el límite por IP (hash SHA-256 con sal) y ruta.
5. Inserta con `service_role` en la tabla correspondiente.
6. Devuelve un mensaje genérico; los errores técnicos no se exponen al navegador.

El chatbot sigue el mismo principio: la base de conocimiento se arma en el servidor desde
`site_settings`, `levels` y `faq`; nunca se acepta desde el navegador. La reserva se guarda
solo después de completar los pasos (apoderado, celular, nivel, grado y consentimiento). Un número
suelto no asigna grado; se exige “5 años” o “3ro Grado”, por ejemplo.

## 4. Sesiones y roles

- `@supabase/ssr` escribe cookies de sesión; no se usan tokens en `localStorage`.
- El proxy refresca la sesión y redirige:
  - `/admin/*` sin sesión → `/admin/login`.
  - `/admin/*` con `demo_parent` → `/intranet/panel`.
  - `/intranet/*` con `admin` o `superadmin` → `/admin`.
- `requireAdmin()`, `requireSuperadmin()` y `requireDemoParent()` se ejecutan en cada acción
  sensible. Un `demo_parent` no tiene políticas de escritura ni acceso a tablas administrativas.
- Un `admin` no puede crear usuarios ni cambiar roles; `/admin/usuarios` y sus acciones exigen
  superadmin.
- El trigger de perfiles impide la auto-elevación incluso si alguien llama directamente a la API
  con su sesión.

## 5. Storage

Bucket `site-images`:
- Lectura pública.
- Escritura, actualización y borrado solo para administradores autenticados.
- Límite de 5 MB.
- Tipos permitidos: `image/jpeg`, `image/png`, `image/webp`, `image/avif`.

## 6. Cabeceras y contenido

`next.config.ts` aplica a todas las rutas:
- `Content-Security-Policy` con `default-src 'self'`, conexiones a Supabase y Groq, iframes
  limitados a `youtube-nocookie.com` y `drive.google.com`, `object-src 'none'`,
  `frame-ancestors 'none'`.
- `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Content-Type-Options: nosniff`, `Permissions-Policy` restrictiva.
- `poweredByHeader: false`.

El texto enriquecido del panel se guarda como Markdown y se renderiza con `react-markdown` +
`rehype-sanitize`. Los enlaces se filtran para admitir solo http(s), mailto, anclas y rutas
internas. No se usa `dangerouslySetInnerHTML` con contenido de usuario; el único uso es el JSON-LD
generado por el servidor, con `<` escapado.

Los iframes de recursos validan el host contra una lista permitida antes de renderizar. Si un video
no se puede incrustar, la tarjeta conserva el enlace externo.

## 7. Límites de envío

- Formularios: 5 envíos por hora por IP y ruta.
- Chat: 30 mensajes por hora por IP.
- La IP se convierte en SHA-256 con sal (`CRON_SECRET` o sal local de desarrollo) antes de
  guardarse. Nunca se almacena en claro ni se escribe en logs.
- Con Supabase configurado se usa la RPC atómica `consume_rate_limit`. Sin Supabase cae a memoria
  del proceso, suficiente para desarrollo pero no para producción multiinstancia.

## 8. Registros y datos personales

- No se registran nombres, teléfonos, correos ni mensajes en consola. Solo se registran mensajes
  técnicos (por ejemplo, “no se pudo guardar”).
- `audit_log` guarda actor, acción, tabla, fila y metadatos mínimos; no guarda el contenido de
  los mensajes.
- Las solicitudes y mensajes se conservan según la política del colegio (pendiente de validar).

## 9. Secretos

- `.env.local` está ignorado por git; `.env.example` no contiene valores.
- `service_role` solo se usa en servidor, scripts locales y el cron.
- No hay claves en el código ni en la documentación. Antes de publicar, ejecuta:

```bash
git grep -nE "service_role|eyJhbGci|gsk_|sk-[A-Za-z0-9]" -- . ':!package-lock.json'
```

## 10. Verificación

Con las credenciales en `.env.local`:

```bash
node scripts/verify-security.mjs
```

El script comprueba, usando solo la clave anónima:
- lectura pública de noticias publicadas;
- cero filas visibles en `profiles`, `admission_requests`, `contact_messages` y `audit_log`;
- rechazo de inserciones anónimas en `news` y `admission_requests`.

También conviene probar manualmente:
1. Enviar el formulario de admisión y ver la fila en Supabase.
2. Enviar con `website` lleno y comprobar que no se inserta.
3. Repetir 6 envíos y comprobar el 429.
4. Entrar como `admin`, editar una noticia y ver el cambio en la web.
5. Entrar como `demo_parent` e intentar `/admin` y `/api/admin/admissions/export`.
6. Entrar como `admin` e intentar `/admin/usuarios`.
7. Entrar como superadmin y crear un administrador.

## 11. Riesgos residuales

- CSP usa `'unsafe-inline'` para scripts por la hidratación de Next; una CSP con nonces requeriría
  infraestructura adicional.
- No hay MFA ni recuperación de contraseña en la interfaz; se gestionan desde Supabase.
- El rate limit en memoria no es distribuido.
- La política de privacidad es una plantilla pendiente de validación legal.
- La sesión de demo es una cuenta real de Supabase con rol `demo_parent`; si se filtra su
  contraseña, solo permite lectura de la demo. Rótala si es necesario.
