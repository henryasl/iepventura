import { cookies } from "next/headers";
import { DEMO_STUDENTS } from "@/data/demo";
import type { Student } from "@/types/intranet";

export const DEMO_CHILD_COOKIE = "ventura_demo_child";

export function resolveActiveStudent(value: string | undefined): Student {
  return DEMO_STUDENTS.find((student) => student.id === value) ?? DEMO_STUDENTS[0];
}

/** Lee la preferencia de hijo. Es solo interfaz: no concede permisos. */
export async function getActiveStudent(): Promise<Student> {
  const store = await cookies();
  return resolveActiveStudent(store.get(DEMO_CHILD_COOKIE)?.value);
}
