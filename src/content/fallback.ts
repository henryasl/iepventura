import type { SiteContent, SiteSettings } from "@/types/content";

/**
 * Respaldo de la web pública. Es una copia del contenido real migrado.
 * getContent() lo usa si Supabase no responde o no está configurado.
 * Mantener sincronizado con supabase/seed.sql.
 */

const settings: SiteSettings = {
  contact: {
    phoneDisplay: "(+51) 924 984 609",
    phone: "+51924984609",
    whatsapp: "51924984609",
    email: "admision@ventura.edu.pe",
    address: "Asoc. Atmat Mz G Lote 10, Calle Ramón Copaja, Cono Sur, Tacna",
    officeHours: "Lun a Vie: 7:30 AM - 4:00 PM",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Colegio+Ventura+Cono+Sur+Tacna",
  },
  social: {
    facebook: "https://www.facebook.com/ColegioVenturaGAL/",
    instagram: null,
    tiktok: null,
  },
  admission: {
    year: 2027,
    startDate: null,
    startDateLabel: null,
    requirements: [
      "Partida de nacimiento original",
      "Copia de DNI del estudiante y de los padres",
      "4 fotos tamaño carnet",
      "Certificado de estudios (solo para Primaria)",
      "Constancia de no adeudo del colegio anterior",
      "Certificado de vacunas actualizado",
    ],
    steps: [
      {
        title: "Envía tu solicitud",
        detail: "Completa el formulario de admisión con tus datos y los del estudiante.",
      },
      {
        title: "Coordina una visita",
        detail: "Nos comunicaremos contigo para conocer el colegio y resolver tus dudas.",
      },
      {
        title: "Completa la matrícula",
        detail: "Entrega los requisitos y confirma la vacante del grado elegido.",
      },
    ],
    schedule: {
      inicial: "Lun a Vie, 8:00 AM a 2:00 PM",
      primaria: "Lun a Vie, 7:30 AM a 2:30 PM",
    },
    costs: {
      currency: "S/",
      ingreso: 350,
      matricula: 350,
      pension: 350,
      confirmed: false,
      note: "Montos tomados de la web anterior; pendientes de confirmación del colegio para 2027.",
    },
    promotions: [
      {
        id: "matricula-20",
        title: "20% de descuento en matrícula",
        detail: "Promoción mostrada en el modal de la web anterior, sujeta a vigencia.",
        confirmed: false,
        expiresAt: null,
      },
      {
        id: "recomendacion",
        title: "50% a 100% por recomendación",
        detail: "Beneficio mencionado por el chatbot de la web anterior, sujeto a condiciones.",
        confirmed: false,
        expiresAt: null,
      },
      {
        id: "familiar",
        title: "Beneficio para hermanos o familiares directos",
        detail: "Beneficio mencionado en la web anterior, sujeto a condiciones.",
        confirmed: false,
        expiresAt: null,
      },
    ],
    activePromotionId: null,
    uniformNote:
      "La información detallada y la venta del uniforme se brinda directamente en la institución.",
  },
  about: {
    methodology:
      "En Ventura aplicamos el Aprendizaje Basado en Proyectos (ABP), donde los alumnos son protagonistas. Fomentamos la curiosidad a través de la investigación y el trabajo colaborativo. Integramos el enfoque STEAM (ciencia, tecnología, ingeniería, arte y matemáticas) y principios de neuroeducación para mejorar la atención, la emoción y el aprendizaje significativo.",
    methodologyBullets: [
      "Educación personalizada",
      "Integración tecnológica en aulas",
      "Formación en valores y liderazgo",
    ],
    mission:
      "Formar ciudadanos íntegros, competentes y con sensibilidad social, capaces de enfrentar los desafíos del mundo moderno mediante una educación de excelencia académica y humanista.",
    vision:
      "Ser reconocidos al 2030 como la institución educativa líder en innovación pedagógica de la región, destacando por nuestros altos estándares de calidad y la formación integral de nuestros estudiantes.",
    history:
      "En la Institución Educativa Ventura creemos que cada niño aprende mejor cuando se siente seguro, acompañado y motivado. Por eso trabajamos con un enfoque cercano a la familia y centrado en el desarrollo integral.",
    historyBullets: [
      "Formación en valores y convivencia positiva.",
      "Aprendizaje activo con proyectos y retos.",
      "STEAM y neuroeducación para aprender mejor.",
    ],
    commitments: [
      "Inicial: estimular lenguaje, motricidad y autonomía.",
      "Primaria: pensamiento crítico, lectura y matemáticas.",
      "Trabajo cercano con madres y padres de familia.",
    ],
    imageUrl: "/nosotros.jpg",
    imageAlt: "Estudiantes y docentes de I.E.P. Ventura compartiendo una actividad",
  },
  seo: {
    title: "I.E.P. Ventura | Educación para el futuro",
    description:
      "Institución Educativa Privada Ventura: Inicial y Primaria en Cono Sur, Tacna. Aprendizaje basado en proyectos, STEAM y neuroeducación.",
  },
  hero: {
    eyebrow: "Excelencia educativa",
    title: "Educación que inspira el",
    highlight: "futuro",
    description:
      "En VENTURA formamos líderes con sólidos valores, tecnología y una metodología centrada en el estudiante.",
    primaryLabel: "Postula ahora",
    primaryHref: "/#admision",
    secondaryLabel: "Conócenos",
    secondaryHref: "/#nosotros",
    location: "Inicial y Primaria · Cono Sur, Tacna",
    imageUrl: "/portada.png",
    imageAlt: "Estudiantes de Inicial y Primaria de la I.E.P. Ventura",
    benefits: [
      { title: "Formación Integral", detail: "Académica y en valores" },
      { title: "Innovación Educativa", detail: "Tecnología en aulas" },
      { title: "Acompañamiento", detail: "Cercano a las familias" },
      { title: "Excelencia Académica", detail: "En todos los niveles" },
    ],
  },
  announcement: {
    active: true,
    version: "2027-admision-01",
    title: "Admisión 2027",
    body: "Hay descuentos especiales para nuevos ingresantes. Solicita información y conoce el proceso de admisión.",
    imageUrl: "/portada.png",
    ctaLabel: "Solicitar información",
    ctaHref: "/#admision",
  },
};

export const fallbackContent: SiteContent = {
  settings,
  levels: [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "inicial",
      name: "Inicial",
      ageRange: "3, 4 y 5 años",
      tagline: "Aprender jugando, explorando y creando",
      description:
        "En Inicial acompañamos el desarrollo socioemocional, el lenguaje y la motricidad con experiencias activas y un entorno seguro. Introducimos retos STEAM de forma lúdica y aplicamos principios de neuroeducación para mejorar la atención y la motivación.",
      features: [
        "Psicomotricidad y autonomía",
        "Inglés lúdico",
        "Lenguaje y habilidades sociales",
        "STEAM desde edades tempranas",
        "Ambiente seguro y acompañamiento a familias",
      ],
      imageUrl: null,
      published: true,
      sortOrder: 1,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "primaria",
      name: "Primaria",
      ageRange: "1ro a 6to grado",
      tagline: "Bases sólidas para el futuro",
      description:
        "En Primaria fortalecemos la comprensión lectora, las matemáticas y el pensamiento crítico con Aprendizaje Basado en Proyectos (ABP). Integramos STEAM y tecnología para resolver retos reales, y neuroeducación para desarrollar hábitos, atención y motivación.",
      features: [
        "Laboratorio de cómputo",
        "Plan Lector",
        "Proyectos STEAM y pensamiento computacional",
        "Hábitos de estudio y acompañamiento",
      ],
      imageUrl: null,
      published: true,
      sortOrder: 2,
    },
  ],
  workshops: [
    {
      id: "22222222-2222-4222-8222-222222222201",
      name: "Robótica",
      description: "Construcción y programación con LEGO Education.",
      icon: "bot",
      schedule: null,
      imageUrl: null,
      published: true,
      sortOrder: 1,
    },
    {
      id: "22222222-2222-4222-8222-222222222202",
      name: "Inglés",
      description: "Desarrollo del idioma con enfoque comunicativo y actividades lúdicas.",
      icon: "languages",
      schedule: null,
      imageUrl: null,
      published: true,
      sortOrder: 2,
    },
    {
      id: "22222222-2222-4222-8222-222222222203",
      name: "Danza",
      description: "Folklore y danza moderna.",
      icon: "music",
      schedule: null,
      imageUrl: null,
      published: true,
      sortOrder: 3,
    },
    {
      id: "22222222-2222-4222-8222-222222222204",
      name: "Computación",
      description: "Programación básica y pensamiento computacional.",
      icon: "code",
      schedule: null,
      imageUrl: null,
      published: true,
      sortOrder: 4,
    },
  ],
  news: [
    {
      id: "33333333-3333-4333-8333-333333333301",
      slug: "inicio-del-ano-escolar-2027",
      title: "Inicio del Año Escolar 2027",
      excerpt:
        "Con gran alegría recibimos a nuestros estudiantes en esta nueva etapa llena de retos.",
      bodyMd:
        "Con gran alegría recibimos a nuestros estudiantes en esta nueva etapa llena de retos. La fecha exacta de inicio será comunicada por el colegio.",
      coverImage: "/actividad.jpg",
      category: "Institucional",
      published: true,
      sortOrder: 1,
      publishedAt: "2027-03-10T12:00:00.000Z",
      createdAt: "2026-12-01T12:00:00.000Z",
    },
    {
      id: "33333333-3333-4333-8333-333333333302",
      slug: "feria-de-ciencias",
      title: "1er Puesto en Feria de Ciencias",
      excerpt:
        "Nuestros alumnos de 5to de Primaria destacaron con su proyecto de energía renovable.",
      bodyMd:
        "Nuestros alumnos de 5to de Primaria destacaron con su proyecto de energía renovable.",
      coverImage: "/vial.jpg",
      category: "Logros",
      published: true,
      sortOrder: 2,
      publishedAt: "2025-10-05T12:00:00.000Z",
      createdAt: "2025-10-05T12:00:00.000Z",
    },
    {
      id: "33333333-3333-4333-8333-333333333303",
      slug: "dia-de-la-integracion-familiar",
      title: "Día de la Integración Familiar",
      excerpt:
        "Invitamos a todos los padres de familia a participar en nuestras actividades deportivas.",
      bodyMd:
        "Invitamos a todos los padres de familia a participar en nuestras actividades deportivas.",
      coverImage: "/familiar.jpg",
      category: "Eventos",
      published: true,
      sortOrder: 3,
      publishedAt: "2025-10-12T12:00:00.000Z",
      createdAt: "2025-10-12T12:00:00.000Z",
    },
  ],
  team: [],
  faqs: [
    {
      id: "44444444-4444-4444-8444-444444444401",
      question: "¿Qué niveles y edades atienden?",
      answerMd: "Atendemos **Inicial** (3, 4 y 5 años) y **Primaria** (1ro a 6to grado).",
      category: "Niveles",
      published: true,
      sortOrder: 1,
    },
    {
      id: "44444444-4444-4444-8444-444444444402",
      question: "¿Dónde está ubicado el colegio?",
      answerMd:
        "En Asoc. Atmat Mz G Lote 10, Calle Ramón Copaja, Cono Sur, Tacna. Puedes abrir la ubicación en el [mapa](https://www.google.com/maps/search/?api=1&query=Colegio+Ventura+Cono+Sur+Tacna).",
      category: "Ubicación",
      published: true,
      sortOrder: 2,
    },
    {
      id: "44444444-4444-4444-8444-444444444403",
      question: "¿Cuál es el horario de clases?",
      answerMd:
        "- **Inicial:** lunes a viernes, 8:00 AM a 2:00 PM.\n- **Primaria:** lunes a viernes, 7:30 AM a 2:30 PM.",
      category: "Horarios",
      published: true,
      sortOrder: 3,
    },
    {
      id: "44444444-4444-4444-8444-444444444404",
      question: "¿Qué documentos se necesitan para la matrícula?",
      answerMd:
        "1. Partida de nacimiento original.\n2. Copia de DNI del estudiante y de los padres.\n3. Cuatro fotos tamaño carnet.\n4. Certificado de estudios (solo para Primaria).\n5. Constancia de no adeudo del colegio anterior.\n6. Certificado de vacunas actualizado.",
      category: "Admisión",
      published: true,
      sortOrder: 4,
    },
    {
      id: "44444444-4444-4444-8444-444444444405",
      question: "¿Cómo puedo solicitar información?",
      answerMd:
        "Puedes completar el formulario de admisión de esta web, escribirnos por WhatsApp al (+51) 924 984 609 o al correo admision@ventura.edu.pe.",
      category: "Contacto",
      published: true,
      sortOrder: 5,
    },
    {
      id: "44444444-4444-4444-8444-444444444406",
      question: "¿Qué enfoque pedagógico tiene el colegio?",
      answerMd:
        "Trabajamos con Aprendizaje Basado en Proyectos (ABP), enfoque STEAM y principios de neuroeducación, con acompañamiento cercano a las familias.",
      category: "Propuesta educativa",
      published: true,
      sortOrder: 6,
    },
  ],
  source: "fallback",
  fetchedAt: new Date(0).toISOString(),
};