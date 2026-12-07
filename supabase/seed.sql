-- seed.sql
-- Contenido inicial migrado de la web estática (referencia/).
-- Los datos dudosos NO se publican: viven en site_settings con confirmed=false
-- y están listados en docs/PENDIENTES.md.

insert into public.site_settings (key, value, description) values
(
  'contact',
  $json$
  {
    "phoneDisplay": "(+51) 924 984 609",
    "phone": "+51924984609",
    "whatsapp": "51924984609",
    "email": "admision@ventura.edu.pe",
    "address": "Asoc. Atmat Mz G Lote 10, Calle Ramón Copaja, Cono Sur, Tacna",
    "officeHours": "Lun a Vie: 7:30 AM - 4:00 PM",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Colegio+Ventura+Cono+Sur+Tacna"
  }
  $json$::jsonb,
  'Datos de contacto visibles en la web pública.'
),
(
  'social',
  $json$
  {
    "facebook": "https://www.facebook.com/ColegioVenturaGAL/",
    "instagram": null,
    "tiktok": null
  }
  $json$::jsonb,
  'Redes sociales. Solo se muestran las que tengan URL confirmada.'
),
(
  'admission',
  $json$
  {
    "year": 2027,
    "startDate": null,
    "startDateLabel": null,
    "requirements": [
      "Partida de nacimiento original",
      "Copia de DNI del estudiante y de los padres",
      "4 fotos tamaño carnet",
      "Certificado de estudios (solo para Primaria)",
      "Constancia de no adeudo del colegio anterior",
      "Certificado de vacunas actualizado"
    ],
    "steps": [
      { "title": "Envía tu solicitud", "detail": "Completa el formulario de admisión con tus datos y los del estudiante." },
      { "title": "Coordina una visita", "detail": "Nos comunicaremos contigo para conocer el colegio y resolver tus dudas." },
      { "title": "Completa la matrícula", "detail": "Entrega los requisitos y confirma la vacante del grado elegido." }
    ],
    "schedule": {
      "inicial": "Lun a Vie, 8:00 AM a 2:00 PM",
      "primaria": "Lun a Vie, 7:30 AM a 2:30 PM"
    },
    "costs": {
      "currency": "S/",
      "ingreso": 350,
      "matricula": 350,
      "pension": 350,
      "confirmed": false,
      "note": "Montos tomados de la web anterior; pendientes de confirmación del colegio para 2027."
    },
    "promotions": [
      {
        "id": "matricula-20",
        "title": "20% de descuento en matrícula",
        "detail": "Promoción mostrada en el modal de la web anterior, sujeta a vigencia.",
        "confirmed": false,
        "expiresAt": null
      },
      {
        "id": "recomendacion",
        "title": "50% a 100% por recomendación",
        "detail": "Beneficio mencionado por el chatbot de la web anterior, sujeto a condiciones.",
        "confirmed": false,
        "expiresAt": null
      },
      {
        "id": "familiar",
        "title": "Beneficio para hermanos o familiares directos",
        "detail": "Beneficio mencionado en la web anterior, sujeto a condiciones.",
        "confirmed": false,
        "expiresAt": null
      }
    ],
    "activePromotionId": null,
    "uniformNote": "La información detallada y la venta del uniforme se brinda directamente en la institución."
  }
  $json$::jsonb,
  'Admisión, requisitos, horarios, costos y promociones. confirmed=false oculta el dato en la web.'
),
(
  'about',
  $json$
  {
    "methodology": "En Ventura aplicamos el Aprendizaje Basado en Proyectos (ABP), donde los alumnos son protagonistas. Fomentamos la curiosidad a través de la investigación y el trabajo colaborativo. Integramos el enfoque STEAM (ciencia, tecnología, ingeniería, arte y matemáticas) y principios de neuroeducación para mejorar la atención, la emoción y el aprendizaje significativo.",
    "methodologyBullets": [
      "Educación personalizada",
      "Integración tecnológica en aulas",
      "Formación en valores y liderazgo"
    ],
    "mission": "Formar ciudadanos íntegros, competentes y con sensibilidad social, capaces de enfrentar los desafíos del mundo moderno mediante una educación de excelencia académica y humanista.",
    "vision": "Ser reconocidos al 2030 como la institución educativa líder en innovación pedagógica de la región, destacando por nuestros altos estándares de calidad y la formación integral de nuestros estudiantes.",
    "history": "En la Institución Educativa Ventura creemos que cada niño aprende mejor cuando se siente seguro, acompañado y motivado. Por eso trabajamos con un enfoque cercano a la familia y centrado en el desarrollo integral.",
    "historyBullets": [
      "Formación en valores y convivencia positiva.",
      "Aprendizaje activo con proyectos y retos.",
      "STEAM y neuroeducación para aprender mejor."
    ],
    "commitments": [
      "Inicial: estimular lenguaje, motricidad y autonomía.",
      "Primaria: pensamiento crítico, lectura y matemáticas.",
      "Trabajo cercano con madres y padres de familia."
    ],
    "imageUrl": "/nosotros.jpg",
    "imageAlt": "Estudiantes y docentes de I.E.P. Ventura compartiendo una actividad"
  }
  $json$::jsonb,
  'Textos institucionales de Nosotros.'
),
(
  'seo',
  $json$
  {
    "title": "I.E.P. Ventura | Educación para el futuro",
    "description": "Institución Educativa Privada Ventura: Inicial y Primaria en Cono Sur, Tacna. Aprendizaje basado en proyectos, STEAM y neuroeducación."
  }
  $json$::jsonb,
  'Metadatos editables de la página de inicio.'
)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Niveles
-- ---------------------------------------------------------------------------
insert into public.levels (id, slug, name, age_range, tagline, description, features, published, sort_order) values
(
  '11111111-1111-4111-8111-111111111101',
  'inicial',
  'Inicial',
  '3, 4 y 5 años',
  'Aprender jugando, explorando y creando',
  'En Inicial acompañamos el desarrollo socioemocional, el lenguaje y la motricidad con experiencias activas y un entorno seguro. Introducimos retos STEAM de forma lúdica y aplicamos principios de neuroeducación para mejorar la atención y la motivación.',
  $json$
  ["Psicomotricidad y autonomía", "Inglés lúdico", "Lenguaje y habilidades sociales", "STEAM desde edades tempranas", "Ambiente seguro y acompañamiento a familias"]
  $json$::jsonb,
  true,
  1
),
(
  '11111111-1111-4111-8111-111111111102',
  'primaria',
  'Primaria',
  '1ro a 6to grado',
  'Bases sólidas para el futuro',
  'En Primaria fortalecemos la comprensión lectora, las matemáticas y el pensamiento crítico con Aprendizaje Basado en Proyectos (ABP). Integramos STEAM y tecnología para resolver retos reales, y neuroeducación para desarrollar hábitos, atención y motivación.',
  $json$
  ["Laboratorio de cómputo", "Plan Lector", "Proyectos STEAM y pensamiento computacional", "Hábitos de estudio y acompañamiento"]
  $json$::jsonb,
  true,
  2
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Talleres
-- ---------------------------------------------------------------------------
insert into public.workshops (id, name, description, icon, schedule, published, sort_order) values
('22222222-2222-4222-8222-222222222201', 'Robótica', 'Construcción y programación con LEGO Education.', 'bot', null, true, 1),
('22222222-2222-4222-8222-222222222202', 'Inglés', 'Desarrollo del idioma con enfoque comunicativo y actividades lúdicas.', 'languages', null, true, 2),
('22222222-2222-4222-8222-222222222203', 'Danza', 'Folklore y danza moderna.', 'music', null, true, 3),
('22222222-2222-4222-8222-222222222204', 'Computación', 'Programación básica y pensamiento computacional.', 'code', null, true, 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Noticias
-- ---------------------------------------------------------------------------
insert into public.news (id, slug, title, excerpt, body_md, cover_image, category, published, sort_order, published_at) values
(
  '33333333-3333-4333-8333-333333333301',
  'inicio-del-ano-escolar-2027',
  'Inicio del Año Escolar 2027',
  'Con gran alegría recibimos a nuestros estudiantes en esta nueva etapa llena de retos.',
  'Con gran alegría recibimos a nuestros estudiantes en esta nueva etapa llena de retos. La fecha exacta de inicio será comunicada por el colegio.',
  '/actividad.jpg',
  'Institucional',
  true,
  1,
  '2027-03-10T12:00:00Z'
),
(
  '33333333-3333-4333-8333-333333333302',
  'feria-de-ciencias',
  '1er Puesto en Feria de Ciencias',
  'Nuestros alumnos de 5to de Primaria destacaron con su proyecto de energía renovable.',
  'Nuestros alumnos de 5to de Primaria destacaron con su proyecto de energía renovable.',
  '/vial.jpg',
  'Logros',
  true,
  2,
  '2025-10-05T12:00:00Z'
),
(
  '33333333-3333-4333-8333-333333333303',
  'dia-de-la-integracion-familiar',
  'Día de la Integración Familiar',
  'Invitamos a todos los padres de familia a participar en nuestras actividades deportivas.',
  'Invitamos a todos los padres de familia a participar en nuestras actividades deportivas.',
  '/familiar.jpg',
  'Eventos',
  true,
  3,
  '2025-10-12T12:00:00Z'
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Preguntas frecuentes (solo respuestas sustentadas en la web actual)
-- ---------------------------------------------------------------------------
insert into public.faq (id, question, answer_md, category, published, sort_order) values
('44444444-4444-4444-8444-444444444401', '¿Qué niveles y edades atienden?', 'Atendemos **Inicial** (3, 4 y 5 años) y **Primaria** (1ro a 6to grado).', 'Niveles', true, 1),
('44444444-4444-4444-8444-444444444402', '¿Dónde está ubicado el colegio?', 'En Asoc. Atmat Mz G Lote 10, Calle Ramón Copaja, Cono Sur, Tacna. Puedes abrir la ubicación en el [mapa](https://www.google.com/maps/search/?api=1&query=Colegio+Ventura+Cono+Sur+Tacna).', 'Ubicación', true, 2),
('44444444-4444-4444-8444-444444444403', '¿Cuál es el horario de clases?', '- **Inicial:** lunes a viernes, 8:00 AM a 2:00 PM.
- **Primaria:** lunes a viernes, 7:30 AM a 2:30 PM.', 'Horarios', true, 3),
('44444444-4444-4444-8444-444444444404', '¿Qué documentos se necesitan para la matrícula?', '1. Partida de nacimiento original.
2. Copia de DNI del estudiante y de los padres.
3. Cuatro fotos tamaño carnet.
4. Certificado de estudios (solo para Primaria).
5. Constancia de no adeudo del colegio anterior.
6. Certificado de vacunas actualizado.', 'Admisión', true, 4),
('44444444-4444-4444-8444-444444444405', '¿Cómo puedo solicitar información?', 'Puedes completar el formulario de admisión de esta web, escribirnos por WhatsApp al (+51) 924 984 609 o al correo admision@ventura.edu.pe.', 'Contacto', true, 5),
('44444444-4444-4444-8444-444444444406', '¿Qué enfoque pedagógico tiene el colegio?', 'Trabajamos con Aprendizaje Basado en Proyectos (ABP), enfoque STEAM y principios de neuroeducación, con acompañamiento cercano a las familias.', 'Propuesta educativa', true, 6),
('44444444-4444-4444-8444-444444444407', '¿La institución ofrece Educación Religiosa?', 'La información sobre Educación Religiosa está pendiente de confirmación por el colegio.', 'Niveles', false, 7)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Equipo: la web anterior usa nombres de ejemplo. No se publican hasta que
-- el colegio confirme al equipo real (ver docs/PENDIENTES.md).
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- Portada principal y comunicado modal (editables desde el panel)
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, value, description) values
(
  'hero',
  $json$
  {
    "eyebrow": "Excelencia educativa",
    "title": "Educación que inspira el",
    "highlight": "futuro",
    "description": "En VENTURA formamos líderes con sólidos valores, tecnología y una metodología centrada en el estudiante.",
    "primaryLabel": "Postula ahora",
    "primaryHref": "/#admision",
    "secondaryLabel": "Conócenos",
    "secondaryHref": "/#nosotros",
    "location": "Inicial y Primaria · Cono Sur, Tacna",
    "imageUrl": "/portada.png",
    "imageAlt": "Estudiantes de Inicial y Primaria de la I.E.P. Ventura",
    "benefits": [
      { "title": "Formación Integral", "detail": "Académica y en valores" },
      { "title": "Innovación Educativa", "detail": "Tecnología en aulas" },
      { "title": "Acompañamiento", "detail": "Cercano a las familias" },
      { "title": "Excelencia Académica", "detail": "En todos los niveles" }
    ]
  }
  $json$::jsonb,
  'Textos e imagen de la portada principal.'
),
(
  'announcement',
  $json$
  {
    "active": true,
    "version": "2027-admision-01",
    "title": "Admisión 2027",
    "body": "Hay descuentos especiales para nuevos ingresantes. Solicita información y conoce el proceso de admisión.",
    "imageUrl": "/portada.png",
    "ctaLabel": "Solicitar información",
    "ctaHref": "/#admision"
  }
  $json$::jsonb,
  'Comunicado del modal de inicio. El administrador lo activa o desactiva.'
)
on conflict (key) do nothing;