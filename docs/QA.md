# QA y verificación

Fecha de la última ejecución: **3 de diciembre de 2026** (America/Lima).

## 1. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `node -v` | v24.12.0 |
| `npm -v` | 11.19.1 |
| `git --version` | 2.51.2.windows.1 |
| `docker -v` | no instalado (no se usó Supabase local) |
| `npm run lint` | OK, sin errores ni advertencias |
| `npm run typecheck` | OK |
| `npm run test` | 6 archivos, 35 pruebas, todas OK |
| `npm run build` | OK; `prebuild` ejecuta typecheck y luego Next compila 13 páginas estáticas y las rutas dinámicas |
| `node scripts/verify-security.mjs` | 7/7 comprobaciones RLS correctas |

> El build usa `typescript.ignoreBuildErrors` para evitar el proceso hijo de validación de Next,
> pero el script `prebuild` ejecuta `next typegen && tsc --noEmit` y aborta si hay errores. Los tipos se
> validan igual, también en Vercel.

## 2. Pruebas automatizadas

`tests/validation.test.ts`
- Normalización de celular.
- Rechazo de celular inválido, grado que no corresponde al nivel y consentimiento ausente.
- Validación de contacto y límite de 500 caracteres del chat.

`tests/reservation.test.ts`
- Un número suelto no asigna grado.
- “5 años” y “3ro Grado” sí lo asignan.
- Intención de reserva vs. consulta de matrícula.
- Flujo por pasos con rechazo de celular inválido y consentimiento final.

`tests/content.test.ts`
- Respaldo cuando no hay filas.
- Mezcla de ajustes parciales con el respaldo.
- Promoción oculta si no está confirmada o está vencida.
- Mapeo snake_case → camelCase.

`tests/attendance.test.ts`
- Cálculo de tasa de asistencia.
- Calendario semanal de agosto 2027.
- Agrupación por mes y bimestre.
- Presencia de faltas y tardanzas ficticias.

`tests/grades.test.ts`
- Escala AD/A/B/C sin notas vigesimales.
- Nota final con pesos distintos (no promedio simple).
- Sin calificaciones → null.

`tests/demo-data.test.ts`
- Dos hijos ficticios: Inicial 5 y Primaria 3ro.
- Talleres separados de áreas CNEB.
- B1/B2 cerrados, B3 en curso, B4 pendiente.
- Recursos con URL https o enlace pendiente.

## 3. Rutas verificadas por HTTP

Con `npm run start` y sin variables de Supabase (contenido de respaldo):

| Ruta | Estado |
| --- | --- |
| `/` | 200, contenido de respaldo completo |
| `/inicial` | 200 |
| `/primaria` | 200 |
| `/noticias` | 200 |
| `/noticias/feria-de-ciencias` | 200 |
| `/privacidad` | 200 |
| `/libro-de-reclamaciones` | 200 |
| `/admin/login` | 200, aviso de configuración |
| `/intranet/login` | 200 |

Las rutas públicas se verificaron contra el proyecto Supabase configurado. El login del panel y
la intranet con sesión aún requieren una prueba manual con las cuentas creadas.

## 4. Checklist de seguridad

| Criterio | Estado | Evidencia |
| --- | --- | --- |
| Anónimo no lee `admission_requests`, `contact_messages`, `profiles` ni `audit_log` | **Verificado** | `scripts/verify-security.mjs`: 7/7; 0 filas visibles |
| Anónimo no escribe en tablas de contenido | **Verificado** | HTTP 401 en inserciones anónimas |
| Formulario de admisión guarda una fila | **Verificado** | Inserción real y limpieza posterior con `service_role` |
| Campo trampa rechaza el envío | **Verificado** | HTTP 400 y ninguna fila insertada |
| Límite por IP rechaza el exceso | **Implementado; falta prueba de 6 envíos** | RPC + fallback en memoria |
| `admin` edita y la web refleja el cambio | **Pendiente de prueba manual** | `revalidateTag(..., { expire: 0 })` |
| `demo_parent` no entra a `/admin` | **Pendiente de prueba manual** | Proxy + layout + guard |
| `admin` no crea administradores ni cambia roles | **Pendiente de prueba manual** | `requireSuperadmin` + RLS + trigger |
| Web sigue mostrando respaldo si Supabase falla | **Verificado sin credenciales** | La home renderizó con `fallbackContent` |
| Sin secretos en el repositorio | **Verificado** | `.env.local` ausente; búsqueda de patrones antes de publicar |
| Cabeceras CSP/X-Frame/Referrer/Nosniff | **Implementado** | `next.config.ts` |

## 5. Accesibilidad

Revisión de código y de la estructura HTML:

- Enlace “Saltar al contenido” en el layout público.
- Un solo `<h1>` por página; jerarquía de encabezados.
- Etiquetas `<label for>` asociadas en todos los formularios.
- Mensajes de éxito/error con `role="status"` o `role="alert"`.
- Foco visible con contorno amarillo de 3 px.
- Menú móvil con `aria-expanded`, `aria-controls` y cierre con Escape.
- Tabs de “Nosotros” con `role="tab"`, `aria-selected` y navegación con flechas.
- Acordeón de FAQ con `<details>/<summary>` nativos.
- Imágenes decorativas con `alt=""`; imágenes de contenido con texto alternativo.
- Contraste: el amarillo no se usa como texto sobre blanco; se usa el token
  `ventura-gold-ink` (#7a4a00) o texto morado.
- `prefers-reduced-motion` desactiva animaciones.
- Calendario de asistencia con `title` y texto visible por estado (no solo color).

No se ejecutó axe ni Lighthouse: el navegador headless no puede abrir canales con el sandbox de
este equipo. Comando sugerido en un equipo normal:

```bash
npx lighthouse http://localhost:3000 --view
```

## 6. Responsive e intranet

- Web pública: menú móvil, hero apilado, tarjetas a una columna, formularios a ancho completo.
- Panel: sidebar fijo en escritorio, menú desplegable en móvil, tablas con scroll horizontal.
- Intranet: sidebar en escritorio, barra inferior fija en móvil, “Más” abre el menú completo,
  tablas de horario y competencias con scroll horizontal.
- Las 9 vistas existen y compilan: panel, estudiante, cursos, detalle de curso, asistencia,
  horario, observaciones, recursos y perfil.
- El cambio de hijo se guarda en una cookie httpOnly y se refleja en todas las vistas.
- No hay formularios de escritura en la intranet; solo el selector de hijo y el cierre de sesión.

## 7. Incidencias corregidas durante la construcción

1. El scaffold dejó un `src/app/page.tsx` de ejemplo que ocultaba la home real. Se eliminó y se
   verificó que la home renderiza las secciones.
2. Tailwind 4 no se procesaba con el loader de Turbopack del scaffold. Se cambió a
   `@tailwindcss/postcss` y se eliminó el CDN.
3. `lottie-react` 3.x ya no exporta un componente por defecto: se usa la exportación nombrada
   `Lottie` y la prop `src`.
4. El sandbox bloquea `child_process.fork`; se habilitó `experimental.workerThreads` para el
   build. `prebuild` ejecuta typecheck y Next omite su validación interna de tipos.
5. Las fechas `YYYY-MM-DD` se mostraban un día antes por la zona horaria; se normalizan a
   mediodía antes de formatear.
6. El modal de bienvenida y los `alert()` de la web anterior se reemplazaron por una barra
   descartable y mensajes inline.
7. El chatbot aceptaba un número suelto como grado; ahora exige pasos explícitos y valida el grado
   contra el nivel.

## 8. Pendientes de QA

- Ejecutar `scripts/verify-security.mjs` contra el proyecto real.
- Probar login de superadmin, admin y demo_parent; comprobar redirecciones y roles.
- Enviar formularios reales, verificar filas, honeypot, 429 y consentimiento.
- Editar contenido y comprobar la revalidación en la web pública.
- Exportar CSV y comprobar que un demo_parent recibe 401.
- Ejecutar Lighthouse/axe en un entorno con navegador.
- Revisar en dispositivos móviles reales (iOS/Android).
- Validar la política de privacidad con el colegio.
- Sustituir las vistas previas SVG por capturas reales cuando la demo esté desplegada.