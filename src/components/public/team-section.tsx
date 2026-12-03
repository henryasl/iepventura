import type { TeamMember } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";
import { getInitials, safeHttpUrl } from "@/lib/utils";

export function TeamSection({ team }: { team: TeamMember[] }) {
  if (!team.length) return null;

  return (
    <section id="equipo" className="bg-ventura-bg py-20">
      <div className="container-ventura">
        <SectionHeading
          eyebrow="Nuestro equipo"
          title="Personas que acompañan"
          description="Docentes y equipo directivo comprometidos con el aprendizaje de cada estudiante."
        />

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => {
            const photo = safeHttpUrl(member.photoUrl);
            return (
              <article key={member.id} className="text-center">
                <div className="mx-auto mb-4 flex size-36 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white shadow-card">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo}
                      alt={`Retrato de ${member.name}`}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="font-heading text-3xl font-extrabold text-ventura-purple">
                      {getInitials(member.name)}
                    </span>
                  )}
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-800">{member.name}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ventura-purple">
                  {member.roleTitle}
                </p>
                {member.bio ? (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{member.bio}</p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
