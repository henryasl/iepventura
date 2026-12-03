"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Promotion } from "@/types/content";

export function PromoBar({ promotion }: { promotion: Promotion | null }) {
  const [visible, setVisible] = useState(true);

  if (!promotion || !visible) return null;

  const dismiss = () => setVisible(false);

  return (
    <div className="bg-ventura-yellow text-ventura-purple">
      <div className="container-ventura flex items-center justify-between gap-3 py-2 text-sm">
        <p className="font-bold">
          <Link href="/#admision" className="underline decoration-2 underline-offset-4">
            {promotion.title}
          </Link>
          <span className="ml-2 hidden font-semibold sm:inline">{promotion.detail}</span>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar aviso de promoción"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-ventura-purple/10"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}