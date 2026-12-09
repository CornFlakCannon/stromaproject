"use client";

import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type WheelEvent,
} from "react";
import Link from "next/link";
import { SDiv, SNAP, Section, useScrollNav } from "@/app/scrollkit";
import { CHI_SIAMO, OPERE, type Member } from "@/app/content";
import { readChiSiamoHash, writeChiSiamoHash } from "@/app/lib/chiSiamoHash";
import { useSwipe } from "@/app/lib/useSwipe";
import { Arrow, arrowButton } from "../Arrow";
import Portrait from "../Portrait";
import { T } from "../T";
import { BEAT, PLAY, riseHeavy, settleIn } from "./motion";

/* Widened, as findMember does: the optional fields would otherwise vanish. */
const PEOPLE: Member[] = CHI_SIAMO.items;
const N = PEOPLE.length;

/* The entrance does not grow with the count: the heading, then the ring as
   one piece — a twentieth member costs the panel no scroll. */
const SPAN = BEAT * 2 + PLAY;

/** How far a horizontal trackpad swipe travels (px of deltaX) to turn one. */
const WHEEL_STEP = 60;
/** After a turn by trackpad, the rest of that same swipe is ignored. */
const WHEEL_REST_MS = 450;

const num = (i: number) => String(i + 1).padStart(2, "0");

/** Degrees round the ring from one card to the next: the ring is shared out
 *  evenly, so a turn moves every card by the same angle and the whole ring
 *  turns as one — none swings out on its own. */
const STEP = 360 / N;
/** How much of its angle a neighbour of the front card keeps, turned away
 *  from the reader: enough to read as an arc, not a wall. */
const LEAN = 0.2;

/** Card `k`'s place relative to the front, the short way round, for a ring
 *  turned to `turn`: 0 is the front, 1 the next to its right, -1 to its left,
 *  ±N/2 the far side. */
function offset(k: number, turn: number): number {
  const f = ((turn % N) + N) % N;
  const d = (k - f + N) % N;
  return d > N / 2 ? d - N : d;
}

/**
 * Card `k`'s pose for a ring turned to `turn`: `a`, its angle round the
 * ring, and `f`, which way its face points. The angle is not wrapped — the
 * turn is unbounded, so it grows a full turn every lap — and a transition
 * between two angles carries the card round the way the ring is going. The
 * facing is reckoned off the card's place the short way round, never off
 * the angle (a share of a full turn is not a full turn, and cards came back
 * from a lap askew): the three at the front lean, the ones behind stand
 * square, so the card crossing the back from one side to the other does not
 * twist.
 */
function pose(k: number, turn: number) {
  const o = offset(k, turn);
  return { o, a: (k - turn) * STEP, f: Math.abs(o) <= 1 ? o * STEP * LEAN : 0 };
}

const poseStyle = (k: number, turn: number) => {
  const { o, a, f } = pose(k, turn);
  return { "--a": a, "--f": f, "--d": Math.abs(o) } as CSSProperties;
};

/**
 * The faces, on a ring: one photo card per member — the portrait, with the
 * name and the role set inside it — standing in a circle seen slightly from
 * above. Three stand across the front, side by side: the one in the middle
 * whole and lit, its neighbours a little smaller and turned a little away;
 * everyone else waits round the back, small and dark. Turning it brings the
 * next person to the front, the whole ring turning as one: the drawn
 * arrows, Left/Right while it has the focus, a sideways swipe on touch or on
 * a trackpad, or a tap on a card that is not in front. The card in front is
 * the link to that member's page (/chi-siamo/<id>).
 *
 * Where each card stands is worked out here (`pose`) and drawn by CSS
 * (globals.css, .ring): every card turns out to its angle round the ring,
 * `--a`, steps out the radius and counter-turns until it faces the reader
 * but for `--f` — a merry-go-round, not a drum. The turn is unbounded: from
 * the last member the next is the first again, the short way round, never
 * back across all of them.
 *
 * **Which way the ring faces is written to the DOM, not to React state** —
 * `--a`, `--f`, `--d` (distance from the front) and `data-front` on each
 * card, the counter's text. SDiv re-applies its p=0 pose on every render
 * (scrollkit/widgets/SDiv.tsx), so a useState here would flash the whole panel
 * back to its entry pose at every turn. The same move as Slides and Opere.
 *
 * The cards are links in DOM order, so a keyboard Tabs through the members
 * one by one and the ring turns to whichever one has the focus.
 */
export default function ChiSiamo({ index }: { index: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  /** Places turned: the card in front is `turn mod N`. */
  const turn = useRef(0);
  const wheel = useRef({ acc: 0, restUntil: 0 });
  const { jumpTo } = useScrollNav();
  const titleId = useId();

  const front = () => ((turn.current % N) + N) % N;

  /** Write the ring's state to the DOM; `instant` skips the transition, for
   *  landing on a member rather than turning to them. */
  const paint = (instant = false) => {
    const el = ring.current;
    const st = stage.current;
    if (!el || !st) return;
    if (instant) st.dataset.instant = "";
    const front0 = front();
    el.querySelectorAll<HTMLElement>("[data-card]").forEach((card, k) => {
      const { o, a, f } = pose(k, turn.current);
      card.style.setProperty("--a", String(a));
      card.style.setProperty("--f", String(f));
      card.style.setProperty("--d", String(Math.abs(o)));
      card.dataset.front = String(k === front0);
    });
    if (count.current) count.current.textContent = `${num(front0)} / ${num(N - 1)}`;
    if (instant) {
      void st.offsetWidth; // flush, so the next change animates from here
      delete st.dataset.instant;
    }
  };

  const step = (dir: number) => {
    turn.current += dir;
    paint();
  };

  /** Bring card `k` to the front, the short way round. */
  const bring = (k: number, instant = false) => {
    let delta = (k - front() + N) % N;
    if (delta > N / 2) delta -= N;
    turn.current += delta;
    paint(instant);
  };

  // Back from a member's page (`/#chi-siamo/<id>`): land here, without the
  // glide — the reader never left this panel — and facing the member they
  // left from. See app/lib/chiSiamoHash.ts.
  useEffect(() => {
    const h = readChiSiamoHash();
    if (!h) return;
    jumpTo(index, "auto", { instant: true });
    const k = PEOPLE.findIndex((m) => m.id === h.id);
    if (k >= 0) bring(k, true);
    // Mount only: a later hash change is our own replaceState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  // A trackpad's sideways swipe. The vertical wheel stays the page's: it is
  // what steps between panels.
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const w = wheel.current;
    if (e.timeStamp < w.restUntil) return;
    w.acc += e.deltaX;
    if (Math.abs(w.acc) < WHEEL_STEP) return;
    step(Math.sign(w.acc));
    w.acc = 0;
    w.restUntil = e.timeStamp + WHEEL_REST_MS;
  };

  const swipe = useSwipe(step);

  /** A tap on a card not in front turns the ring to it instead of leaving:
   *  the reader asked to see that face, not yet to open its page. The card
   *  in front is followed as the link it is (`nav-forward`, the violet
   *  wipe), the hash first set to it so the way back faces them again. */
  const onCard = (e: MouseEvent<HTMLAnchorElement>, k: number) => {
    if (k !== front()) {
      e.preventDefault();
      bring(k);
      return;
    }
    writeChiSiamoHash(PEOPLE[k].id);
  };

  /** Tabbing to a card brings it round. Only for the keyboard's focus: a
   *  click focuses the card too, and must stay the click's to handle. */
  const onFocus = (e: FocusEvent<HTMLAnchorElement>, k: number) => {
    if (e.currentTarget.matches(":focus-visible")) bring(k);
  };

  const arrow = `${arrowButton} absolute top-1/2 z-10 size-[12vw] -translate-y-1/2 md:size-[3.6vw]`;

  return (
    <Section index={index} snap end={SNAP.normal + SPAN}>
      {/* Exactly one screen tall, not at least one: the stage takes whatever
          height the heading leaves, and that needs a height to take it from.
          The panel does not scroll inside itself — ScrollShell moves whole
          panels — so anything past the fold would be out of reach anyway. */}
      <div className="relative z-10 flex h-[100dvh] flex-col items-center justify-center px-5 pb-10 pt-24 md:px-8">
        <Section start={SNAP.normal}>
          <div className="flex h-full max-h-[76svh] w-full max-w-[80rem] flex-col gap-[3svh]">
            <SDiv budget={PLAY} anim={riseHeavy}>
              <h2 id={titleId} className="t-cubital text-[9.5vw] md:text-[3.2vw]">
                <T c={CHI_SIAMO.title} />
              </h2>
            </SDiv>

            <SDiv
              start={BEAT}
              budget={PLAY}
              anim={settleIn}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div
                role="group"
                aria-roledescription="carousel"
                aria-labelledby={titleId}
                onKeyDown={onKey}
                className="relative min-h-0 flex-1"
              >
                {/* The stage: a size container (the cards are sized in cq
                    units against it), clipped at its sides so the cards
                    turning past the edge of a phone go off it rather than
                    widen the page — `clip`, not `hidden`, which would make it
                    a scroller that focus could scroll. Inside it the view
                    holds the ring in perspective. */}
                <div
                  ref={stage}
                  {...swipe}
                  data-swipe-x
                  onWheel={onWheel}
                  style={{ "--n": N } as CSSProperties}
                  className="ring-stage absolute inset-0 overflow-x-clip [container-type:size]"
                >
                  <div className="ring-view">
                  <div ref={ring} className="ring">
                    {PEOPLE.map((m, k) => (
                      <Link
                        key={m.id}
                        href={`/chi-siamo/${m.id}`}
                        transitionTypes={["nav-forward"]}
                        data-card
                        data-front={k === 0}
                        onClick={(e) => onCard(e, k)}
                        onFocus={(e) => onFocus(e, k)}
                        style={poseStyle(k, 0)}
                        className="ring-card group"
                      >
                        <Portrait
                          person={m}
                          decorative
                          sizes="(max-width: 768px) 60vw, 24vw"
                          className="h-full w-full"
                        />
                        {/* Carbon rising from the foot, so the name reads
                            over any face; then the name and the role, sized
                            off the card's width (globals.css, .ring-caption). */}
                        <span
                          aria-hidden
                          className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-carbon/90 via-carbon/45 to-transparent"
                        />
                        <span className="ring-caption absolute inset-x-0 bottom-0 flex flex-col">
                          <span className="ring-name t-condensed leading-[0.92] text-bone transition-colors">
                            {m.name}
                          </span>
                          <span className="t-meta text-viola">
                            <T c={m.role} />
                          </span>
                        </span>
                        {/* The distance from the front, as shade. */}
                        <span aria-hidden className="ring-shade" />
                      </Link>
                    ))}
                  </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => step(-1)}
                  className={`${arrow} left-0 md:left-[2vw]`}
                >
                  <Arrow dir={-1} />
                  <span className="sr-only">
                    <T c={OPERE.prev} />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className={`${arrow} right-0 md:right-[2vw]`}
                >
                  <span className="sr-only">
                    <T c={OPERE.next} />
                  </span>
                  <Arrow dir={1} />
                </button>
              </div>

              {/* Who is in front, out of how many. */}
              <p aria-live="polite" className="t-meta mt-[2svh] text-center text-bone/50">
                <span ref={count}>
                  {num(0)} / {num(N - 1)}
                </span>
              </p>
            </SDiv>
          </div>
        </Section>
      </div>
    </Section>
  );
}
