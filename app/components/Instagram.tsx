import { CONTACT } from "@/app/content";

/**
 * The collective's Instagram, as its glyph: in the top bar of the landing and
 * in the header of every other page.
 *
 * A plain link to the profile's https address, in the same tab, and nothing
 * cleverer. On a phone with the app installed, that is exactly the link iOS
 * (universal links) and Android (app links) hand straight to the Instagram
 * app; a `target="_blank"` or a redirect in between is what makes them give
 * up and open the website instead, and an `instagram://` address does nothing
 * at all where the app is missing.
 *
 * The glyph is drawn, like the site's arrow: a rounded square, the lens, the
 * flash — at the weight of the bar's type, in `currentColor`. The padding
 * makes the target 26px square, past WCAG's 24px minimum, and the negative
 * margin takes it back out of the layout so the glyph lines up with the type
 * beside it.
 */
export default function Instagram({ className = "" }: { className?: string }) {
  return (
    <a
      href={CONTACT.instagramUrl}
      className={`-m-1 inline-flex p-1 transition-colors hover:text-flesh focus-visible:text-flesh ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        className="size-[18px]"
      >
        <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" />
        <circle cx="12" cy="12" r="4.25" />
        <circle cx="17.4" cy="6.6" r="1.05" fill="currentColor" stroke="none" />
      </svg>
      <span className="sr-only">Instagram @{CONTACT.instagram}</span>
    </a>
  );
}
