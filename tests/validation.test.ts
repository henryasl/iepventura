import { describe, expect, it } from "vitest";
import { admissionSchema, chatSchema, contactSchema } from "@/lib/validation/schemas";

const validAdmission = {
  apoderado: "Ana Torres",
  celular: "924 984 609",
  correo: "",
  nivel: "Primaria",
  grado: "3ro Grado",
  consent: true,
  website: "",
};

describe("admissionSchema", () => {
  it("normaliza el celular y acepta un grado válido", () => {
    const result = admissionSchema.parse(validAdmission);
    expect(result.celular).toBe("924984609");
    expect(result.correo).toBe("");
  });

  it("rechaza un celular que no empieza con 9", () => {
    const result = admissionSchema.safeParse({ ...validAdmission, celular: "824984609" });
    expect(result.success).toBe(false);
  });

  it("rechaza un grado que no corresponde al nivel", () => {
    const result = admissionSchema.safeParse({ ...validAdmission, grado: "5 Años" });
    expect(result.success).toBe(false);
  });

  it("exige consentimiento", () => {
    const result = admissionSchema.safeParse({ ...validAdmission, consent: false });
    expect(result.success).toBe(false);
  });
});

describe("contactSchema", () => {
  it("acepta un mensaje válido", () => {
    expect(
      contactSchema.safeParse({
        nombre: "Luis",
        correo: "luis@example.com",
        mensaje: "Quisiera información sobre vacantes.",
        consent: true,
        website: "",
      }).success,
    ).toBe(true);
  });

  it("rechaza correos inválidos", () => {
    expect(
      contactSchema.safeParse({
        nombre: "Luis",
        correo: "no-es-correo",
        mensaje: "Consulta de prueba",
        consent: true,
        website: "",
      }).success,
    ).toBe(false);
  });
});

describe("chatSchema", () => {
  it("limita el mensaje a 500 caracteres", () => {
    expect(chatSchema.safeParse({ message: "a".repeat(501) }).success).toBe(false);
    expect(chatSchema.safeParse({ message: "a".repeat(500) }).success).toBe(true);
  });
});
