import type { Testo } from "@/app/content";
import type { Book, Sheet } from "./BookSwiper";

/*
 * The texts set as little books, for the book swiper (components/Testi): a
 * cover, a title page, and the text in pages, each page painted onto a canvas
 * when the swiper first needs it (Sheet.paint). Laid out here, in the
 * browser, because a line is only as long as the face says once it has
 * loaded; and once, at a size of its own — the pages are the same whatever
 * the screen, the swiper only draws them bigger or smaller.
 *
 * In Italian only, like the texts themselves (app/testi.ts): this is the
 * printed thing, not the page around it.
 *
 * A text whose stanzas carry line breaks is verse: its lines are kept, a line
 * too long for the measure turns over indented, a stanza is not split where
 * the next page could take it whole. Anything else is prose: paragraphs
 * indented and justified, with no paragraph left a single line at a page's
 * foot.
 */

/** A page in its own units: the site's cards' shape, 1:√2. */
const W = 1000;
const H = 1414;
/** The text block: its sides, the top of its first line, its last baseline. */
const SIDE = 100;
const MEASURE = W - 2 * SIDE;
const TOP = 150;
const FOOT = H - 160;
/** The text's size and the distance from one line to the next: big for a
 *  book, as a page of it is seldom much taller than a hand on screen. */
const SIZE = 44;
const LEAD = 60;
const ROWS = Math.floor((FOOT - TOP - SIZE) / LEAD) + 1;
/** Rows left empty above the text's first line, as a chapter opens. */
const SINK = 2;
/** A paragraph's first line, and a verse line's turnover, set in by this. */
const INDENT = 1.5 * SIZE;
const HANG = 2 * SIZE;
/** Past this much space between words a line is left ragged, not justified. */
const LOOSE = 2.2;

const PAPER = "#f3efe7";
const INK = "#1b1a21";
/** The covers, in turn along a shelf: the site's colours, and the type on each. */
const COVERS = [
  { ground: "#6039ff", ink: "#eceef2" },
  { ground: "#ff4fb8", ink: "#050505" },
  { ground: "#eceef2", ink: "#050505" },
];

type Faces = { display: string; voice: string; mono: string };
type Face = { font: string; stretch?: CanvasFontStretch; spacing?: string };

/** The site's families, as next/font named them (app/layout). */
function families(): Faces {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    display: v("--font-archivo", "sans-serif"),
    voice: v("--font-instrument", "serif"),
    mono: v("--font-geist-mono", "monospace"),
  };
}

const faces = (f: Faces) => ({
  body: { font: `400 ${SIZE}px ${f.voice}` },
  byline: { font: `italic 400 42px ${f.voice}` },
  /** The display face as `.t-condensed` sets it: heavy and narrow (wdth 62). */
  title: (px: number): Face => ({ font: `800 ${px}px ${f.display}`, stretch: "extra-condensed" }),
  /** As `.t-meta`: small capitals spaced wide. */
  meta: (px: number): Face => ({ font: `400 ${px}px ${f.mono}`, spacing: `${0.22 * px}px` }),
});

function wear(g: CanvasRenderingContext2D, f: Face) {
  g.font = f.font;
  // Set after `font`, which resets them; left alone where a browser lacks them.
  if ("fontStretch" in g) g.fontStretch = f.stretch ?? "normal";
  if ("letterSpacing" in g) g.letterSpacing = f.spacing ?? "0px";
}

const upper = (s: string) => s.toLocaleUpperCase("it");

/** Words broken into lines no wider than `measure`. */
function wrap(g: CanvasRenderingContext2D, words: string[], measure: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && g.measureText(next).width > measure) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A title as big as `measure` and `rows` allow, at most `px`. */
function fit(g: CanvasRenderingContext2D, face: (px: number) => Face, text: string, measure: number, rows: number, px: number) {
  const words = upper(text).split(/\s+/).filter(Boolean);
  for (let s = px; ; s *= 0.94) {
    wear(g, face(s));
    const lines = wrap(g, words, measure);
    const fits = lines.length <= rows && words.every((w) => g.measureText(w).width <= measure);
    if (fits || s < 40) return { px: s, lines };
  }
}

/** One line of the text, ready to draw. `at`: how far into the text it
 *  starts, in characters. */
type Line = { words: string[]; widths: number[]; indent: number; justify: boolean; at: number };

/** The text's blocks — stanzas or paragraphs — as lines. */
function lines(g: CanvasRenderingContext2D, testo: Testo, verse: boolean): Line[][] {
  const space = g.measureText(" ").width;
  const width = new Map<string, number>();
  const measure = (w: string) => {
    let v = width.get(w);
    if (v === undefined) width.set(w, (v = g.measureText(w).width));
    return v;
  };
  let at = 0;
  /** One run of words, as lines: the first set in by `first`, the rest by `rest`. */
  const set = (text: string, first: number, rest: number, justify: boolean) => {
    const out: Line[] = [];
    let words: string[] = [];
    let widths: number[] = [];
    let used = 0;
    let indent = first;
    const push = (last: boolean) => {
      out.push({ words, widths, indent, justify: justify && !last, at });
      at += words.join(" ").length + 1;
    };
    for (const w of text.split(" ").filter(Boolean)) {
      const ww = measure(w);
      const need = words.length ? used + space + ww : ww;
      if (words.length && indent + need > MEASURE) {
        push(false);
        words = [w];
        widths = [ww];
        used = ww;
        indent = rest;
      } else {
        words.push(w);
        widths.push(ww);
        used = need;
      }
    }
    if (words.length) push(true);
    return out;
  };
  return testo.text.map((block, i) =>
    verse
      ? block.split("\n").flatMap((l) => set(l, 0, HANG, false))
      : set(block.replace(/\s+/g, " "), i === 0 ? 0 : INDENT, 0, true),
  );
}

/** The lines dealt onto pages: `null` is an empty row between stanzas. */
function paginate(blocks: Line[][], verse: boolean) {
  const pages: (Line | null)[][] = [[]];
  const rows = () => (pages.length === 1 ? ROWS - SINK : ROWS);
  const page = () => pages[pages.length - 1];
  const turn = () => pages.push([]);
  blocks.forEach((block, i) => {
    const gap = verse && i > 0 ? 1 : 0;
    const room = rows() - page().length - (page().length ? gap : 0);
    if (page().length) {
      // A stanza that would be split goes over whole, if a page can hold it;
      // a paragraph does not start on a page's last line.
      if (verse ? block.length > room && block.length <= ROWS : room < 2 && block.length > 1) turn();
      else if (gap) page().push(null);
    }
    for (const line of block) {
      if (page().length >= rows()) turn();
      page().push(line);
    }
  });
  return pages;
}

/** A painter for a page of `W × H` units, drawn to fill whatever canvas it is given. */
const painter =
  (ground: string, draw: (g: CanvasRenderingContext2D) => void) => (g: CanvasRenderingContext2D) => {
    g.save();
    g.scale(g.canvas.width / W, g.canvas.height / H);
    g.fillStyle = ground;
    g.fillRect(0, 0, W, H);
    g.textBaseline = "alphabetic";
    draw(g);
    g.restore();
  };

/** A shelf's worth of texts as books, and where each page of each starts in
 *  its text (0–1), for the reader to open at. Waits for the faces it sets. */
export async function typeset(
  items: Testo[],
  { series, author, id }: { series: string; author?: string; id: string },
): Promise<{ books: Book[]; starts: number[][] }> {
  const f = families();
  const k = faces(f);
  await Promise.all(
    [k.body.font, k.byline.font, k.title(100).font, k.meta(20).font].map((font) =>
      document.fonts.load(font, "Aàè«»").catch(() => []),
    ),
  );
  const g = document.createElement("canvas").getContext("2d");
  if (!g) throw new Error("No 2D canvas");

  const books: Book[] = [];
  const starts: number[][] = [];
  items.forEach((testo, b) => {
    const name = testo.title.it;
    const key = `${id}-${b}`;
    const cover = COVERS[b % COVERS.length];

    const coverTitle = fit(g, k.title, name, W - 180, 4, 280);
    const titleTitle = fit(g, k.title, name, MEASURE, 4, 120);

    wear(g, k.body);
    const verse = testo.text.some((block) => block.includes("\n"));
    const pages = paginate(lines(g, testo, verse), verse);
    const total = Math.max(1, testo.text.join(" ").length);
    const space = g.measureText(" ").width;

    const sheet = (n: number, ground: string, draw: (g: CanvasRenderingContext2D) => void): Sheet => ({
      src: `testo:${key}:${n}`,
      width: W,
      height: H,
      paint: painter(ground, draw),
    });

    const sheets: Sheet[] = [
      sheet(0, cover.ground, (g) => {
        g.fillStyle = cover.ink;
        wear(g, k.title(coverTitle.px));
        coverTitle.lines.forEach((l, i) => g.fillText(l, 90, 130 + coverTitle.px * (0.78 + 0.9 * i)));
        wear(g, k.meta(24));
        if (author) g.fillText(upper(author), 90, H - 160);
        g.fillText(upper(series), 90, H - 112);
      }),
      sheet(1, PAPER, (g) => {
        g.fillStyle = INK;
        wear(g, k.meta(22));
        g.fillText(upper(series), SIDE, TOP + 22);
        wear(g, k.title(titleTitle.px));
        const top = H * 0.36;
        titleTitle.lines.forEach((l, i) => g.fillText(l, SIDE, top + titleTitle.px * 0.9 * i));
        wear(g, k.byline);
        if (author) g.fillText(author, SIDE, top + titleTitle.px * 0.9 * (titleTitle.lines.length - 1) + 90);
        wear(g, k.meta(20));
        g.fillText("STROMA", SIDE, FOOT + 60);
      }),
      ...pages.map((rows, p) =>
        sheet(2 + p, PAPER, (g) => {
          g.fillStyle = INK;
          g.textAlign = "center";
          wear(g, k.meta(20));
          if (p > 0) {
            g.globalAlpha = 0.55;
            g.fillText(upper(name), W / 2, TOP - 70);
            g.globalAlpha = 1;
          }
          g.fillText(String(3 + p), W / 2, H - 92);
          g.textAlign = "left";
          wear(g, k.body);
          const sink = p === 0 ? SINK : 0;
          rows.forEach((line, r) => {
            if (!line) return;
            const y = TOP + SIZE + (sink + r) * LEAD;
            const x = SIDE + line.indent;
            const gaps = line.words.length - 1;
            const spare = MEASURE - line.indent - line.widths.reduce((a, w) => a + w, 0);
            if (!line.justify || gaps < 1 || spare / gaps > LOOSE * space) {
              g.fillText(line.words.join(" "), x, y);
              return;
            }
            let at = x;
            line.words.forEach((w, i) => {
              g.fillText(w, at, y);
              at += line.widths[i] + spare / gaps;
            });
          });
        }),
      ),
    ];

    books.push({ id: key, title: testo.title, pages: sheets });
    const first = (rows: (Line | null)[]) => rows.find((l): l is Line => l !== null)?.at ?? 0;
    starts.push([0, 0, ...pages.map((rows) => Math.min(1, first(rows) / total))]);
  });
  return { books, starts };
}
