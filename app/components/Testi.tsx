"use client";

import { useEffect, useState } from "react";
import type { Copy, Testo } from "@/app/content";
import BookSwiper, { type Book } from "./BookSwiper";
import TestoDialog from "./TestoDialog";
import { typeset } from "./typeset";

/**
 * Texts as little books on a shelf, in the book swiper: each a cover, a title
 * page and the text set in pages (components/typeset), opened and leafed
 * through in 3D. A tap on a page — or Enter — opens the text to be read in
 * TestoDialog, at that page: the book is for leafing, the dialog for reading,
 * in type that scales and a screen reader can follow.
 *
 * The pages are set in the browser, once the faces have loaded; until then
 * the shelf is an empty box of its own size, so nothing below it moves when
 * the books arrive.
 */
export default function Testi({
  items,
  series,
  author,
  level,
  className = "",
}: {
  items: Testo[];
  /** The name on every cover: the group's, or the project's. */
  series: Copy;
  author?: string;
  /** The level of the heading naming the book in the middle. */
  level?: 2 | 3;
  className?: string;
}) {
  const [set, setSet] = useState<{ books: Book[]; starts: number[][] } | null>(null);
  const [reading, setReading] = useState<{ testo: Testo; at: number } | null>(null);

  useEffect(() => {
    let live = true;
    typeset(items, { series: series.it, author, id: series.it })
      .then((s) => live && setSet(s))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [items, series.it, author]);

  return (
    <>
      {set ? (
        <BookSwiper
          books={set.books}
          level={level}
          onPage={(b, p) => setReading({ testo: items[b], at: set.starts[b][p] ?? 0 })}
          className={className}
        />
      ) : (
        <div aria-hidden className={className} />
      )}
      <TestoDialog testo={reading?.testo ?? null} at={reading?.at} onClose={() => setReading(null)} />
    </>
  );
}
