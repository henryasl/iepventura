import type { BimesterObservation } from "@/types/intranet";

export const DEMO_OBSERVATIONS: Record<string, BimesterObservation[]> = {
  "student-demo-001": [
    {
      bimesterId: 1,
      bimesterLabel: "Bimestre I",
      tutor: "Miss Daniela Quispe",
      text: "Mateo se adaptó al grupo con seguridad. Disfruta de las actividades de psicomotricidad y participa en las asambleas. Se recomienda continuar fortaleciendo la autonomía al guardar sus materiales.",
      date: "2027-05-14",
      status: "closed",
    },
    {
      bimesterId: 2,
      bimesterLabel: "Bimestre II",
      tutor: "Miss Daniela Quispe",
      text: "Mostró avances en su expresión oral y en el juego compartido. Reconoce sus emociones y pide ayuda cuando la necesita. Continuar con la lectura de cuentos en casa.",
      date: "2027-07-23",
      status: "closed",
    },
    {
      bimesterId: 3,
      bimesterLabel: "Bimestre III",
      tutor: "Miss Daniela Quispe",
      text: "Bimestre en curso. Se observa mayor iniciativa en los proyectos de ciencia y en las actividades artísticas.",
      date: "2027-08-31",
      status: "in_progress",
    },
    {
      bimesterId: 4,
      bimesterLabel: "Bimestre IV",
      tutor: "Miss Daniela Quispe",
      text: "",
      date: "",
      status: "pending",
    },
  ],
  "student-demo-002": [
    {
      bimesterId: 1,
      bimesterLabel: "Bimestre I",
      tutor: "Prof. Jorge Salazar",
      text: "Valeria demuestra responsabilidad y buen ritmo de trabajo. Participa en clase y colabora con sus compañeros. Se sugiere practicar lectura en voz alta y mantener el hábito de revisar sus apuntes.",
      date: "2027-05-14",
      status: "closed",
    },
    {
      bimesterId: 2,
      bimesterLabel: "Bimestre II",
      tutor: "Prof. Jorge Salazar",
      text: "Consolidó sus hábitos de estudio y mejoró la organización de sus tareas. En Matemática requiere acompañamiento para explicar sus procedimientos. Continúa mostrando interés por los proyectos de ciencia.",
      date: "2027-07-23",
      status: "closed",
    },
    {
      bimesterId: 3,
      bimesterLabel: "Bimestre III",
      tutor: "Prof. Jorge Salazar",
      text: "Bimestre en curso. Se observa mayor participación en las exposiciones orales y compromiso con el proyecto de ciencias.",
      date: "2027-08-31",
      status: "in_progress",
    },
    {
      bimesterId: 4,
      bimesterLabel: "Bimestre IV",
      tutor: "Prof. Jorge Salazar",
      text: "",
      date: "",
      status: "pending",
    },
  ],
};
