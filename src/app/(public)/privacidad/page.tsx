import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content/get-content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Política de tratamiento de datos personales de la I.E.P. Ventura (plantilla sujeta a validación del colegio).",
  alternates: { canonical: "/privacidad" },
  robots: { index: true, follow: true },
};

export default async function PrivacyPage() {
  const { settings } = await getContent();

  return (
    <article className="bg-white py-14">
      <div className="container-ventura max-w-3xl">
        <p className="rounded-2xl border border-ventura-yellow bg-ventura-yellow/15 px-5 py-4 text-sm font-semibold text-ventura-purple">
          Documento preliminar. Esta política es una plantilla base y será revisada y validada por
          el colegio antes de su publicación definitiva.
        </p>

        <h1 className="mt-8 text-3xl font-extrabold text-ventura-purple sm:text-4xl">
          Política de privacidad y tratamiento de datos personales
        </h1>
        <p className="mt-3 text-sm text-slate-500">Última actualización: diciembre de 2026.</p>

        <div className="prose-ventura mt-8">
          <h2>1. Responsable del tratamiento</h2>
          <p>
            I.E.P. Ventura, con domicilio en {settings.contact.address}, es responsable de los datos
            personales que se recogen a través de este sitio web.
          </p>

          <h2>2. Datos que recopilamos</h2>
          <p>
            A través de los formularios de admisión y contacto podemos recoger el nombre del
            apoderado, número de celular, correo electrónico, nivel y grado de interés, y el mensaje
            que decidas enviarnos. También registramos un hash técnico de la dirección IP para
            prevenir envíos abusivos; no almacenamos la IP en texto claro.
          </p>

          <h2>3. Finalidad</h2>
          <p>
            Usamos estos datos únicamente para atender consultas, gestionar solicitudes de admisión
            y coordinar con las familias los siguientes pasos del proceso. No vendemos ni cedemos
            datos personales a terceros con fines publicitarios.
          </p>

          <h2>4. Base legal y consentimiento</h2>
          <p>
            El tratamiento se basa en el consentimiento que otorgas al marcar la casilla
            correspondiente en cada formulario, conforme a la Ley N.º 29733, Ley de Protección de
            Datos Personales, y su reglamento.
          </p>

          <h2>5. Conservación</h2>
          <p>
            Conservaremos los datos durante el tiempo necesario para gestionar la consulta o el
            proceso de admisión, y luego durante los plazos que exija la normativa aplicable.
          </p>

          <h2>6. Derechos de las personas</h2>
          <p>
            Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición escribiendo
            a{" "}
            <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>. También
            puedes presentar una consulta en la sede del colegio.
          </p>

          <h2>7. Seguridad</h2>
          <p>
            Aplicamos medidas técnicas y organizativas razonables para proteger la información:
            acceso restringido por roles, cifrado en tránsito y registros de auditoría de las acciones
            del panel administrativo.
          </p>

          <h2>8. Cookies y almacenamiento local</h2>
          <p>
            Este sitio utiliza cookies necesarias para mantener la sesión de la intranet y
            preferencias de interfaz. No utilizamos cookies publicitarias ni de seguimiento de
            terceros.
          </p>

          <h2>9. Contacto</h2>
          <p>
            Para cualquier consulta sobre esta política, escríbenos a{" "}
            <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a> o llama al{" "}
            {settings.contact.phoneDisplay}.
          </p>

          <p className="mt-8 text-sm text-slate-500">
            Ver también el{" "}
            <Link href="/libro-de-reclamaciones" className="font-semibold text-ventura-purple underline">
              Libro de Reclamaciones
            </Link>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
