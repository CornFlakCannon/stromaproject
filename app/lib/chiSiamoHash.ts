/**
 * `/#chi-siamo` is the landing opened on the Chi siamo panel: where a member's
 * page sends its way back, and what the panel writes into the URL as a member
 * is opened, so that the browser's own Back lands there too.
 *
 * A hash and not a route, and no matching `id` on the panel, for the reasons
 * app/lib/opereHash.ts gives: the landing is one ScrollShell that mounts at
 * scroll 0, and the panel is jumped to by hand (sections/ChiSiamo), never
 * scrolled to by the browser.
 */

const HASH = "#chi-siamo";

export const CHI_SIAMO_HREF = `/${HASH}`;

export function isChiSiamoHash(): boolean {
  return window.location.hash === HASH;
}

/** `replaceState`, as Opere does: opening a member is a step away from the
 *  panel, not a page of the landing's own history. */
export function writeChiSiamoHash(): void {
  window.history.replaceState(null, "", CHI_SIAMO_HREF);
}
