"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Lottie = dynamic(() => import("lottie-react").then((mod) => mod.Lottie), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function HeroFallback() {
  return (
    <div className="flex h-[320px] items-center justify-center" aria-hidden="true">
      <div className="blob h-56 w-56 animate-pulse bg-ventura-yellow/30" />
    </div>
  );
}

/** La animación se carga después del primer render para no bloquear el hero. */
export function LottieHero() {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let active = true;
    import("@/assets/student.json")
      .then((module) => {
        if (active) setAnimationData(module.default as Record<string, unknown>);
      })
      .catch(() => {
        // Si falla la carga, queda el respaldo decorativo.
      });
    return () => {
      active = false;
    };
  }, []);

  if (!animationData) return <HeroFallback />;

  return (
    <div aria-hidden="true" className="mx-auto h-[320px] w-full max-w-md">
      <Lottie src={animationData} loop autoplay className="h-full w-full" />
    </div>
  );
}