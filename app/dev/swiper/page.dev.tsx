import type { Metadata } from "next";
import { findProject, type Copy } from "@/app/content";
import type { Book, Sheet } from "@/app/components/BookSwiper";
import Lab from "./Lab";

/**
 * /dev/swiper — the NEW_SWIPER test bench. A `page.dev.tsx`: it is a route
 * under `next dev` only, and never exported to out/ (next.config.ts). It
 * reads the real printed works, so what it costs is what they would cost.
 */
export const metadata: Metadata = {
  title: "NEW_SWIPER — banco di prova",
  robots: { index: false },
};

/** A page as the swiper takes it: the picture, its larger file for the
 *  magnifier where there is one, and its name. */
const sheet = (p: Sheet & { name?: Copy }): Sheet => ({
  src: p.src,
  width: p.width,
  height: p.height,
  zoom: p.zoom,
  caption: p.caption ?? p.name,
});

export default function SwiperBench() {
  const cal = findProject("digital-art-design", "calendario-2027")?.project;
  const film = findProject("cinema", "i_giorni_della_vertigine")?.project;
  const verse = findProject("scrittura", "opere-verbo-visuali")?.project;

  const books: Book[] = [
    {
      id: "calendario",
      title: { it: "Calendario 2027", en: "Calendar 2027" },
      pages: (cal?.pages ?? []).map(sheet),
    },
    {
      id: "fanzine",
      title: { it: "Fanzine", en: "Fanzine" },
      pages: (film?.fanzine?.pages ?? []).map(sheet),
      loose: true,
    },
    {
      id: "frammenti",
      title: { it: "Frammenti di Orrori", en: "Frammenti di Orrori" },
      pages: (verse?.leaves?.items ?? []).map(sheet),
    },
    {
      id: "locandina",
      title: { it: "I giorni della vertigine", en: "I giorni della vertigine" },
      pages: film?.cover ? [sheet(film.cover)] : [],
    },
  ].filter((b) => b.pages.length > 0);

  return <Lab books={books} />;
}
