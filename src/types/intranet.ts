/** Tipos de la intranet demo. Misma forma prevista para las tablas académicas. */

export type CompetencyLevel = "AD" | "A" | "B" | "C";
export type BimesterStatus = "closed" | "in_progress" | "pending";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type CourseKind = "area" | "workshop";

export interface Guardian {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  relationship: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  level: "Inicial" | "Primaria";
  grade: string;
  section: string;
  birthDate: string;
  code: string;
  guardianId: string;
  tutor: string;
}

export interface CompetencyGrade {
  competencyId: string;
  competency: string;
  grade: CompetencyLevel;
  weight: number;
  comment?: string;
}

export interface Bimester {
  id: 1 | 2 | 3 | 4;
  label: string;
  status: BimesterStatus;
  competencies: CompetencyGrade[];
  finalGrade?: CompetencyLevel;
  teacherObservation?: string;
}

export interface Course {
  id: string;
  studentId: string;
  name: string;
  area: string;
  teacher: string;
  level: "Inicial" | "Primaria";
  grade: string;
  section: string;
  period: string;
  kind: CourseKind;
  bimesters: Bimester[];
}

export interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
  note?: string;
}

export interface ScheduleSlot {
  day: "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes";
  start: string;
  end: string;
  course: string;
  teacher: string;
  kind: "class" | "break" | "lunch";
}

export interface BimesterObservation {
  bimesterId: 1 | 2 | 3 | 4;
  bimesterLabel: string;
  tutor: string;
  text: string;
  date: string;
  status: BimesterStatus;
}

export interface AcademicResource {
  id: string;
  courseId: string;
  courseName: string;
  type: "video" | "pdf" | "link";
  title: string;
  description: string;
  url: string | null;
  embedUrl: string | null;
  status: "ok" | "pending";
  source: string;
}

export interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  date: string;
  read: boolean;
}
