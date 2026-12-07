import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, Laptop, MapPin, Star, Trophy, Users } from "lucide-react";
import type { HeroSettings } from "@/types/content";

const benefitIcons = [BookOpen, Laptop, Users, Trophy];

export function Hero({
  hero,
  admissionYear,
}: {
  hero: HeroSettings;
  admissionYear: number;
}) {
  const isRemoteImage = hero.imageUrl.startsWith("http");

  return (
    <section id="inicio" className="relative scroll-mt-24 overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="blob absolute -right-32 -top-32 h-[420px] w-[520px] animate-floaty bg-purple-100/70"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-20 -left-20 h-72 w-72 animate-floaty rounded-full bg-ventura-yellow/15"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-24 right-0 h-40 w-40 rounded-full bg-ventura-yellow/10 blur-2xl"
      />

      <div className="container-ventura relative pt-8 md:pt-12">
        <div className="grid items-center gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div className="text-center lg:text-left">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-ventura-yellow bg-ventura-yellow/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-ventura-purple">
              <Star aria-hidden className="size-3.5 fill-ventura-yellow text-ventura-yellow" />
              {hero.eyebrow}
            </span>

            <h1 className="mt-5 animate-fade-up text-4xl font-extrabold leading-[1.08] tracking-tight text-ventura-purple sm:text-5xl lg:text-[3.4rem]" style={{ animationDelay: "80ms" }}>
              {hero.title}{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 -z-0 h-4 -rotate-1 bg-ventura-yellow/70 sm:h-5"
                />
                <span className="relative">{hero.highlight}</span>
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl animate-fade-up text-base leading-relaxed text-slate-600 md:text-lg lg:mx-0" style={{ animationDelay: "150ms" }}>
              {hero.description}
            </p>

            <div className="mt-7 flex animate-fade-up flex-col justify-center gap-3 sm:flex-row lg:justify-start" style={{ animationDelay: "220ms" }}>
              <Link
                href={hero.primaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ventura-purple px-7 py-3 font-bold text-white shadow-lg transition hover:bg-ventura-light"
              >
                {hero.primaryLabel}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href={hero.secondaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ventura-purple bg-white px-7 py-3 font-bold text-ventura-purple transition hover:bg-purple-50"
              >
                {hero.secondaryLabel}
                <ArrowDown aria-hidden className="size-4" />
              </Link>
            </div>

            <p className="mt-5 inline-flex animate-fade-up items-center gap-2 text-sm font-semibold text-slate-500" style={{ animationDelay: "290ms" }}>
              <MapPin aria-hidden className="size-4 shrink-0 text-ventura-purple" />
              <span>
                {hero.location} · Admisión {admissionYear}
              </span>
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-x-10 bottom-2 h-24 rounded-full bg-ventura-yellow/20 blur-2xl"
            />
            {isRemoteImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hero.imageUrl}
                alt={hero.imageAlt}
                className="relative h-auto w-full object-contain"
                loading="eager"
                fetchPriority="high"
              />
            ) : (
              <Image
                src={hero.imageUrl}
                alt={hero.imageAlt}
                width={1751}
                height={992}
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="relative h-auto w-full object-contain"
              />
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-ventura-border py-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-ventura-border">
          {hero.benefits.map((benefit, index) => {
            const Icon = benefitIcons[index % benefitIcons.length];
            return (
              <div key={benefit.title} className="flex items-center gap-3 lg:justify-center lg:px-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ventura-purple text-ventura-yellow">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-ventura-purple">
                    {benefit.title}
                  </span>
                  <span className="block text-xs text-slate-500">{benefit.detail}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}