import { CONTACT, OPERE } from "@/app/content";
import { T } from "./T";

/**
 * How to take a print home: ask us on Instagram. The foot of a printed work's
 * page (`Project.copies`) — the site sells nothing itself, so this is the
 * whole transaction, in the Contatto panel's own shape: a label and the
 * handle.
 *
 * The same tab, on purpose: that plain https link is what a phone hands to
 * the Instagram app (components/Instagram).
 */
export default function AskForCopy({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-[0.6svh] ${className}`}>
      <p className="t-meta text-bone/55">
        <T c={OPERE.ask} />
      </p>
      <a
        href={CONTACT.instagramUrl}
        className="t-condensed inline-block self-start text-[6.2vw] text-bone transition-colors hover:text-flesh focus-visible:text-flesh md:text-[3.2vw]"
      >
        @{CONTACT.instagram}
      </a>
    </div>
  );
}
