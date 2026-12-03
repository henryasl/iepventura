# Pendientes y datos por confirmar

Los datos marcados **[CONFIRMAR]** no se muestran en la web pública. El contenido dudoso vive en
`site_settings` con `confirmed: false` o en registros no publicados, y el panel permite
actualizarlo cuando el colegio lo confirme.

## Bloqueo de verificación

| Tema | Estado | Acción |
| --- | --- | --- |
| Credenciales de Supabase | No hay `.env.local` en este equipo | El usuario debe crear el proyecto, pegar URL/anon/service_role en `.env.local` y ejecutar las migraciones. Sin esto no se pueden probar login, RLS ni formularios reales. |
| Código de la API anterior | No estaba en `referencia/` ni en `api/`; solo el HTML que llamaba a `/api/chat`, `/api/admission`, `/api/message` y `/api/reserve` | Se reimplementaron en Next.js + Supabase. **[CONFIRMAR]** dónde guardaba los datos el servicio anterior (por ejemplo, una hoja de cálculo) antes de retirarlo. |

## Decisiones del colegio

| # | Dato | Valor actual / supuesto | Impacto |
| --- | --- | --- | --- |
| 1 | Año de admisión | **2027** (parámetro editable) | Encabezados, formulario y metadatos. |
| 2 | Fecha de inicio de clases | **[CONFIRMAR]**; `startDate` y `startDateLabel` son `null` | La fila no se muestra en la web. |
| 3 | Costos | S/ 350 de ingreso, matrícula y pensión (repetidos en la web anterior), `confirmed: false` | La sección de costos se oculta y se invita a consultar. |
| 4 | Promoción del 20 % en matrícula | Web anterior, `confirmed: false`, sin vencimiento | La barra superior no se muestra. |
| 5 | Promoción del 50 % a 100 % por recomendación | Chatbot de la web anterior, `confirmed: false` | No se promete en la web ni en el chatbot. |
| 6 | Beneficio para hermanos/familiares | Web anterior, `confirmed: false` | No se muestra. |
| 7 | Correo oficial | `admision@ventura.edu.pe` (confirmado por el usuario) | Barra superior, pie y privacidad. |
| 8 | Equipo docente | Los cuatro nombres de la web anterior parecen de ejemplo | No se publican; la sección y el enlace “Equipo” se ocultan hasta que haya integrantes publicados. |
| 9 | Educación Religiosa | **[CONFIRMAR]** si el colegio la ofrece | No se usa como área en la intranet ni en la web. |
| 10 | Instagram y TikTok | URL vacía | No se muestran iconos. |
| 11 | Libro de Reclamaciones | **[CONFIRMAR]** el enlace oficial | La página explica los canales; no se inventó un formulario legal. |
| 12 | Certificación Cambridge | La web anterior la menciona en el taller de Inglés | Se cambió el texto público a una descripción neutral; la certificación queda **[CONFIRMAR]**. |
| 13 | Logro “1er Puesto en Feria de Ciencias” | Proviene de la web anterior, sin fuente | Se publica como noticia histórica, pero debe validarse. **[CONFIRMAR]** |
| 14 | Fecha de la noticia “Inicio del Año Escolar 2027” | 10/03/2027 es una fecha de ejemplo | **[CONFIRMAR]** la fecha real o despublicar la noticia. |
| 15 | Enlaces a PDF en Drive | No hay carpeta pública verificable | Tarjetas en estado `ENLACE_PENDIENTE`; no se inventaron URLs. |
| 16 | Capturas reales de la intranet | Se usan vistas previas SVG ilustrativas | Reemplazar por capturas cuando la demo esté desplegada. |
| 17 | Política de privacidad | Plantilla base | Debe ser revisada y validada por el colegio/asesoría legal. |
| 18 | Precios del uniforme | La web solo dice que se informan en la institución | No se publican montos. |
| 19 | Horarios de talleres | No figuran en la web anterior | El campo `schedule` está vacío. |
| 20 | Dirección y teléfono | Tomados de la web anterior | Confirmar que siguen vigentes para 2027. |

## Otros pendientes técnicos

- Aplicar las migraciones en el proyecto Supabase y ejecutar `scripts/create-users.mjs`.
- Probar RLS con `scripts/verify-security.mjs` y las pruebas manuales de `docs/QA.md`.
- Configurar `GROQ_MODEL` con un modelo vigente de Groq (el código no fija un modelo por
  defecto).
- Configurar `CRON_SECRET` y el cron de Vercel.
- Revisar la política de retención de admisiones y mensajes.
- Decidir si se habilitará la carga de imágenes desde el panel (el bucket ya está listo; hoy se
  acepta una URL).
- Sustituir los SVG de vista previa por capturas reales.
- Ejecutar Lighthouse/axe en un equipo con navegador.
- Confirmar que el proyecto Supabase no se paused: el cron diario ya está configurado.
