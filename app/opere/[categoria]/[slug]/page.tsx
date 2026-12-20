import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { GALLERIA, MOVED, OPERE, findProject, type Block, type Copy, type Page } from "@/app/content";
import { Arrow } from "@/app/components/Arrow";
import AskForCopy from "@/app/components/AskForCopy";
import Back from "@/app/components/Back";
import BookSwiper, { type Sheet } from "@/app/components/BookSwiper";
import CastStrip from "@/app/components/CastStrip";
import EmbedPlayer from "@/app/components/EmbedPlayer";
import Leaves from "@/app/components/Leaves";
import LoopVideo from "@/app/components/LoopVideo";
import PlateFigure from "@/app/components/PlateFigure";
import Slides from "@/app/components/Slides";
import Testi from "@/app/components/Testi";
import PageHeader from "@/app/components/PageHeader";
import PageTransition from "@/app/components/PageTransition";
import { T } from "@/app/components/T";
import { opereHref } from "@/app/lib/opereHash";
import { backgroundFor } from "../../backgrounds";

type Params = { categoria: string; slug: string };

/** Every project, prerendered: the whole manifest is a local constant, so there
 *  is nothing to fetch and no reason for any of these to be dynamic. And every
 *  address a project moved away from (MOVED), so a link shared before the move
 *  still lands — on a page that forwards to where the work is now. */
export function generateStaticParams(): Params[] {
  return [
    ...OPERE.categories.flatMap((c) =>
      c.projects.map((p) => ({ categoria: c.slug, slug: p.slug })),
    ),
    ...MOVED.map(({ categoria, slug }) => ({ categoria, slug })),
  ];
}

/** A printed page as the book swiper takes it: the picture, the larger file
 *  the magnifier opens, and its name — and nothing of the words beside it,
 *  which the swiper does not show and the client need not be sent. */
const sheet = ({ src, width, height, zoom, caption }: Page): Sheet => ({
  src,
  width,
  height,
  zoom,
  caption,
});

/** The swiper's room runs the width of the screen, out of the frame's
 *  gutters: its wall fades into the page at the edges, and a room boxed
 *  in by the gutters showed those edges as a band down each side. */
const BLEED = "mx-[calc(50%-50vw)]";

/** Where a moved address forwards to, or null for one that never moved. */
function movedTo({ categoria, slug }: Params): string | null {
  return MOVED.find((m) => m.categoria === categoria && m.slug === slug)?.to ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  // A forwarding page is not a page of its own to a search engine.
  if (movedTo({ categoria, slug })) return { robots: { index: false } };
  const found = findProject(categoria, slug);
  if (!found) return {};
  // A tab title cannot carry two languages the way <T> can, so it takes the
  // Italian — the same choice the root layout already makes with lang="it".
  return { title: `${found.project.title.it} — STROMA` };
}

/**
 * The blocks of a project's prose. A paragraph followed by a plate makes a
 * pair, and a pair sits in two columns on a wide screen — text and plate side
 * by side, the sides swapping from one pair to the next, so the eye zigzags
 * down the page instead of reading a column and then a column. On a phone the
 * plate simply follows its paragraph. Anything not in a pair runs the frame:
 * a lone paragraph, a lone plate (a `wide` one is always alone), a quotation,
 * a numbered list with the line that introduces it.
 */
function Prose({ body }: { body: Block[] }) {
  const list = (items: Copy[]) => (
    <ol className="flex list-decimal flex-col gap-[0.8svh] pl-[1.6em] marker:text-bone/40">
      {items.map((item) => (
        <li key={item.it}>
          <T c={item} />
        </li>
      ))}
    </ol>
  );
  const rows: ReactNode[] = [];
  let pairs = 0;
  for (let i = 0; i < body.length; i++) {
    const block = body[i];
    const next = body[i + 1];
    if ("quote" in block) {
      rows.push(
        <blockquote
          key={block.quote.it}
          className="my-[2svh] border-l border-bone/25 pl-[4vw] md:pl-[1.5vw]"
        >
          <p className="italic text-bone/80">
            <span aria-hidden>&ldquo;</span>
            <T c={block.quote} />
            <span aria-hidden>&rdquo;</span>
          </p>
          <footer className="t-meta mt-[1svh] text-bone/50">
            &mdash; {block.cite}
          </footer>
        </blockquote>,
      );
    } else if ("figure" in block) {
      rows.push(
        <PlateFigure key={block.figure.src} plate={block.figure} wide={block.wide} />,
      );
    } else if ("list" in block) {
      rows.push(<div key={`list-${i}`}>{list(block.list)}</div>);
    } else if (next && "list" in next) {
      // The line that introduces a list stays close to it, however wide the
      // gap between the other rows.
      rows.push(
        <div key={block.it} className="flex flex-col gap-[2svh]">
          <p>
            <T c={block} />
          </p>
          {list(next.list)}
        </div>,
      );
      i++;
    } else if (next && "figure" in next && !next.wide) {
      const flip = pairs++ % 2 === 1;
      rows.push(
        <div
          key={next.figure.src}
          className="md:grid md:grid-cols-2 md:items-center md:gap-[4vw]"
        >
          <p className={flip ? "md:order-2" : undefined}>
            <T c={block} />
          </p>
          <PlateFigure
            plate={next.figure}
            className={flip ? "md:order-1" : undefined}
          />
        </div>,
      );
      i++;
    } else {
      rows.push(
        <p key={block.it}>
          <T c={block} />
        </p>,
      );
    }
  }
  return rows;
}

/**
 * The page at an address a work moved away from. A static export has no
 * server to answer with a redirect status, and Next's own `redirect()` lands
 * only in the JS payload — so the forward is written into the HTML itself:
 * a refresh at once (React hoists the <meta> into <head>), and the link
 * spelled out for whoever's browser does not follow it.
 */
function Forward({ to }: { to: string }) {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-carbon px-5">
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <a href={to} className="t-meta text-bone underline underline-offset-4 hover:text-flesh">
        {to}
      </a>
    </div>
  );
}

/**
 * One project.
 *
 * Deliberately outside ScrollShell, and therefore on the browser's own scroll:
 * a panel that snaps is no place to read. That also rules out TopBar, which is
 * built on the scroll store — the page carries its own thin chrome instead
 * (PageHeader): a way back, Instagram and the language. The wordmark is
 * "home"; the way back, top left and again at the foot, goes to the grid this
 * page was opened from
 * (`/#opere/<categoria>`), so a reader browsing a discipline never has to
 * descend the landing again.
 *
 * A server component: <T> and <LangToggle> bring their own client boundary, and
 * the language itself arrives before first paint from LANG_BOOT plus the CSS
 * rule on html[data-lang]. Nothing here needs to know which one is showing.
 *
 * Beyond the prose, everything is optional per project and simply absent when
 * the manifest does not carry it: a wide picture to open on (`banner`), a
 * player (`video`), the work's own picture beside the text (`cover`), a
 * printed work as a book to leaf through, its
 * words under it (`pages`), a reader to leaf through the
 * work itself (`leaves`), texts as little books on a shelf, read one at a
 * time in a popup (`testi`), a closing piece set apart at the foot (`coda`),
 * the strip of faces (`cast`), a film's printed piece with the file to print
 * it from, turned over in the book swiper (`fanzine`), and where to ask for a
 * printed copy (`copies`). A text or a series of images gets none of these
 * and reads exactly as before.
 */
export default async function ProjectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { categoria, slug } = await params;
  const to = movedTo({ categoria, slug });
  if (to) return <Forward to={to} />;
  const found = findProject(categoria, slug);
  if (!found) notFound();
  const { category, project } = found;

  // `overflow-x-clip`: a turning leaf slides partly off the side of a phone
  // (Leaves), and the page must not grow a sideways scroll while it does.
  return (
    <PageTransition>
      <div className="relative min-h-[100svh] overflow-x-clip bg-carbon">
        {backgroundFor(categoria, slug)}

        <PageHeader back={{ href: opereHref(categoria), label: OPERE.toWorks }} />

        {/* A wide frame, not a wide column: the eyebrow, the title, the author and
            the two rules run the whole 90rem, and only the prose keeps a reading
            measure — flush left inside it rather than boxed in the middle. */}
        <article className="relative mx-auto max-w-[90rem] px-5 pb-[16svh] md:px-8">
          <p className="t-meta text-bone/60">
            <T c={category.name} />
          </p>

          {/* 12vw on a phone: DECEMBER still fits between the gutters at 320px.
              TODO: CALENDARIO is wider still and runs off the right edge. */}
          <h1 className="t-cubital mt-[2svh] text-[12vw] md:text-[4.2vw]">
            <T c={project.title} />
          </h1>

          {/* Who made it. The medium (`meta`) is the grid card's line, not the
              page's: the eyebrow and the title already say what this is. */}
          {project.author && (
            <p className="t-meta mt-[1.6svh] text-bone/80">{project.author}</p>
          )}

          <div className="rule mt-[4svh] w-full" />

          {/* The wide picture a page opens on: an event's horizontal poster.
              The h1 above it already says what is printed on it. */}
          {project.banner && (
            <Image
              src={project.banner.src}
              width={project.banner.width}
              height={project.banner.height}
              sizes="(max-width: 90rem) 100vw, 90rem"
              alt=""
              /* The largest thing on the first screen. */
              fetchPriority="high"
              loading="eager"
              className="mt-[4svh] h-auto w-full"
            />
          )}

          {/* The player. A clip of our own plays in a <video> on a loop; a link
              plays in an <iframe> with the platform's own embed URL, loaded only
              once the visitor presses play — and a low band until then, opening
              to 16:9 on the press (see EmbedPlayer). A film announced
              before either exists gets one line saying so, not the frame: an
              empty 16:9 box the width of the page filled the whole first screen
              and read as the end of the page, so nobody scrolled on to the text. */}
          {project.video &&
            (project.video.sources ? (
              <figure className="mt-[4svh] aspect-video w-full border border-bone/15 bg-ink">
                <LoopVideo
                  sources={project.video.sources}
                  className="h-full w-full object-cover"
                />
              </figure>
            ) : project.video.embed ? (
              <EmbedPlayer
                embed={project.video.embed}
                title={project.title.it}
                className="mt-[4svh]"
              />
            ) : (
              <p className="t-meta mt-[4svh] inline-flex items-center gap-4 border border-bone/15 bg-ink py-3 pl-3 pr-6 text-bone/55">
                {/* The player's own play mark, dimmed: a film, not yet here. */}
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-bone/25"
                >
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5 fill-current">
                    <path d="M7 4.5v15l12-7.5z" />
                  </svg>
                </span>
                {/* What, then when — two lines, so a phone never breaks them
                    mid-phrase. */}
                <span className="flex flex-col gap-1">
                  <span className="text-bone/40">
                    <T c={project.meta} />
                  </span>
                  <span className="text-bone/75">
                    <T c={OPERE.soon} />
                  </span>
                </span>
              </p>
            ))}

          {/* The prose. A printed work (`pages`) shows the thing itself
              first, to leaf through as a book (BookSwiper), and its words
              under it in a reading column — the calendar's inside cover.
              Otherwise, with the work's own picture beside it — a poster —
              the text keeps a reading measure on the left and the picture
              takes the right-hand column, pushed to its far edge (on a phone
              it follows the text). Without one, the prose runs the whole
              frame, and a plate set between two paragraphs runs it too. Not
              when the project has leaves or a banner: then the cover is the
              grid card's picture only, and the sheets below, or the wide
              picture above, are what the page shows. */}
          {project.pages ? (
            <>
              <BookSwiper
                books={[{ id: slug, title: project.title, pages: project.pages.map(sheet) }]}
                className={`${BLEED} mt-[4svh] h-[86svh]`}
              />
              {/* `ch` measured on the type role's own font: see the note on
                  the poster's grid below. */}
              <div className="t-voice mt-[8svh] flex max-w-[62ch] flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                <Prose body={project.body} />
              </div>
            </>
          ) : project.cover && !project.leaves && !project.banner ? (
            <div className="mt-[4svh] md:grid md:grid-cols-[minmax(0,62ch)_1fr] md:items-start md:gap-[4vw]">
              {/* The type role lives on the wrapper, not on each paragraph,
                  because `ch` measures the font of the element it sits on: left
                  on a bare div this would have been 62 characters of the 16px
                  system sans (~500px), not of the serif actually being read.
                  Paragraphs inherit it. Same for the grid column above: `62ch`
                  is resolved on the grid, so it inherits the role too. */}
              <div className="t-voice flex max-w-[62ch] flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                <Prose body={project.body} />
              </div>

              <figure className="mt-[6svh] w-[70vw] md:mt-0 md:w-[22vw] md:justify-self-end">
                <Image
                  src={project.cover.src}
                  width={project.cover.width}
                  height={project.cover.height}
                  sizes="(max-width: 768px) 70vw, 22vw"
                  /* The caption names it; an attribute cannot carry two languages. */
                  alt=""
                  className="h-auto w-full"
                />
                <figcaption className="sr-only">
                  <T c={project.title} />
                </figcaption>
              </figure>
            </div>
          ) : (
            <div className="t-voice mt-[4svh] flex flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:gap-[6svh] md:text-[1.45vw]">
              <Prose body={project.body} />
            </div>
          )}

          {/* The work, leafed through one sheet at a time, under its own name and
              a few lines about it. */}
          {project.leaves && (
            <section className="mt-[10svh]">
              <h2 className="t-condensed text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                <T c={project.leaves.title} />
              </h2>
              {project.leaves.intro.length > 0 && (
                <div className="t-voice mt-[2.4svh] flex flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                  {project.leaves.intro.map((para) => (
                    <p key={para.it}>
                      <T c={para} />
                    </p>
                  ))}
                </div>
              )}
              <div className="mt-[5svh]">
                <Leaves items={project.leaves.items} />
              </div>
            </section>
          )}

          {/* The texts, in their groups: a shelf of little books under each
              group's own heading — or under none, when the page's title
              already names the lot — each opening full screen to be read. */}
          {project.testi?.map((group, i) => (
            <section
              key={group.title?.it ?? i}
              className={group.title ? "mt-[10svh]" : "mt-[8svh]"}
            >
              {group.title && (
                <h2 className="t-condensed mb-[3svh] text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                  <T c={group.title} />
                </h2>
              )}
              <Testi
                items={group.items}
                series={group.title ?? project.title}
                author={project.author}
                level={group.title ? 3 : 2}
                className={`${BLEED} h-[82svh]`}
              />
            </section>
          ))}

          {/* The closing piece, set apart: the clip on a loop, and its text. */}
          {project.coda && (
            <section className="mt-[10svh]">
              <div className="rule w-full" />
              <h2 className="t-condensed mt-[4svh] text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                <T c={project.coda.title} />
              </h2>
              <LoopVideo
                sources={project.coda.sources}
                className="mt-[4svh] aspect-video w-full bg-white"
              />
              <div className="t-voice mt-[4svh] flex max-w-[62ch] flex-col gap-[2svh] whitespace-pre-line text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                {project.coda.text.map((stanza) => (
                  <p key={stanza} lang="it">
                    {stanza}
                  </p>
                ))}
              </div>
            </section>
          )}

          {project.cast && project.cast.length > 0 && (
            <>
              <p className="t-meta mt-[8svh] text-bone/60">
                <T c={project.castTitle ?? OPERE.cast} />
              </p>
              <CastStrip cast={project.cast} />
            </>
          )}

          {/* The film's printed piece, near the foot and before the set's
              photographs: what it is, the file to print it from, the sheet
              itself, and the words printed on it.
              `id` is where its old address forwards to (MOVED). */}
          {project.fanzine && (
            <section id="fanzine" className="mt-[10svh] scroll-mt-[4svh]">
              <h2 className="t-condensed text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                <T c={project.fanzine.title} />
              </h2>
              <div className="t-voice mt-[2.4svh] flex max-w-[62ch] flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                {project.fanzine.intro.map((para) => (
                  <p key={para.it}>
                    <T c={para} />
                  </p>
                ))}
              </div>
              {/* A plain link with `download`: the file is ours, in public/,
                  so the browser saves it instead of opening it in a tab. */}
              <a
                href={project.fanzine.pdf}
                download
                className="group mt-[4svh] inline-flex items-center gap-3 text-bone transition-colors hover:text-flesh focus-visible:text-flesh"
              >
                <span className="flex size-[2.4em] shrink-0 items-center justify-center rounded-full border border-current/40 transition-colors group-hover:border-flesh group-focus-visible:border-flesh">
                  <Arrow dir={1} className="size-[52%] rotate-90" />
                </span>
                <span className="t-meta text-[0.8rem] md:text-[0.9rem]">
                  <T c={OPERE.download} />
                </span>
              </a>
              {/* The sheet itself, to turn over and look at closely. Two
                  pages are the two sides of one sheet: it turns over where
                  it stands rather than opening like a book. */}
              <BookSwiper
                books={[
                  {
                    id: "fanzine",
                    title: project.fanzine.title,
                    pages: project.fanzine.pages.map(sheet),
                    loose: project.fanzine.pages.length === 2,
                  },
                ]}
                className={`${BLEED} mt-[6svh] h-[80svh]`}
              />
              {/* What is printed on each side, where the sheet carries words
                  of its own (the cards' mottos). */}
              {project.fanzine.pages.map(
                (page) =>
                  page.text && (
                    <div key={page.src} className="mt-[4svh]">
                      <p className="t-meta text-bone/60">
                        <T c={page.name} />
                      </p>
                      <div className="t-voice mt-[1.6svh] flex max-w-[62ch] flex-col gap-[1.6svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
                        {page.text.map((line) => (
                          <p key={line.it}>
                            <T c={line} />
                          </p>
                        ))}
                      </div>
                    </div>
                  ),
              )}
            </section>
          )}

          {/* From the set: the photographs, one at a time, under their own name. */}
          {project.backstage && (
            <section className="mt-[10svh]">
              <h2 className="t-condensed text-[9vw] leading-[0.9] text-bone md:text-[3.2vw]">
                <T c={project.backstage.title} />
              </h2>
              <div className="mt-[5svh]">
                <Slides items={project.backstage.items} label={GALLERIA.photo} />
              </div>
            </section>
          )}

          {project.copies && (
            <>
              <div className="rule mt-[12svh] w-full" />
              <AskForCopy className="mt-[5svh]" />
            </>
          )}

          <div className="rule mt-[9svh] w-full" />
          <Back href={opereHref(categoria)} label={OPERE.toWorks} className="mt-[3svh] text-bone" />
        </article>
      </div>
    </PageTransition>
  );
}
