"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Send } from "lucide-react";
import { StatusMessage } from "@/components/ui/status-message";

type FormState =
  | { tone: "success"; message: string }
  | { tone: "error"; message: string }
  | null;

export function ContactForm() {
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState(null);
    setPending(true);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      nombre: String(data.get("nombre") ?? "").trim(),
      correo: String(data.get("correo") ?? "").trim(),
      mensaje: String(data.get("mensaje") ?? "").trim(),
      consent: data.get("consent") === "on",
      website: String(data.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/message", {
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
          message: result?.error ?? "No pudimos enviar el mensaje. Intenta nuevamente.",
        });
        return;
      }

      form.reset();
      setState({
        tone: "success",
        message: "Mensaje enviado. Gracias por escribirnos; te responderemos pronto.",
      });
    } catch {
      setState({
        tone: "error",
        message: "No pudimos enviar el mensaje. Revisa tu conexión e intenta otra vez.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <div>
        <label htmlFor="contact-nombre" className="mb-1 block text-xs font-bold text-purple-100">
          Tu nombre
        </label>
        <input
          id="contact-nombre"
          name="nombre"
          type="text"
          required
          minLength={2}
          maxLength={120}
          autoComplete="name"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-purple-200/60 focus:border-ventura-yellow focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="contact-correo" className="mb-1 block text-xs font-bold text-purple-100">
          Tu correo
        </label>
        <input
          id="contact-correo"
          name="correo"
          type="email"
          required
          maxLength={120}
          autoComplete="email"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-purple-200/60 focus:border-ventura-yellow focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="contact-mensaje" className="mb-1 block text-xs font-bold text-purple-100">
          Mensaje
        </label>
        <textarea
          id="contact-mensaje"
          name="mensaje"
          required
          rows={3}
          minLength={5}
          maxLength={2000}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-purple-200/60 focus:border-ventura-yellow focus:outline-none"
          placeholder="Cuéntanos cómo podemos ayudarte"
        />
      </div>

      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">No completar este campo</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-2 text-xs leading-relaxed text-purple-100">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 size-4 rounded border-white/30 bg-white/10 accent-ventura-yellow"
        />
        <span>
          Autorizo el tratamiento de mis datos para responder esta consulta, según la{" "}
          <Link href="/privacidad" className="underline hover:text-ventura-yellow">
            política de privacidad
          </Link>
          .
        </span>
      </label>

      {state ? <StatusMessage tone={state.tone}>{state.message}</StatusMessage> : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ventura-yellow px-5 py-2.5 text-sm font-extrabold text-ventura-purple transition hover:brightness-95 disabled:opacity-60"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Send aria-hidden className="size-4" />
        )}
        {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
