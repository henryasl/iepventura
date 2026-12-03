"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Send } from "lucide-react";
import { StatusMessage } from "@/components/ui/status-message";
import { GRADES_BY_LEVEL, type AdmissionLevel } from "@/lib/admission";

type FormState =
  | { tone: "success"; message: string }
  | { tone: "error"; message: string }
  | null;

export function AdmissionForm({ year }: { year: number }) {
  const [level, setLevel] = useState<AdmissionLevel>("Inicial");
  const [grade, setGrade] = useState(GRADES_BY_LEVEL.Inicial[0]);
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<FormState>(null);

  function onLevelChange(value: string) {
    const next = value === "Primaria" ? "Primaria" : "Inicial";
    setLevel(next);
    setGrade(GRADES_BY_LEVEL[next][0]);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState(null);
    setPending(true);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      apoderado: String(data.get("apoderado") ?? "").trim(),
      celular: String(data.get("celular") ?? "").trim(),
      correo: String(data.get("correo") ?? "").trim(),
      nivel: level,
      grado: grade,
      consent: data.get("consent") === "on",
      website: String(data.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/admission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !result?.ok) {
        setState({
          tone: "error",
          message: result?.error ?? "No pudimos registrar tu solicitud. Intenta nuevamente.",
        });
        return;
      }

      form.reset();
      setLevel("Inicial");
      setGrade(GRADES_BY_LEVEL.Inicial[0]);
      setState({
        tone: "success",
        message:
          "Solicitud enviada. Gracias por escribirnos; el colegio se comunicará contigo para coordinar los siguientes pasos.",
      });
    } catch {
      setState({
        tone: "error",
        message: "No pudimos registrar tu solicitud. Revisa tu conexión e intenta nuevamente.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-ventura-border bg-white p-6 shadow-soft sm:p-7"
      noValidate
    >
      <h3 className="font-heading text-xl font-extrabold text-ventura-purple">
        Solicitud de admisión {year}
      </h3>
      <p className="mt-1 text-sm text-slate-500">Completa los datos del apoderado y del estudiante.</p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="adm-apoderado" className="mb-1 block text-sm font-bold text-slate-700">
            Nombre del apoderado <span aria-hidden className="text-red-600">*</span>
          </label>
          <input
            id="adm-apoderado"
            name="apoderado"
            type="text"
            required
            minLength={3}
            maxLength={120}
            autoComplete="name"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="adm-celular" className="mb-1 block text-sm font-bold text-slate-700">
              Celular / WhatsApp <span aria-hidden className="text-red-600">*</span>
            </label>
            <input
              id="adm-celular"
              name="celular"
              type="tel"
              required
              inputMode="numeric"
              pattern="[0-9 ]{9,12}"
              maxLength={12}
              placeholder="999 000 000"
              autoComplete="tel"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="adm-correo" className="mb-1 block text-sm font-bold text-slate-700">
              Correo <span className="font-normal text-slate-500">(opcional)</span>
            </label>
            <input
              id="adm-correo"
              name="correo"
              type="email"
              maxLength={120}
              autoComplete="email"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="adm-nivel" className="mb-1 block text-sm font-bold text-slate-700">
              Nivel <span aria-hidden className="text-red-600">*</span>
            </label>
            <select
              id="adm-nivel"
              name="nivel"
              required
              value={level}
              onChange={(event) => onLevelChange(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
            >
              <option value="Inicial">Inicial</option>
              <option value="Primaria">Primaria</option>
            </select>
          </div>
          <div>
            <label htmlFor="adm-grado" className="mb-1 block text-sm font-bold text-slate-700">
              Grado <span aria-hidden className="text-red-600">*</span>
            </label>
            <select
              id="adm-grado"
              name="grado"
              required
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
            >
              {GRADES_BY_LEVEL[level].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="adm-website">No completar este campo</label>
          <input id="adm-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-0.5 size-4 rounded border-slate-300 accent-ventura-purple"
          />
          <span>
            Autorizo el tratamiento de mis datos para gestionar esta solicitud de admisión, según la{" "}
            <Link href="/privacidad" className="font-semibold text-ventura-purple underline">
              política de privacidad
            </Link>
            . <span aria-hidden className="text-red-600">*</span>
          </span>
        </label>
      </div>

      {state ? (
        <div className="mt-4">
          <StatusMessage tone={state.tone}>{state.message}</StatusMessage>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ventura-purple px-6 py-3 font-bold text-white shadow-lg transition hover:bg-ventura-light disabled:opacity-60"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Send aria-hidden className="size-4" />
        )}
        {pending ? "Enviando…" : "Enviar solicitud"}
      </button>
      <p className="mt-3 text-center text-xs text-slate-500">
        Tus datos solo se usan para responder a esta solicitud.
      </p>
    </form>
  );
}
