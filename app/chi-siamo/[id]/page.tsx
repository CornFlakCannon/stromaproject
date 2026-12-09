import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHI_SIAMO, creditsOf, findMember } from "@/app/content";
import { Arrow } from "@/app/components/Arrow";
import Back from "@/app/components/Back";
import PageHeader from "@/app/components/PageHeader";
import PageTransition from "@/app/components/PageTransition";
import Portrait from "@/app/components/Portrait";
import Slides from "@/app/components/Slides";
import { T } from "@/app/components/T";
import { chiSiamoHref } from "@/app/lib/chiSiamoHash";

type Params = { id: string };

/** Every member, prerendered: the list is a local constant. */
export function generateStaticParams(): Params[] {
  return CHI_SIAMO.items.map((m) => ({ id: m.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const member = findMember(id);
  return member ? { title: `${member.name} — STROMA` } : {};
}

/**
 * One member's portfolio, opened from the Chi siamo panel.
 *
 * Outside ScrollShell, on the browser's own scroll, with PageHeader for chrome
 * — the shape of a project's page, so the two read as one site. The way back
 * goes to the panel (`/#chi-siamo`), not to the top of the landing.
 *
 * The face and the words first: the portrait, the line in their voice, the
 * path, and their links (**Elsewhere**). Then two things, each present only
 * when there is something in it:
 *
 * - the works with Stroma they are credited on, read off the credits
 *   (`creditsOf`), so nothing here is typed twice — a list with no heading
 *   of its own: the titles say what it is;
 * - **Works** — their own, outside Stroma, one at a time (Slides).
 */
export default async function MemberPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const member = findMember(id);
  if (!member) notFound();
  const credits = creditsOf(member.name);

  return (
    <PageTransition>
      <div className="relative min-h-[100svh] overflow-x-clip bg-carbon">
        <PageHeader back={{ href: chiSiamoHref(member.id), label: CHI_SIAMO.back }} />

        <article className="relative mx-auto max-w-[90rem] px-5 pb-[16svh] md:px-8">
          <p className="t-meta text-bone/60">
            <T c={CHI_SIAMO.title} />
          </p>

          {/* 9.5vw on a phone: a surname is one unbreakable word at 125% stretch,
              and FRABETTI has to fit between the gutters of a 320px screen. */}
          <h1 className="t-cubital mt-[2svh] text-[9.5vw] md:text-[4.2vw]">{member.name}</h1>
          <p className="t-meta mt-[1.6svh] text-viola">
            <T c={member.role} />
          </p>

          <div className="rule mt-[4svh] w-full" />

          <div className="mt-[4svh] flex flex-col gap-[5svh] md:grid md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:items-start md:gap-[4vw]">
            <div className="aspect-[3/4] w-[70vw] md:w-full">
              <Portrait
                person={member}
                sizes="(max-width: 768px) 70vw, 30vw"
                className="h-full w-full"
              />
            </div>

            <div className="flex flex-col gap-[4svh]">
              {member.bio && (
                <p className="t-voice max-w-[40ch] text-[6vw] text-bone/90 md:text-[2.2vw]">
                  <T c={member.bio} />
                </p>
              )}

              {/* A path still being written is left out whole — a heading over
                  nothing reads as a fault, not as a pause. */}
              {member.cv.length > 0 && (
                <div className="flex max-w-[62ch] flex-col gap-[1.4svh]">
                  <p className="t-meta text-bone/55">
                    <T c={CHI_SIAMO.percorso} />
                  </p>
                  {member.cv.map((line) => (
                    <p key={line.it} className="t-voice text-[4.6vw] text-bone/75 md:text-[1.35vw]">
                      <T c={line} />
                    </p>
                  ))}
                </div>
              )}

              {member.links && member.links.length > 0 && (
                <div className="flex flex-col gap-[1svh]">
                  <p className="t-meta text-bone/55">
                    <T c={CHI_SIAMO.elsewhere} />
                  </p>
                  <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    {member.links.map((l) => (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          className="t-condensed text-[6vw] text-bone transition-colors hover:text-flesh focus-visible:text-flesh md:text-[1.8vw]"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* The works with Stroma: one ruled line per work — the title, then
              what it is and the part they played. A list rather than cards:
              most of these works already have their picture on their own
              page, one click on. */}
          {credits.length > 0 && (
            <ul className="mt-[12svh] border-t border-bone/15">
              {credits.map((c) => (
                <li key={c.href} className="border-b border-bone/15">
                  <Link
                    href={c.href}
                    transitionTypes={["nav-forward"]}
                    className="group flex items-center gap-4 py-[2.4svh] md:gap-8"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-[0.8svh] md:flex-row md:items-baseline md:justify-between md:gap-8">
                      <span className="t-condensed text-[6.4vw] text-bone transition-colors group-hover:text-flesh group-focus-visible:text-flesh md:text-[2.2vw]">
                        <T c={c.title} />
                      </span>
                      <span className="t-meta text-bone/55">
                        <T c={c.kind} />
                        {c.role && (
                          <>
                            {" · "}
                            <T c={c.role} />
                          </>
                        )}
                      </span>
                    </span>
                    <Arrow
                      dir={1}
                      className="size-5 shrink-0 text-bone/40 transition-colors group-hover:text-flesh group-focus-visible:text-flesh"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* Their own work, outside Stroma, one picture at a time. */}
          {member.works && member.works.length > 0 && (
            <section className="mt-[12svh]">
              <h2 className="t-condensed text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                <T c={CHI_SIAMO.works} />
              </h2>
              <div className="mt-[5svh]">
                <Slides items={member.works} label={CHI_SIAMO.work} />
              </div>
            </section>
          )}

          <div className="rule mt-[9svh] w-full" />
          <Back href={chiSiamoHref(member.id)} label={CHI_SIAMO.back} className="mt-[3svh] text-bone" />
        </article>
      </div>
    </PageTransition>
  );
}
