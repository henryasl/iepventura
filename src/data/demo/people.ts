import type { Guardian, Student } from "@/types/intranet";

/** Familia y docentes 100 % ficticios. No coinciden con el equipo del colegio. */

export const DEMO_YEAR = 2027;

export const DEMO_GUARDIAN: Guardian = {
  id: "guardian-demo-001",
  name: "Lucía Fernández Rojas",
  email: "lucia.fernandez@example.com",
  phone: "+51 999 111 222",
  address: "Urb. Demostración Mz. A Lt. 1, Tacna (dirección ficticia)",
  relationship: "Madre",
};

export const DEMO_STUDENTS: Student[] = [
  {
    id: "student-demo-001",
    firstName: "Mateo",
    lastName: "Fernández Rojas",
    fullName: "Mateo Fernández Rojas",
    level: "Inicial",
    grade: "5 años",
    section: "A",
    birthDate: "2022-04-12",
    code: "VNT-INI-001",
    guardianId: DEMO_GUARDIAN.id,
    tutor: "Miss Daniela Quispe",
  },
  {
    id: "student-demo-002",
    firstName: "Valeria",
    lastName: "Fernández Rojas",
    fullName: "Valeria Fernández Rojas",
    level: "Primaria",
    grade: "3er Grado",
    section: "B",
    birthDate: "2019-09-03",
    code: "VNT-PRI-023",
    guardianId: DEMO_GUARDIAN.id,
    tutor: "Prof. Jorge Salazar",
  },
];

export const DEMO_TEACHERS: Record<string, string> = {
  "personal-social": "Prof. Diego Herrera",
  "educacion-fisica": "Prof. Miguel Ángel Flores",
  "arte-cultura": "Prof. Rosa Ticona",
  comunicacion: "Prof. Jorge Salazar",
  ingles: "Miss Carla Núñez",
  matematica: "Prof. Ana Belén Chávez",
  "ciencia-tecnologia": "Prof. Luis Mamani",
  psicomotriz: "Miss Daniela Quispe",
  robotica: "Prof. Kevin Apaza",
  danza: "Miss Alessandra Vargas",
  computacion: "Prof. Renzo Cáceres",
};

export const DEMO_WORKSHOPS: Record<"Inicial" | "Primaria", string[]> = {
  Inicial: ["Robótica", "Danza"],
  Primaria: ["Robótica", "Danza", "Computación"],
};
