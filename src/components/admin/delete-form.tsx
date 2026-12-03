"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteResourceAction } from "@/app/admin/actions/resources";
import type { ResourceKey } from "@/lib/admin/resources";

export function DeleteForm({
  resource,
  id,
  label,
}: {
  resource: ResourceKey;
  id: string;
  label: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50"
      >
        <Trash2 aria-hidden className="size-3.5" /> Eliminar
      </button>
    );
  }

  return (
    <form action={deleteResourceAction} className="inline-flex items-center gap-1">
      <input type="hidden" name="_resource" value={resource} />
      <input type="hidden" name="_id" value={id} />
      <span className="text-xs text-slate-600">¿Eliminar {label}?</span>
      <button
        type="submit"
        className="rounded-lg bg-red-600 px-2 py-1 text-xs font-bold text-white hover:bg-red-700"
      >
        Sí
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
      >
        No
      </button>
    </form>
  );
}
