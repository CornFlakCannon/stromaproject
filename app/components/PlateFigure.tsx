"use client";

import { useState } from "react";
import Image from "next/image";
import { OPERE, type Plate } from "@/app/content";
import LeafLightbox from "./LeafLightbox";
import { T } from "./T";

/**
 * A plate set into the prose: a white sheet, or a photograph, with its caption
 * under it, at most 70% of a screen tall, centred in whatever it is given —
 * and a click on it opens it full screen, the same way a sheet in the reader does. Small on the
 * page beside a paragraph, the sheets are for looking at, not for reading;
 * the lightbox is where they are read.
 *
 * `wide` is for the one picture a page leans on: no cap on its height, the
 * whole width of the frame, and on a phone out of the gutters to the edges of
 * the screen.
 *
 * A client component for the click and the dialog it opens, nothing else; the
 * page that lays it out stays a server component.
 */
export default function PlateFigure({
  plate,
  wide = false,
  className = "",
}: {
  plate: Plate;
  wide?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState<Plate | null>(null);
  return (
    <>
      <figure
        className={`my-[4svh] flex flex-col items-center gap-[1.6svh] md:my-0 ${wide ? "-mx-5 md:mx-0" : ""} ${className}`}
      >
        <button
          type="button"
          onClick={() => setOpen(plate)}
          /* A vector sheet has no background of its own, so it gets white
             paper; a picture (`zoom`) waits on the dark instead of flashing
             white while it loads. */
          className={`block cursor-zoom-in ${plate.zoom ? "bg-ink" : "bg-white"}`}
          style={{
            aspectRatio: `${plate.width} / ${plate.height}`,
            width: wide
              ? "100%"
              : `min(100%, calc(70svh * ${plate.width / plate.height}))`,
          }}
        >
          <Image
            src={plate.src}
            width={plate.width}
            height={plate.height}
            /* The caption names it; an attribute cannot carry two languages. */
            alt=""
            className="h-auto w-full"
          />
          <span className="sr-only">
            <T c={OPERE.open} />
          </span>
        </button>
        {/* A quiet plate keeps its caption for screen readers only. */}
        <figcaption className={plate.quiet ? "sr-only" : "t-meta text-bone/60"}>
          <T c={plate.caption} />
        </figcaption>
      </figure>
      <LeafLightbox leaf={open} onClose={() => setOpen(null)} />
    </>
  );
}
