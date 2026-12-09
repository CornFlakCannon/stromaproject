"use client";

import { useEffect, useRef, useState } from "react";
import BookSwiper, { useAutoLayout, type Book, type Layout } from "@/app/components/BookSwiper";

/**
 * The bench around BookSwiper: the layout (left to the screen, or forced),
 * the shadows on or off, and a frame meter — frames per second over
 * the last half second, the longest frame in it, and every frame over 20 ms
 * since the page opened.
 */
export default function Lab({ books }: { books: Book[] }) {
  const [choice, setChoice] = useState<"auto" | Layout>("auto");
  const [shadows, setShadows] = useState(true);
  const auto = useAutoLayout();
  const layout: Layout = choice === "auto" ? auto : choice;

  const pill = (on: boolean) =>
    `t-meta rounded-full border px-3 py-1.5 transition-colors ${
      on ? "border-flesh text-flesh" : "border-bone/25 text-bone/60 hover:text-bone"
    }`;

  return (
    <main className="flex h-[100svh] flex-col gap-[2svh] overflow-hidden bg-carbon px-4 py-4 text-bone md:px-8">
      <header className="flex flex-wrap items-center gap-2">
        <span className="t-meta mr-2 text-viola">NEW_SWIPER · dev</span>
        {(["auto", "spread", "single"] as const).map((c) => (
          <button key={c} type="button" onClick={() => setChoice(c)} className={pill(choice === c)}>
            {c === "auto" ? `auto (${auto})` : c}
          </button>
        ))}
        <button type="button" onClick={() => setShadows(!shadows)} className={pill(shadows)}>
          ombre {shadows ? "on" : "off"}
        </button>
        <Meter />
      </header>
      <BookSwiper books={books} layout={layout} shadows={shadows} className="min-h-0 flex-1" />
    </main>
  );
}

function Meter() {
  const out = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let since = last;
    let frames = 0;
    let worst = 0;
    let janks = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      frames += 1;
      worst = Math.max(worst, dt);
      if (dt > 20) janks += 1;
      if (now - since >= 500) {
        if (out.current) {
          out.current.textContent = `${Math.round((frames * 1000) / (now - since))} fps · max ${worst.toFixed(1)} ms · >20ms ×${janks}`;
        }
        frames = 0;
        worst = 0;
        since = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span ref={out} data-meter className="t-meta ml-auto tabular-nums text-bone/60">
      — fps
    </span>
  );
}
