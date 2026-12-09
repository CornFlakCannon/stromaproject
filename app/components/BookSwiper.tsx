"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { OPERE, type Copy, type Photo, type Plate } from "@/app/content";
import { Arrow, arrowButton } from "./Arrow";
import type { BookScene } from "./bookScene";
import LeafLightbox from "./LeafLightbox";
import { T } from "./T";
import css from "./BookSwiper.module.css";

/** A printed page: its picture, its size, and — where there is one — the
 *  larger file the magnifier opens, and its name. A page set in type has no
 *  file: it is painted, filling the canvas it is given (components/typeset),
 *  and its `src` only names it. */
export type Sheet = {
  src: string;
  width: number;
  height: number;
  zoom?: Photo;
  caption?: Copy;
  paint?: (g: CanvasRenderingContext2D) => void;
};
/** A printed work. `loose`: a single sheet printed on both sides (a fanzine),
 *  turned over where it stands instead of opened like a book. */
export type Book = { id: string; title: Copy; pages: Sheet[]; loose?: boolean };
/** Two pages open side by side, or one at a time (a phone). */
export type Layout = "spread" | "single";

/** One leaf of paper: the pages printed on its two sides, by index. */
type Bound = { front: number | null; back: number | null };

/** A book's pages bound into leaves. Open as a spread, a leaf carries a page
 *  on each side: turning it shows its back on the left and the next leaf's
 *  front on the right, so the cover is followed by pages 2–3, 4–5… One at a
 *  time, every page is a leaf of its own with a blank back — or the pages
 *  that would print on the backs would never come round to the right. A
 *  loose sheet is one leaf, whatever the layout. */
function bind({ pages, loose }: Book, layout: Layout): Bound[] {
  if (loose) return [{ front: 0, back: pages.length > 1 ? 1 : null }];
  if (layout === "single") return pages.map((_, i) => ({ front: i, back: null }));
  const out: Bound[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    out.push({ front: i, back: i + 1 < pages.length ? i + 1 : null });
  }
  return out;
}

/** A wide screen opens a spread; a narrow or upright one, a page at a time. */
const WIDE = "(min-width: 48rem) and (orientation: landscape)";
const subscribe = (on: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", on);
  return () => m.removeEventListener("change", on);
};
/** The layout this screen calls for. Before hydration, a spread. */
export function useAutoLayout(): Layout {
  const wide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
  return wide ? "spread" : "single";
}

/** Finger travel (px) under which a press is a tap, not a drag. */
const TAP_PX = 8;
/** A drag along the row this long moves it by one even short of a step. */
const SWIPE_PX = 50;
/** How far through its turn a leaf must be let go to carry on... */
const COMMIT = 0.33;
/** ...unless it was flicked, faster than this (px/ms). */
const FLICK = 0.45;
/** A trackpad's sideways travel (px of deltaX) that counts as one step. */
const WHEEL_STEP = 60;
const WHEEL_REST_MS = 450;

const COPY = {
  open: { it: "Tocca la copertina per aprirlo", en: "Tap the cover to open it" },
  one: { it: "Tocca per ingrandire", en: "Tap to enlarge" },
  inside: {
    it: "Trascina per sfogliare · tocca una pagina per ingrandirla",
    en: "Drag to turn the page · tap a page to enlarge it",
  },
  loose: {
    it: "Trascina per girarlo · tocca per ingrandire",
    en: "Drag to turn it over · tap to enlarge",
  },
  read: {
    it: "Trascina per sfogliare · tocca una pagina per leggerla",
    en: "Drag to turn the page · tap a page to read it",
  },
  prev: { it: "Indietro", en: "Back" },
  next: { it: "Avanti", en: "Next" },
  flat: {
    it: "Questo browser non mostra il libro in 3D: tocca una pagina per vederla.",
    en: "This browser cannot show the book in 3D: tap a page to see it.",
  },
} satisfies Record<string, Copy>;

const pagesCopy = (n: number): Copy =>
  n === 1 ? { it: "1 pagina", en: "1 page" } : { it: `${n} pagine`, en: `${n} pages` };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Drag = {
  id: number;
  x0: number;
  lastX: number;
  lastT: number;
  vx: number;
  /** null until the press has moved past a tap. */
  kind: null | "flow" | "turn" | "none";
  /** The row: how far one book is from the next, px. */
  step: number;
  /** A turn: which leaf, which way, and the line it turns about and its
   *  reach from there, px — a book's spine and page width, a loose sheet's
   *  middle and half its width. */
  j: number;
  forward: boolean;
  spine: number;
  page: number;
  p: number;
};

type Props = {
  books: Book[];
  /** Left out, the screen decides (useAutoLayout). */
  layout?: Layout;
  shadows?: boolean;
  /** What a tap on a page does, in place of the magnifier: `page` of
   *  `books[book]`. */
  onPage?: (book: number, page: number) => void;
  /** The level of the heading that names the book in the middle of a row. */
  level?: 2 | 3;
  className?: string;
};

/**
 * NEW_SWIPER: printed works standing in front of a wall, lit from above —
 * the centred one opens, and its leaves turn in 3D; a loose sheet turns over
 * where it stands. The room itself is three.js (components/bookScene),
 * loaded only once the swiper comes near the screen.
 *
 * Closed: the arrows, Left/Right, a sideways drag or a trackpad's sideways
 * travel move the row (when there is one), the row following the finger; a
 * tap on a side book brings it to the middle, a tap (or Enter) on the middle
 * one opens it — or, for a book of one page (a poster), opens that page in
 * the magnifier. Open: a drag lifts the leaf under the finger, its edge
 * following it, and letting go finishes the turn past a third of the way (or
 * on a flick) or lays it back; the arrows, keys and trackpad turn too; a tap
 * on a page (or Enter, for the right-hand one) opens it in the magnifier —
 * LeafLightbox, with the larger file where there is one — or does whatever
 * `onPage` says instead (a text opens in its reader). Escape, the close
 * button, or turning back past the first spread closes the book. A loose
 * sheet is never opened: the same gestures turn it over and back, and a tap
 * magnifies the side in view.
 *
 * On a page that scrolls, a vertical drag over the room still scrolls it:
 * the swiper only takes the sideways ones.
 *
 * A change of layout binds the pages differently, so the room is remounted
 * (`key`) and starts again from the first book, closed.
 */
export default function BookSwiper({ layout, ...rest }: Props) {
  const auto = useAutoLayout();
  const chosen = layout ?? auto;
  return <Room key={chosen} layout={chosen} {...rest} />;
}

/**
 * Which book is centred, whether it is open and how many leaves are turned
 * are React state; the scene is told where to come to rest and animates
 * there itself. A drag drives the scene directly, never through a render.
 */
function Room({
  books,
  layout,
  shadows = true,
  onPage,
  level = 2,
  className = "",
}: Props & { layout: Layout }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [turned, setTurned] = useState(0);
  const [lens, setLens] = useState<Plate | null>(null);
  const [flat, setFlat] = useState(false);
  const wall = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const scene = useRef<BookScene | null>(null);
  const drag = useRef<Drag | null>(null);
  const wheel = useRef({ acc: 0, restUntil: 0 });
  /** What the scene should show, for when it arrives after the state. */
  const latest = useRef({ at, open, turned, shadows });
  const labelId = useId();

  const single = layout === "single";
  const book = books[at];
  const loose = book.loose === true;
  /** The centred book's leaves are there to be turned: it is open, or it is
   *  a loose sheet. */
  const live = open || loose;
  const leaves = bind(book, layout);
  const count = leaves.length;
  /** The most leaves that can be turned. One at a time, the last page stays
   *  on the right — turned, it would leave nothing there; in a spread, a
   *  last leaf with a blank back is not turned for the same reason. */
  const most = (single && !loose) || leaves[count - 1]?.back === null ? count - 1 : count;
  /** The fewest leaves turned while open: a spread opens on its cover turned. */
  const least = single || loose ? 0 : 1;

  useEffect(() => {
    latest.current = { at, open, turned, shadows };
    scene.current?.set({ at, open, turned });
  }, [at, open, turned, shadows]);

  useEffect(() => {
    scene.current?.setShadows(shadows);
  }, [shadows]);

  useEffect(() => {
    const host = wall.current;
    if (!host) return;
    let gone = false;
    const build = () =>
      import("./bookScene").then(({ createBookScene }) => {
        if (gone) return;
        try {
          const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const s = createBookScene(
            host,
            books.map((b) => ({ pages: b.pages, leaves: bind(b, layout), loose: b.loose === true })),
            layout,
            {
              still,
              // Where the arrows stand (BookSwiper.module.css): written to
              // the DOM, not to state — it changes frame by frame.
              onReach: (px) => room.current?.style.setProperty("--reach", `${px}px`),
            },
          );
          const { shadows: on, ...rest } = latest.current;
          s.setShadows(on);
          s.set(rest);
          scene.current = s;
        } catch {
          // No WebGL: the pages are shown flat instead.
          setFlat(true);
        }
      });
    // Not before it is about a screen away: three.js and the pictures are
    // not fetched for a reader who never scrolls down to it.
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void build();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(host);
    return () => {
      gone = true;
      io.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [books, layout]);

  /** Page `i` of the centred book, as the magnifier takes it. */
  const plate = (i: number): Plate => {
    const s = book.pages[i];
    return {
      src: s.src,
      width: s.width,
      height: s.height,
      zoom: s.zoom,
      caption: s.caption ?? {
        it: `${book.title.it}, pagina ${i + 1}`,
        en: `${book.title.en}, page ${i + 1}`,
      },
    };
  };

  /** Page `i` of the centred book, looked at closer. */
  const look = (i: number) => (onPage ? onPage(at, i) : setLens(plate(i)));

  const go = (to: number) => {
    if (open) return;
    const there = Math.max(0, Math.min(books.length - 1, to));
    if (there === at) return;
    setAt(there);
    setTurned(0);
  };
  const openBook = () => {
    if (book.pages.length === 1) return look(0);
    setOpen(true);
    // In a spread the cover swings open as the book comes forward.
    setTurned(single ? 0 : 1);
  };
  const close = () => {
    setOpen(false);
    setTurned(0);
  };
  /** Shut, with no book after it in the row: going on is opening it. */
  const opensNext = !live && at === books.length - 1 && book.pages.length > 1;
  const next = () => {
    if (live && turned < most) return setTurned(turned + 1);
    if (opensNext) return openBook();
    go(at + 1);
  };
  const prev = () => {
    if (live && turned > least) return setTurned(turned - 1);
    if (open) return close();
    go(at - 1);
  };
  /** The page in view: a loose sheet's side, else the page on the right of
   *  the open book, else the one on its left. */
  const facing = () => {
    if (loose) return turned === 0 ? leaves[0].front : leaves[0].back;
    const right = leaves[turned]?.front ?? null;
    const left = single ? null : (leaves[turned - 1]?.back ?? null);
    return right ?? left;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = {
      id: e.pointerId,
      x0: e.clientX,
      lastX: e.clientX,
      lastT: e.timeStamp,
      vx: 0,
      kind: null,
      step: 1,
      j: -1,
      forward: true,
      spine: 0,
      page: 1,
      p: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = scene.current;
    const d = drag.current;
    if (!d || d.id !== e.pointerId) {
      // Hovering: say what a click would do.
      const hit = s?.pick(e.clientX, e.clientY) ?? null;
      e.currentTarget.style.cursor = !hit
        ? ""
        : hit.book !== at || !live
          ? "pointer"
          : hit.page !== null
            ? "zoom-in"
            : "";
      return;
    }
    if (!s) return;
    const dx = e.clientX - d.x0;
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.vx = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    if (d.kind === null) {
      if (Math.abs(dx) < TAP_PX) return;
      const m = s.measure();
      const forward = dx < 0;
      if (live && (forward ? turned < most : turned > least)) {
        d.kind = "turn";
        d.j = forward ? turned : turned - 1;
        d.forward = forward;
        d.spine = m.spine;
        d.page = m.page || 1;
      } else if (open) {
        // Turning back past the first spread is closing: the arrows do that.
        d.kind = "none";
      } else {
        d.kind = "flow";
        d.step = m.step || 1;
      }
    }
    if (d.kind === "flow") s.holdFlow(-dx / d.step);
    if (d.kind !== "turn") return;
    // The leaf's edge follows the finger: at the angle whose cosine is how
    // far the finger is from the spine, measured from where it began.
    const c = (x: number) => Math.max(-1, Math.min(1, (x - d.spine) / d.page));
    const from = d.forward ? 0 : 1;
    d.p = clamp01(from + (Math.acos(c(e.clientX)) - Math.acos(c(d.x0))) / Math.PI);
    s.holdLeaf(d.j, d.p, d.forward);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const s = scene.current;
    // Cancelled: the browser took the gesture (a vertical drag scrolls the
    // page), so whatever was lifted is laid back.
    const cancelled = e.type === "pointercancel";
    const dx = e.clientX - d.x0;
    if (d.kind === null) {
      if (!cancelled) tap(e.clientX, e.clientY);
      return;
    }
    if (d.kind === "flow") {
      let steps = cancelled ? 0 : Math.round(-dx / d.step);
      if (!cancelled && steps === 0 && (Math.abs(dx) > SWIPE_PX || Math.abs(d.vx) > FLICK)) {
        steps = -Math.sign(dx);
      }
      const to = Math.max(0, Math.min(books.length - 1, at + steps));
      s?.releaseFlow(to);
      go(to);
      return;
    }
    if (d.kind !== "turn") return;
    const carry =
      !cancelled &&
      (d.forward
        ? (d.p > COMMIT && d.vx < FLICK) || d.vx < -FLICK
        : (d.p < 1 - COMMIT && d.vx > -FLICK) || d.vx > FLICK);
    const landed = d.forward === carry ? 1 : 0;
    // The flick carries into the spring: px/ms across a page, in turns/s.
    s?.releaseLeaf(d.j, cancelled ? 0 : (-d.vx * 1000) / (1.6 * d.page), landed);
    if (carry) setTurned(d.forward ? turned + 1 : turned - 1);
  };

  const tap = (x: number, y: number) => {
    const hit = scene.current?.pick(x, y) ?? null;
    if (!hit) return;
    if (hit.book !== at) return go(hit.book);
    if (!live) return openBook();
    if (hit.page !== null) look(hit.page);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "Escape" && open) close();
    else if (e.key === "Enter" || e.key === " ") {
      if (!live) openBook();
      else {
        const i = facing();
        if (i !== null) look(i);
      }
    } else return;
    e.preventDefault();
  };

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const w = wheel.current;
    if (e.timeStamp < w.restUntil) return;
    w.acc += e.deltaX;
    if (Math.abs(w.acc) < WHEEL_STEP) return;
    if (w.acc > 0) next();
    else prev();
    w.acc = 0;
    w.restUntil = e.timeStamp + WHEEL_REST_MS;
  };

  const n = book.pages.length;
  const side = loose ? book.pages[facing() ?? 0] : null;
  const hint = flat
    ? COPY.flat
    : loose
      ? COPY.loose
      : open
        ? onPage
          ? COPY.read
          : COPY.inside
        : n === 1
          ? COPY.one
          : COPY.open;
  const Heading = level === 3 ? "h3" : "h2";
  const prevOff = !open && at === 0 && (!loose || turned === 0);
  const nextOff = open
    ? turned >= most
    : at === books.length - 1 && !opensNext && (!loose || turned >= most);

  const arrow = `${arrowButton} absolute top-1/2 z-10 size-(--arrow) -translate-y-1/2`;

  return (
    <div className={`flex flex-col ${className}`}>
      <div className="text-center">
        {/* A row of books names the one in the middle; a lone one is named
            by the page around it, and only to a screen reader here. */}
        {books.length > 1 ? (
          <Heading id={labelId} className="t-condensed text-[8vw] leading-none md:text-[2.6vw]">
            <T c={book.title} />
          </Heading>
        ) : (
          <span id={labelId} className="sr-only">
            <T c={book.title} />
          </span>
        )}
        <p className="t-meta mt-2 text-bone/50" aria-live="polite">
          {side ? (
            side.caption ? (
              <T c={side.caption} />
            ) : (
              `${turned + 1} / ${n}`
            )
          ) : !open ? (
            <T c={pagesCopy(n)} />
          ) : single ? (
            `${Math.min(turned + 1, n)} / ${n}`
          ) : (
            `${2 * turned}${2 * turned + 1 <= n ? `–${2 * turned + 1}` : ""} / ${n}`
          )}
        </p>
        <p className="t-meta mt-1 text-bone/35">
          <T c={hint} />
        </p>
      </div>

      <div
        ref={room}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-labelledby={labelId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKey}
        onWheel={onWheel}
        className={`${css.swiper} min-h-0 flex-1`}
      >
        {/* The canvas lives here, fading at its edges into the page. */}
        <div ref={wall} aria-hidden className={css.wall} />

        {flat && (
          <ul className="absolute inset-0 flex items-center gap-[2vw] overflow-x-auto px-[6vw]">
            {book.pages.map((s, i) => (
              <li key={s.src} className="h-[70%] shrink-0">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => look(i)}
                  className="h-full cursor-zoom-in"
                >
                  {s.paint ? (
                    <Painted sheet={s} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.src} alt="" className="h-full w-auto" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={prev}
          aria-disabled={prevOff}
          className={`${arrow} ${css.prev}`}
        >
          <Arrow dir={-1} />
          <span className="sr-only">
            <T c={COPY.prev} />
          </span>
        </button>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={next}
          aria-disabled={nextOff}
          className={`${arrow} ${css.next}`}
        >
          <span className="sr-only">
            <T c={COPY.next} />
          </span>
          <Arrow dir={1} />
        </button>
        {open && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={close}
            className="t-meta absolute bottom-[2svh] left-1/2 z-10 -translate-x-1/2 rounded-full border border-bone/30 bg-carbon/75 px-5 py-2.5 text-bone hover:border-flesh hover:text-flesh"
          >
            <T c={OPERE.close} />
          </button>
        )}
      </div>

      <LeafLightbox leaf={lens} onClose={() => setLens(null)} />
    </div>
  );
}

/** A page set in type, painted flat — for a browser with no 3D. Once per
 *  page, not per render: the row repaints on every turn. */
function Painted({ sheet }: { sheet: Sheet }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) sheet.paint?.(g);
  }, [sheet]);
  return (
    <canvas
      ref={ref}
      width={Math.round((512 * sheet.width) / sheet.height)}
      height={512}
      className="h-full w-auto"
    />
  );
}
