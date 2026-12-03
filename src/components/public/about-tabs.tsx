"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import type { AboutSettings } from "@/types/content";

const tabs = [
  { id: "metodologia", label: "Metodología" },
  { id: "mision", label: "Misión" },
  { id: "vision", label: "Visión" },
  { id: "historia", label: "Historia" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function AboutTabs({ about }: { about: AboutSettings }) {
  const [active, setActive] = useState<TabId>("metodologia");
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : (index - 1 + tabs.length) % tabs.length;
    setActive(tabs[next].id);
    buttonsRef.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Información institucional"
        className="flex flex-wrap gap-1 border-b border-ventura-border"
      >
        {tabs.map((tab, index) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                buttonsRef.current[index] = node;
              }}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`-mb-px border-b-4 px-4 py-2.5 text-sm font-bold transition ${
                selected
                  ? "border-ventura-yellow text-ventura-purple"
                  : "border-transparent text-slate-500 hover:text-ventura-purple"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        <div
          id="panel-metodologia"
          role="tabpanel"
          aria-labelledby="tab-metodologia"
          hidden={active !== "metodologia"}
          className="space-y-4 text-slate-600"
        >
          <p className="leading-relaxed">{about.methodology}</p>
          <ul className="space-y-2">
            {about.methodologyBullets.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ventura-gold-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div
          id="panel-mision"
          role="tabpanel"
          aria-labelledby="tab-mision"
          hidden={active !== "mision"}
          className="leading-relaxed text-slate-600"
        >
          <p>{about.mission}</p>
        </div>

        <div
          id="panel-vision"
          role="tabpanel"
          aria-labelledby="tab-vision"
          hidden={active !== "vision"}
          className="leading-relaxed text-slate-600"
        >
          <p>{about.vision}</p>
        </div>

        <div
          id="panel-historia"
          role="tabpanel"
          aria-labelledby="tab-historia"
          hidden={active !== "historia"}
          className="space-y-4 text-slate-600"
        >
          <p className="leading-relaxed">{about.history}</p>
          <ul className="space-y-2">
            {about.historyBullets.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ventura-gold-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
