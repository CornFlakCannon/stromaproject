"use client";

import { useEffect, useRef, useState } from "react";
import { OPERE } from "@/app/content";
import { T } from "./T";

/** How long the band takes to open into the full frame once play is pressed:
 *  the `duration-500` on the figure, which the scroll waits out. */
const GROW_MS = 500;

/** The name to put on the notice, from the embed's host; any other platform
 *  is named by its bare domain. */
function platformOf(embed: string): string {
  const host = new URL(embed).hostname.replace(/^www\./, "");
  if (/youtube(-nocookie)?\.com$/.test(host)) return "YouTube";
  if (host.endsWith("vimeo.com")) return "Vimeo";
  return host;
}

/**
 * A film hosted elsewhere, loaded only when asked for. Until the click the
 * frame is ours alone: no request leaves for the platform, so nothing of the
 * visitor reaches it without their say — the click is the consent, and the
 * notice under the button says what it consents to. After it, the <iframe>
 * arrives with autoplay on, so one press plays the film.
 *
 * A low band until then, and that is the point: a 16:9 frame the width of the
 * page filled the whole first screen of a wide one, and read as the end of the
 * page, so nobody scrolled on to the text. A small 16:9 box flush left fixed
 * that but left a hole beside it. So it waits as a band the page's width and a
 * few lines high, and only the press opens it to the full frame — then brings
 * it to the middle of the screen, to be watched. On a phone it is the full
 * frame from the start: there 16:9 is already a strip.
 *
 * The opening animates `height`, not `aspect-ratio` (which cannot tween), so
 * the 16:9 height is written as 56.25cqw of the wrapper — the figure's own
 * width, since the wrapper is the query container and the figure fills it.
 */
export default function EmbedPlayer({
  embed,
  title,
  className = "",
}: {
  embed: string;
  title: string;
  className?: string;
}) {
  const [on, setOn] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const play = () => {
    setOn(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Centred once it has finished growing, so the scroll aims at its final
    // box rather than at the one it is leaving.
    timer.current = window.setTimeout(
      () =>
        frame.current?.scrollIntoView({
          block: "center",
          behavior: still ? "auto" : "smooth",
        }),
      still ? 0 : GROW_MS,
    );
  };

  const platform = platformOf(embed);

  return (
    <div className={`@container w-full ${className}`}>
      <figure
        ref={frame}
        data-on={on}
        className="h-[56.25cqw] w-full border border-bone/15 bg-ink ease-out motion-safe:transition-[height] motion-safe:duration-500 md:h-28 md:data-[on=true]:h-[56.25cqw]"
      >
        {on ? (
          <iframe
            src={withAutoplay(embed)}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={play}
            className="group flex h-full w-full cursor-pointer flex-col items-center justify-center gap-4 px-6 text-center text-bone md:flex-row md:gap-6 md:text-left"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-bone/30 bg-carbon/75 transition-colors group-hover:border-flesh group-hover:text-flesh group-focus-visible:border-flesh group-focus-visible:text-flesh">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="ml-1 h-6 w-6 fill-current"
              >
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
            {/* Stacked under the mark on a phone, beside it in the band. */}
            <span className="flex flex-col items-center gap-4 md:items-start md:gap-2">
              <span className="t-meta">
                <T c={OPERE.play} />
              </span>
              <span className="t-meta max-w-[46ch] text-bone/50 normal-case md:max-w-none">
                <T
                  c={{
                    it: OPERE.playNote.it.replace("{p}", platform),
                    en: OPERE.playNote.en.replace("{p}", platform),
                  }}
                />
              </span>
            </span>
          </button>
        )}
      </figure>
    </div>
  );
}

function withAutoplay(embed: string): string {
  const src = new URL(embed);
  src.searchParams.set("autoplay", "1");
  return src.toString();
}
