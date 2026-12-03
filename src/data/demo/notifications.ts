import type { DemoNotification } from "@/types/intranet";

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: "notif-1",
    title: "Nuevas calificaciones",
    detail: "Se registraron avances del Bimestre III en Matemática y Comunicación.",
    date: "2027-08-28",
    read: false,
  },
  {
    id: "notif-2",
    title: "Asistencia actualizada",
    detail: "La asistencia de agosto ya está disponible en la intranet.",
    date: "2027-08-25",
    read: false,
  },
  {
    id: "notif-3",
    title: "Observación del tutor",
    detail: "Revisa las observaciones del Bimestre II en la sección Observaciones.",
    date: "2027-07-23",
    read: true,
  },
];
