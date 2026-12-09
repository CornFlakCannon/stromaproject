import { ViewTransition, type ReactNode } from "react";

/**
 * How a page arrives and leaves, by the kind of move that brings it (the
 * `transitionTypes` a link or `router.push` carries). The motion itself is CSS
 * — "ROUTE TRANSITIONS" in globals.css — and this is only the map from a move
 * to its class: every move is a violet wipe, and the move only says which
 * way it sweeps.
 *
 * - `nav-forward`: deeper into the site (the landing to a member or a work,
 *   a member's page to a work). Left to right.
 * - `nav-back`: back towards the landing. Right to left.
 * - a link carrying no move: as deeper in.
 *
 * The page that leaves stays where it is under the band, whatever the move.
 *
 * The browser's own Back and Forward do not animate at all: Next applies them
 * at once, outside a transition, so the scroll position it restores lands
 * with the page.
 *
 * Every page wraps itself in this, in its page.tsx: a layout persists across
 * navigations, so enter and exit never fire there. Updates inside a page do
 * not animate (`update="none"`).
 */
const ENTER = {
  "nav-forward": "page-wipe",
  "nav-back": "page-wipe-back",
  default: "page-wipe",
};

export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={ENTER} exit="page-leave" update="none" default="none">
      {children}
    </ViewTransition>
  );
}
