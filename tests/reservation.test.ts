import { describe, expect, it } from "vitest";
import {
  applyAnswer,
  missingField,
  parseConsent,
  parseGrade,
  wantsReservation,
} from "@/lib/chat/reservation";
import { emptyReservation, type ChatReservation } from "@/types/chat";

describe("detección de grado", () => {
  it("no asigna grado con un número suelto", () => {
    expect(parseGrade("5", "Inicial")).toBeNull();
    expect(parseGrade("3", "Primaria")).toBeNull();
  });

  it("acepta edad explícita en Inicial", () => {
    expect(parseGrade("5 años", "Inicial")).toBe("5 Años");
    expect(parseGrade("3 anos", "Inicial")).toBe("3 Años");
  });

  it("acepta grados explícitos de Primaria", () => {
    expect(parseGrade("3ro Grado", "Primaria")).toBe("3ro Grado");
    expect(parseGrade("1er grado", "Primaria")).toBe("1ro Grado");
    expect(parseGrade("6to", "Primaria")).toBe("6to Grado");
  });
});

describe("intención de reserva", () => {
  it("detecta reserva explícita", () => {
    expect(wantsReservation("Quiero reservar una vacante")).toBe(true);
    expect(wantsReservation("Quisiera matricularme")).toBe(true);
  });

  it("no confunde una consulta de matrícula con una reserva", () => {
    expect(wantsReservation("¿Cuánto cuesta la matrícula?")).toBe(false);
  });
});

describe("flujo por pasos", () => {
  it("rechaza una respuesta inválida de celular y la vuelve a pedir", () => {
    const state: ChatReservation = { ...emptyReservation, intent: true, pendingField: "celular" };
    const result = applyAnswer(state, "celular", "123");
    expect(result.accepted).toBe(false);
    expect(result.reservation.celular).toBe("");
  });

  it("completa los datos y el consentimiento", () => {
    let state: ChatReservation = { ...emptyReservation, intent: true, pendingField: "apoderado" };
    state = applyAnswer(state, "apoderado", "Ana Torres").reservation;
    expect(state.apoderado).toBe("Ana Torres");

    state = { ...state, pendingField: "celular" };
    state = applyAnswer(state, "celular", "924 984 609").reservation;
    expect(state.celular).toBe("924984609");

    state = { ...state, pendingField: "nivel" };
    state = applyAnswer(state, "nivel", "Primaria").reservation;
    expect(state.nivel).toBe("Primaria");

    state = { ...state, pendingField: "grado" };
    state = applyAnswer(state, "grado", "3ro Grado").reservation;
    expect(state.grado).toBe("3ro Grado");

    state = { ...state, pendingField: "consent" };
    state = applyAnswer(state, "consent", "sí").reservation;
    expect(state.consent).toBe(true);
    expect(missingField(state)).toBeNull();
  });
});

describe("consentimiento", () => {
  it("interpreta sí y no", () => {
    expect(parseConsent("sí")).toBe(true);
    expect(parseConsent("Acepto")).toBe(true);
    expect(parseConsent("no")).toBe(false);
    expect(parseConsent("tal vez")).toBeNull();
  });
});
