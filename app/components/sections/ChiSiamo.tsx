"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { SDiv, SNAP, Section, useScrollNav } from "@/app/scrollkit";
import { CHI_SIAMO, type Member } from "@/app/content";
import { isChiSiamoHash, writeChiSiamoHash } from "@/app/lib/chiSiamoHash";
import Portrait from "../Portrait";
import { T } from "../T";
import { BEAT, PLAY, rise, riseHeavy, settleIn } from "./motion";

/* Widened, as findMember does: the optional fields would otherwise vanish. */
const PEOPLE: Member[] = CHI_SIAMO.items;

/* Up to ten names stand in one column; from the eleventh on they split in two,
   so a name never has to shrink below what the height gives ten rows. The
   phone's bands split at the same count, for the same reason. */
const COLS = PEOPLE.length > 10 ? 2 : 1;
const ROWS = Math.ceil(PEOPLE.length / COLS);

/* The entrance does not grow with the count: the heading, then the names as
   one column, then the faces as one row — a twentieth member costs the panel
   no scroll. */
const SPAN = BEAT * 2 + PLAY;

/* The room is a size container (cqh is its height), so everything below is
   sized against what the heading leaves of the stage. A name is set to its
   row's height, less the caption line under the list, and never past 3.4vw; a
   band's name to its band. */
const ROOM = {
  "--rows": ROWS,
  "--name": "min(3.4vw, (100cqh - 3rem) / var(--rows) * 0.6)",
  "--band-name": "min(8vw, 100cqh / var(--rows) * 0.38)",
} as CSSProperties;

/* A list reads down a column and then down the next; the bands, which sit
   two abreast on a phone, read across. */
const NAMES = {
  gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
  gridTemplateColumns: `repeat(${COLS}, max-content)`,
  gridAutoFlow: "column",
} as CSSProperties;

const BANDS = {
  gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
  gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
} as CSSProperties;

const num = (i: number) => String(i + 1).padStart(2, "0");

/** Where a tight crop of their face looks: see `Member.photo.position`. */
const focus = (m: Member) => m.photo?.position ?? "50% 30%";

/**
 * The faces, and the way to each member's page.
 *
 * On a wide screen, two halves: on the left the names, numbered — always
 * readable, however many there are — and on the right the faces as tall
 * strips side by side. Pointing at a name or at a strip opens that strip to
 * the whole face and greys the rest, lights the name, and writes their role
 * under the list. Both are links to the member's page (/chi-siamo/<id>).
 *
 * On a screen held upright the strips turn on their side: one band per member,
 * cropped to the eyes, with the name across it. There is no pointer to open
 * anything there, so the band shows what it has and a tap goes to the page.
 *
 * **Who is pointed at is written to the DOM, not to React state** — `data-on`
 * on the name, the strip and the role, `data-pointed` on the room; the CSS in
 * globals.css (.chi-room) does the rest. SDiv re-applies its p=0 pose on every
 * render (scrollkit/widgets/SDiv.tsx), so a useState here would flash the whole
 * panel back to its entry pose each time the pointer crossed a name. The same
 * move as Slides and Opere.
 *
 * The strips are the pointer's shortcut to the same pages the names link to,
 * so they are out of the tab order and hidden from assistive tech: the list is
 * the one way through for a keyboard or a screen reader.
 */
export default function ChiSiamo({ index }: { index: number }) {
  const room = useRef<HTMLDivElement>(null);
  const { jumpTo } = useScrollNav();

  // Back from a member's page (`/#chi-siamo`): land here, without the glide —
  // the reader never left this panel. See app/lib/chiSiamoHash.ts.
  useEffect(() => {
    if (isChiSiamoHash()) jumpTo(index, "auto", { instant: true });
    // Mount only: a later hash change is our own replaceState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Point at member `i`, or at nobody with -1. */
  const point = (i: number) => {
    const el = room.current;
    if (!el) return;
    el.dataset.pointed = String(i >= 0);
    el.querySelectorAll<HTMLElement>("[data-i]").forEach((n) => {
      n.dataset.on = String(Number(n.dataset.i) === i);
    });
  };

  return (
    <Section index={index} snap end={SNAP.normal + SPAN}>
      {/* Exactly one screen tall, not at least one: the room takes whatever
          height the heading leaves of the stage, and that needs a height to
          take it from. The panel does not scroll inside itself — ScrollShell
          moves whole panels — so anything past the fold would be out of reach
          anyway. */}
      <div className="relative z-10 flex h-[100dvh] flex-col items-center justify-center px-5 pb-10 pt-24 md:px-8">
        <Section start={SNAP.normal}>
          {/* The stage: the heading and the room, held to the middle of the
              screen — at most 72svh tall and 80rem wide, with the space around
              left open — so the faces sit where the eye already is. */}
          <div className="flex h-full max-h-[72svh] w-full max-w-[80rem] flex-col gap-[3svh]">
            <SDiv budget={PLAY} anim={riseHeavy}>
              <h2 className="t-cubital text-[9.5vw] md:text-[3.2vw]">
                <T c={CHI_SIAMO.title} />
              </h2>
            </SDiv>

            <div
              ref={room}
              style={ROOM}
              data-pointed="false"
              onPointerLeave={() => point(-1)}
              className="chi-room min-h-0 flex-1 [container-type:size]"
            >
              {/* A wide screen: the names, then the strips. */}
              <div className="flex h-full gap-[3vw] portrait:hidden">
                <SDiv
                  start={BEAT}
                  budget={PLAY}
                  anim={rise}
                  className="flex h-full shrink-0 flex-col"
                >
                  <ol style={NAMES} className="grid min-h-0 flex-1 gap-x-[3vw]">
                    {PEOPLE.map((m, i) => (
                      <li key={m.id} className="flex min-h-0 items-center">
                        <Link
                          href={`/chi-siamo/${m.id}`}
                          data-i={i}
                          onClick={writeChiSiamoHash}
                          onPointerEnter={() => point(i)}
                          onFocus={() => point(i)}
                          onBlur={() => point(-1)}
                          className="chi-name flex items-baseline gap-[1.2vw] text-bone transition-[color,opacity] duration-300"
                        >
                          <span className="t-meta w-[2.6ch] shrink-0 text-bone/45">{num(i)}</span>
                          <span className="t-condensed whitespace-nowrap text-[length:var(--name)]">
                            {m.name}
                          </span>
                          {/* The role line under the list is the pointer's; a
                              screen reader hears it here, after the name. */}
                          <span className="sr-only">
                            , <T c={m.role} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>

                  {/* The role of whoever is pointed at — and, while nobody is,
                      the invitation to point. One line, every role in the DOM,
                      one shown (`data-on`). */}
                  <p aria-hidden className="t-meta mt-[1.6svh] h-[1.4em] text-viola">
                    <span className="chi-hint text-bone/45">
                      <T c={CHI_SIAMO.hint} />
                    </span>
                    {PEOPLE.map((m, i) => (
                      <span key={m.id} data-i={i} className="chi-role">
                        <T c={m.role} />
                      </span>
                    ))}
                  </p>
                </SDiv>

                <SDiv
                  start={BEAT * 2}
                  budget={PLAY}
                  anim={settleIn}
                  className="flex h-full min-w-0 flex-1 gap-[0.35vw]"
                >
                  {PEOPLE.map((m, i) => (
                    <Link
                      key={m.id}
                      href={`/chi-siamo/${m.id}`}
                      data-i={i}
                      tabIndex={-1}
                      aria-hidden
                      onClick={writeChiSiamoHash}
                      onPointerEnter={() => point(i)}
                      className="chi-strip relative block h-full overflow-hidden"
                    >
                      <Portrait
                        person={m}
                        decorative
                        position={focus(m)}
                        sizes="30vw"
                        className="h-full w-full"
                      />
                    </Link>
                  ))}
                </SDiv>
              </div>

              {/* A screen held upright: the bands. */}
              <SDiv
                start={BEAT}
                budget={PLAY}
                anim={rise}
                className="hidden h-full portrait:block"
              >
                <ol style={BANDS} className="grid h-full gap-[1.2svh] gap-x-[3vw]">
                  {PEOPLE.map((m, i) => (
                    <li key={m.id} className="min-h-0">
                      <Link
                        href={`/chi-siamo/${m.id}`}
                        onClick={writeChiSiamoHash}
                        className="group relative flex h-full items-center overflow-hidden bg-ink"
                      >
                        {/* Cropped to the eyes (`focus`). In a box of its own,
                            because Portrait's frame is `relative` and would win
                            over an `absolute` handed to it. */}
                        <span aria-hidden className="absolute inset-0">
                          <Portrait
                            person={m}
                            decorative
                            position={focus(m)}
                            sizes="100vw"
                            className="h-full w-full"
                          />
                        </span>
                        {/* Carbon from the left, so the name reads over any face. */}
                        <span
                          aria-hidden
                          className="absolute inset-0 bg-linear-to-r from-carbon/90 via-carbon/55 to-transparent"
                        />
                        <span className="relative flex min-w-0 items-baseline gap-3 px-[4vw]">
                          <span className="t-meta shrink-0 text-bone/50">{num(i)}</span>
                          <span className="flex min-w-0 flex-col gap-1">
                            <span className="t-condensed text-[length:var(--band-name)] text-bone transition-colors group-active:text-flesh">
                              {m.name}
                            </span>
                            {/* Past six bands to a column there is no height for
                                a second line: the role waits on their page. */}
                            {ROWS <= 6 && (
                              <span className="t-meta text-viola">
                                <T c={m.role} />
                              </span>
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </SDiv>
            </div>
          </div>
        </Section>
      </div>
    </Section>
  );
}
