import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-ventura flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-heading text-6xl font-extrabold text-ventura-purple">404</p>
      <h1 className="mt-4 text-2xl font-extrabold text-ventura-purple">Página no encontrada</h1>
      <p className="mt-2 text-slate-600">La página que buscas no existe o fue movida.</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-ventura-purple px-6 py-2.5 font-bold text-white hover:bg-ventura-light"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
