import { CONTACT, OPERE } from "@/app/content";
import { T } from "./T";

const LANGS = ["it", "en"] as const;

/**
 * How to take a print home: write to us. The foot of a printed work's page
 * (`Project.copies`) — the site sells nothing itself, so this is the whole
 * transaction, in the Contatto panel's own shape: a label and the address.
 *
 * One anchor per language so the mail's subject arrives in the reader's own —
 * see sections/Contatto.
 */
export default function AskForCopy({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-[0.6svh] ${className}`}>
      <p className="t-meta text-bone/55">
        <T c={OPERE.ask} />
      </p>
      {LANGS.map((l) => (
        <a
          key={l}
          data-t={l}
          lang={l}
          href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(OPERE.askSubject[l])}`}
          className="t-condensed inline-block self-start break-all text-[6.2vw] text-bone transition-colors hover:text-flesh focus-visible:text-flesh md:text-[3.2vw]"
        >
          {CONTACT.email}
        </a>
      ))}
    </div>
  );
}
