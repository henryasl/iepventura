import { getContent } from "@/lib/content/get-content";

/** La base de conocimiento se arma SIEMPRE en el servidor. */
export async function buildKnowledgeBase() {
  const { settings, levels, faqs } = await getContent();

  return {
    institucion: "I.E.P. Ventura",
    ubicacion: settings.contact.address,
    telefono: settings.contact.phoneDisplay,
    whatsapp: settings.contact.whatsapp,
    correo: settings.contact.email,
    horarioAtencion: settings.contact.officeHours,
    anioAdmision: settings.admission.year,
    horarios: settings.admission.schedule,
    requisitos: settings.admission.requirements,
    niveles: levels.map((level) => ({
      nombre: level.name,
      edades: level.ageRange,
      descripcion: level.tagline,
      caracteristicas: level.features,
    })),
    preguntasFrecuentes: faqs.map((faq) => ({ pregunta: faq.question, respuesta: faq.answerMd })),
    notaCostos: "Los costos y promociones vigentes se confirman con el colegio.",
  };
}

export type KnowledgeBase = Awaited<ReturnType<typeof buildKnowledgeBase>>;

export function knowledgeToPrompt(kb: KnowledgeBase): string {
  return JSON.stringify(kb, null, 2);
}
