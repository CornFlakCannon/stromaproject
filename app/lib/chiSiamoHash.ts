/**
 * `/#chi-siamo` is the landing opened on the Chi siamo panel: where a member's
 * page sends its way back, and what the panel writes into the URL as a member
 * is opened, so that the browser's own Back lands there too. With a member's
 * id after it — `/#chi-siamo/ted` — the panel also turns its ring to them, so
 * the reader comes back to the face they left from.
 *
 * A hash and not a route, and no matching `id` on the panel, for the reasons
 * app/lib/opereHash.ts gives: the landing is one ScrollShell that mounts at
 * scroll 0, and the panel is jumped to by hand (sections/ChiSiamo), never
 * scrolled to by the browser.
 */

const HASH = "#chi-siamo";

/** The way back to the panel, turned to member `id` when one is given. */
export function chiSiamoHref(id?: string): string {
  return id ? `/${HASH}/${encodeURIComponent(id)}` : `/${HASH}`;
}

/** The hash the landing was opened with: `{ id }` for a chi-siamo one (`id`
 *  null when it names nobody), null for any other. */
export function readChiSiamoHash(): { id: string | null } | null {
  const h = window.location.hash;
  if (h === HASH) return { id: null };
  if (h.startsWith(`${HASH}/`)) return { id: decodeURIComponent(h.slice(HASH.length + 1)) };
  return null;
}

/** `replaceState`, as Opere does: opening a member is a step away from the
 *  panel, not a page of the landing's own history. */
export function writeChiSiamoHash(id?: string): void {
  window.history.replaceState(null, "", chiSiamoHref(id));
}
