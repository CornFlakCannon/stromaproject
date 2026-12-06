"use client";

import Image from "next/image";
import type { Member } from "@/app/content";

/**
 * A face — the photograph when it exists, and what stands in for it until it
 * does. One owner, because the Chi siamo panel, a member's own page and the
 * cast strip on a project page all draw it, and a face that differed between
 * them would read as two people. Anything with a name and maybe a photo fits.
 *
 * The frame's shape is not ours: `className` sizes the box and this fills it,
 * and `position` says which part of the photograph a tight crop keeps. The
 * panel wants a strip or a band, the member's page a 3:4 tile, the cast a
 * circle — none is more correct than the others, only the face has to match.
 *
 * The placeholder is not a fallback for a failed load: `photo` being absent is
 * the signal. next/image pointed at a file that isn't there 404s and leaves a
 * broken box, so the missing case never reaches the network at all — a new
 * face can join before their photograph does.
 */
export default function Portrait({
  person,
  sizes,
  position,
  decorative = false,
  className = "",
}: {
  person: Pick<Member, "name" | "photo">;
  sizes: string;
  /** CSS object-position of the crop; absent means centre. */
  position?: string;
  /** True where the name is already written beside the face, in the same
   *  link or caption: the picture then announces nothing, rather than the
   *  name twice. */
  decorative?: boolean;
  className?: string;
}) {
  return (
    /* `@container`: the initial below is sized in cqw, so it scales with
       whatever box this has been given rather than with the viewport. */
    <div className={`@container relative overflow-hidden bg-ink ${className}`}>
      {person.photo ? (
        <Image
          src={person.photo.src}
          alt={decorative ? "" : person.name}
          fill
          sizes={sizes}
          style={{ objectPosition: position }}
          className="object-cover"
        />
      ) : (
        /* The initial in the display face reads as a held place rather than as
           a failure. Hidden from the accessibility tree: the name is already
           right there in text, and an orphan letter announces nothing. */
        <div aria-hidden className="flex h-full w-full items-center justify-center">
          <span className="t-cubital text-[48cqw] leading-none text-viola/25">
            {person.name[0]}
          </span>
        </div>
      )}
    </div>
  );
}
