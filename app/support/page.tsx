import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CONTACT, SUPPORT, type MerchItem } from "@/app/content";
import { Arrow } from "@/app/components/Arrow";
import Back from "@/app/components/Back";
import { LangToggle, T } from "@/app/components/T";

export const metadata: Metadata = { title: `${SUPPORT.title.it} — STROMA` };

const LANGS = ["it", "en"] as const;

/**
 * One piece. The frame is the poster's own proportion, so the poster fills it
 * and every card in the row is the same height whatever its picture; the
 * picture is shown whole (`contain`), never cropped — it is what is for sale.
 * Without a picture the card draws its name in the frame, as ProjectCard does.
 */
function MerchCard({ item }: { item: MerchItem }) {
  return (
    <>
      <div className="relative aspect-[1200/1697] w-full overflow-hidden border border-bone/15 bg-ink">
        {item.image ? (
          <Image
            src={item.image.src}
            alt=""
            fill
            sizes="(max-width: 768px) 45vw, 22vw"
            className="object-contain"
          />
        ) : (
          <span
            aria-hidden
            className="t-condensed absolute inset-0 flex items-end p-[3vw] text-[8vw] leading-[0.9] text-bone/25 md:p-[1.2vw] md:text-[2.4vw]"
          >
            <T c={item.title} />
          </span>
        )}
      </div>
      <p className="t-condensed mt-[1.6svh] text-[5.4vw] md:text-[1.5vw]">
        <T c={item.title} />
      </p>
      <p className="t-meta text-bone/60">
        <T c={item.meta} />
      </p>
      {item.price && <p className="t-meta mt-[0.6svh] text-flesh">{item.price}</p>}
    </>
  );
}

/**
 * What is left of the prints, and how to take one home.
 *
 * Outside ScrollShell, on the browser's own scroll, for the reason the project
 * pages are: a list to browse is no place for a panel that snaps — and for the
 * same reason it carries their thin chrome rather than TopBar.
 *
 * Nothing is sold here. The site is static, and Vinted already takes the
 * payment and ships: the button goes to the shop, and the line beside it is the
 * other way in, a mail to us for whoever can collect by hand.
 */
export default function SupportPage() {
  return (
    <div className="relative min-h-[100svh] bg-carbon">
      <header className="mx-auto flex max-w-[90rem] items-center justify-between gap-6 px-5 py-6 md:px-8">
        <Back href="/" label={SUPPORT.back} className="text-bone" />
        <div className="flex items-center gap-5 md:gap-8">
          <Link
            href="/"
            className="t-meta text-bone transition-colors hover:text-flesh focus-visible:text-flesh"
          >
            Stroma
          </Link>
          <LangToggle className="text-bone" />
        </div>
      </header>

      <main className="relative mx-auto max-w-[90rem] px-5 pb-[16svh] md:px-8">
        <p className="t-meta text-bone/60">
          <T c={SUPPORT.eyebrow} />
        </p>

        {/* 9.5vw on a phone, as on the Contatto panel: "SUPPORTACI" is one
            unbreakable word at 125% stretch and must fit between the gutters. */}
        <h1 className="t-cubital mt-[2svh] text-[9.5vw] md:text-[4.2vw]">
          <T c={SUPPORT.title} />
        </h1>

        <div className="rule mt-[4svh] w-full" />

        <div className="t-voice mt-[4svh] flex max-w-[62ch] flex-col gap-[2svh] text-[4.8vw] text-bone/80 md:text-[1.45vw]">
          {SUPPORT.lead.map((para) => (
            <p key={para.it}>
              <T c={para} />
            </p>
          ))}
        </div>

        <ul className="mt-[6svh] grid grid-cols-2 gap-x-[4vw] gap-y-[5svh] md:grid-cols-4 md:gap-x-[2vw]">
          {SUPPORT.items.map((item) => (
            <li key={item.title.it}>
              <MerchCard item={item} />
            </li>
          ))}
        </ul>

        <div className="rule mt-[8svh] w-full" />

        <div className="mt-[5svh] flex flex-col items-start gap-[5svh] md:flex-row md:items-end md:justify-between md:gap-8">
          <a
            href={CONTACT.vinted}
            target="_blank"
            rel="noreferrer noopener"
            /* One line on a 320px phone: the label at 0.8rem with the mono's
               tracking ran 3px past the gutters and folded in two. */
            className="t-meta inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-flesh py-3.5 pl-5 pr-4 text-[0.75rem] text-carbon transition-colors hover:bg-bone focus-visible:bg-bone md:pl-6 md:pr-5 md:text-[0.9rem]"
          >
            <T c={SUPPORT.cta} />
            <span className="sr-only">
              {" "}
              <T c={SUPPORT.ctaNote} />
            </span>
            {/* Out of the site: the arrow points up and away. */}
            <Arrow dir={1} className="size-[1.3em] -rotate-45" />
          </a>

          <span className="flex flex-col gap-[0.6svh] md:items-end">
            <span className="t-meta text-bone/55">
              <T c={SUPPORT.pickup} />
            </span>
            {/* One anchor per language so the subject arrives in the reader's
                own — see sections/Contatto. */}
            {LANGS.map((l) => (
              <a
                key={l}
                data-t={l}
                lang={l}
                href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(SUPPORT.subject[l])}`}
                className="t-condensed inline-block break-all text-[6.2vw] text-bone transition-colors hover:text-flesh focus-visible:text-flesh md:text-[2.4vw]"
              >
                {CONTACT.email}
              </a>
            ))}
          </span>
        </div>

        <div className="rule mt-[9svh] w-full" />
        <Back href="/" label={SUPPORT.back} className="mt-[3svh] text-bone" />
      </main>
    </div>
  );
}
