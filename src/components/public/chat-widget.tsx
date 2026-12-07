"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/admission";
import { emptyReservation, type ChatReservation } from "@/types/chat";
import { WhatsAppIcon } from "./whatsapp-icon";

interface Message {
  role: "user" | "bot";
  text: string;
}

const whatsappTopics = ["Matrícula", "Ingreso nuevo", "Pensiones", "Vacantes"];

export function ChatWidget({
  whatsapp,
  schoolName,
}: {
  whatsapp: string;
  schoolName: string;
}) {
  const [open, setOpen] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hola. ¿Deseas información o reservar una vacante?" },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservation, setReservation] = useState<ChatReservation>(emptyReservation);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatPanelRef = useRef<HTMLDivElement>(null);
  const waMenuRef = useRef<HTMLDivElement>(null);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  const waButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  // Cierra el chat y el menú de WhatsApp al hacer clic fuera de ellos.
  useEffect(() => {
    if (!open && !waOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (chatPanelRef.current?.contains(target)) return;
      if (waMenuRef.current?.contains(target)) return;
      if (chatButtonRef.current?.contains(target)) return;
      if (waButtonRef.current?.contains(target)) return;

      setOpen(false);
      setWaOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setWaOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, waOpen]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    setError(null);
    setPending(true);
    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, reservation }),
      });
      const result = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            answer?: string;
            error?: string;
            reservation?: ChatReservation;
          }
        | null;

      if (!response.ok || !result?.ok) {
        setError(result?.error ?? "No pudimos responder. Intenta nuevamente.");
        return;
      }

      if (result.reservation) setReservation(result.reservation);
      setMessages((current) => [
        ...current,
        { role: "bot", text: result.answer ?? "¿Deseas Inicial o Primaria y qué grado?" },
      ]);
    } catch {
      setError("No pudimos responder. Revisa tu conexión e intenta otra vez.");
    } finally {
      setPending(false);
    }
  }

  function openWhatsApp(topic: string) {
    const text = `Hola, vengo de la web de ${schoolName}. Deseo información sobre: ${topic}. ¿Me pueden orientar, por favor?`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setWaOpen(false);
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
        {waOpen ? (
          <div
            ref={waMenuRef}
            className="w-56 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl"
          >
            <p className="mb-2 text-sm font-bold text-ventura-purple">Escríbenos por WhatsApp</p>
            <div className="space-y-1.5">
              {whatsappTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => openWhatsApp(topic)}
                  className="w-full rounded-xl bg-slate-50 px-3 py-2 text-left text-sm hover:bg-slate-100"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <button
            ref={chatButtonRef}
            type="button"
            onClick={() => {
              setOpen((value) => !value);
              setWaOpen(false);
            }}
            aria-expanded={open}
            aria-controls="chat-panel"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ventura-purple px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:bg-ventura-light"
          >
            <MessageCircle aria-hidden className="size-5" />
            Chat
          </button>
          <button
            ref={waButtonRef}
            type="button"
            onClick={() => {
              setWaOpen((value) => !value);
              setOpen(false);
            }}
            aria-expanded={waOpen}
            aria-label="Abrir opciones de WhatsApp"
            className="inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:brightness-95"
          >
            <WhatsAppIcon className="size-7" />
          </button>
        </div>
      </div>

      {open ? (
        <div
          ref={chatPanelRef}
          id="chat-panel"
          role="dialog"
          aria-label="Asistente virtual de Ventura"
          className="fixed bottom-24 right-3 z-40 flex max-h-[70vh] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-5"
        >
          <div className="flex items-center justify-between bg-ventura-purple p-4 text-white">
            <div>
              <p className="font-bold">Asistente Ventura</p>
              <p className="text-xs text-purple-100">Respuestas breves · Admisión</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white/10"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div
            ref={messagesRef}
            aria-live="polite"
            aria-relevant="additions"
            className="h-80 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
          >
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={
                  message.role === "user"
                    ? "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-ventura-purple px-3 py-2 text-sm text-white"
                    : "mr-auto w-fit max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                }
              >
                {message.text}
              </p>
            ))}
            {pending ? (
              <p className="mr-auto flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
                <Loader2 aria-hidden className="size-4 animate-spin" />
                Escribiendo…
              </p>
            ) : null}
          </div>

          {error ? (
            <p role="alert" className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-800">
              {error}
            </p>
          ) : null}

          <form onSubmit={onSubmit} className="border-t border-slate-200 bg-white p-3">
            <div className="flex gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Escribe tu consulta
              </label>
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, MAX_CHAT_MESSAGE_LENGTH))}
                maxLength={MAX_CHAT_MESSAGE_LENGTH}
                placeholder="Escribe tu consulta…"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-ventura-purple focus:outline-none"
              />
              <button
                type="submit"
                disabled={pending || !input.trim()}
                aria-label="Enviar mensaje"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-ventura-yellow text-ventura-purple disabled:opacity-50"
              >
                {pending ? (
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                ) : (
                  <Send aria-hidden className="size-4" />
                )}
              </button>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Si deseas reservar, escribe: “Quiero reservar vacante”.</span>
              <span aria-live="polite">
                {input.length}/{MAX_CHAT_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}