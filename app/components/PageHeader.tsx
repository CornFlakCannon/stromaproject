import Link from "next/link";
import type { Copy } from "@/app/content";
import Back from "./Back";
import Instagram from "./Instagram";
import { LangToggle } from "./T";

/**
 * The thin chrome of every page outside the landing — a project, a member, the
 * merch, the calendar. Those pages scroll on the browser's own scroll, so
 * TopBar, built on the scroll store, cannot come with them.
 *
 * The way back first, top left, where a reader looks for it; on the right the
 * wordmark ("home"), the language and Instagram, in the order the landing's
 * bar ends on.
 *
 * Under 360px the wordmark steps out: the longest way back ("Torna a
 * supportaci") wraps to two lines and still left the row too wide at 320,
 * pushing the language off the screen. There is no menu here to take it, and
 * the way back already leaves the page; the language and Instagram cannot go.
 */
export default function PageHeader({ back }: { back: { href: string; label: Copy } }) {
  return (
    <header className="mx-auto flex max-w-[90rem] items-center justify-between gap-6 px-5 py-6 md:px-8">
      <Back href={back.href} label={back.label} className="text-bone" />
      <div className="flex shrink-0 items-center gap-4 md:gap-8">
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="t-meta text-bone transition-colors hover:text-flesh focus-visible:text-flesh max-[359px]:hidden"
        >
          Stroma
        </Link>
        <LangToggle className="text-bone" />
        <Instagram className="text-bone" />
      </div>
    </header>
  );
}
