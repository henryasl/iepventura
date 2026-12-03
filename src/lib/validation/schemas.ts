import { z } from "zod";
import { isValidGrade, normalizePhone } from "@/lib/admission";

const optionalEmail = z.union([z.literal(""), z.string().trim().email().max(120)]);

export const admissionSchema = z
  .object({
    apoderado: z.string().trim().min(3, "Escribe el nombre del apoderado.").max(120),
    celular: z
      .string()
      .trim()
      .transform(normalizePhone)
      .refine((value) => /^9[0-9]{8}$/.test(value), "El celular debe tener 9 dígitos y empezar con 9."),
    correo: optionalEmail.optional().default(""),
    nivel: z.enum(["Inicial", "Primaria"]),
    grado: z.string().trim().min(2, "Selecciona un grado.").max(30),
    consent: z.boolean().refine((value) => value === true, {
      message: "Debes autorizar el tratamiento de tus datos.",
    }),
    website: z.string().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (!isValidGrade(data.nivel, data.grado)) {
      ctx.addIssue({
        code: "custom",
        path: ["grado"],
        message: "El grado no corresponde al nivel seleccionado.",
      });
    }
  });

export const contactSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  correo: z.string().trim().email("Ingresa un correo válido.").max(120),
  mensaje: z.string().trim().min(5, "Escribe tu mensaje.").max(2000),
  consent: z.boolean().refine((value) => value === true, {
    message: "Debes autorizar el tratamiento de tus datos.",
  }),
  website: z.string().max(200).optional().default(""),
});

export const chatReservationSchema = z.object({
  intent: z.boolean(),
  apoderado: z.string().max(120),
  celular: z.string().max(20),
  nivel: z.union([z.literal(""), z.enum(["Inicial", "Primaria"])]),
  grado: z.string().max(30),
  consent: z.boolean(),
  done: z.boolean(),
  pendingField: z.enum(["", "apoderado", "celular", "nivel", "grado", "consent"]),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1, "Escribe una consulta.").max(500, "El mensaje no puede superar los 500 caracteres."),
  reservation: chatReservationSchema.optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres.").max(200),
});

export type AdmissionInput = z.infer<typeof admissionSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ChatInput = z.infer<typeof chatSchema>;
