"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import {
  saveResourceAction,
  type ResourceActionState,
} from "@/app/admin/actions/resources";
import type { ResourceField, ResourceKey } from "@/lib/admin/resources";
import { StatusMessage } from "@/components/ui/status-message";

const initialState: ResourceActionState = { ok: false };

export type FormValues = Record<string, string | number | boolean | string[] | null | undefined>;

export function ResourceForm({
  resource,
  fields,
  initial,
  id,
  backHref,
  singular,
}: {
  resource: ResourceKey;
  fields: ResourceField[];
  initial: FormValues;
  id?: string;
  backHref: string;
  singular: string;
}) {
  const [state, action, pending] = useActionState(saveResourceAction, initialState);

  const valueFor = (name: string): string => {
    const value = initial[name];
    if (Array.isArray(value)) return value.join("\n");
    if (value === null || value === undefined) return "";
    return String(value);
  };

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="_resource" value={resource} />
      <input type="hidden" name="_id" value={id ?? ""} />

      {state.message ? <StatusMessage tone="error">{state.message}</StatusMessage> : null}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5">
          {fields.map((field) => {
            const inputId = `field-${field.name}`;
            const common =
              "w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none";

            if (field.type === "checkbox") {
              return (
                <label key={field.name} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <input
                    id={inputId}
                    name={field.name}
                    type="checkbox"
                    defaultChecked={Boolean(initial[field.name])}
                    className="size-4 rounded border-slate-300 accent-ventura-purple"
                  />
                  {field.label}
                  {field.help ? (
                    <span className="text-xs font-normal text-slate-500">{field.help}</span>
                  ) : null}
                </label>
              );
            }

            return (
              <div key={field.name}>
                <label htmlFor={inputId} className="mb-1 block text-sm font-bold text-slate-700">
                  {field.label}
                  {field.required ? <span aria-hidden className="ml-1 text-red-600">*</span> : null}
                </label>

                {field.type === "textarea" || field.type === "markdown" || field.type === "lines" ? (
                  <textarea
                    id={inputId}
                    name={field.name}
                    defaultValue={valueFor(field.name)}
                    rows={field.rows ?? 4}
                    placeholder={field.placeholder}
                    className={`${common} ${field.type === "markdown" ? "font-mono text-xs leading-relaxed" : ""}`}
                  />
                ) : field.type === "select" ? (
                  <select
                    id={inputId}
                    name={field.name}
                    defaultValue={valueFor(field.name)}
                    className={common}
                  >
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={inputId}
                    name={field.name}
                    type={field.type === "number" ? "number" : "text"}
                    min={field.type === "number" ? 0 : undefined}
                    max={field.type === "number" ? 999 : undefined}
                    defaultValue={valueFor(field.name)}
                    placeholder={field.placeholder}
                    className={common}
                  />
                )}

                {field.help ? (
                  <p className="mt-1 text-xs text-slate-500">{field.help}</p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ventura-purple px-6 py-2.5 font-bold text-white hover:bg-ventura-light disabled:opacity-60"
        >
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />}
          {pending ? "Guardando…" : `Guardar ${singular}`}
        </button>
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-6 py-2.5 font-bold text-slate-700 hover:bg-slate-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
