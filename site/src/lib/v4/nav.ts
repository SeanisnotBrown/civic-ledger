// Site navigation, V4 (IMPLEMENTATIONv4.md S-14; WP-1). One definition read by the
// header, the phone menu, the phone bottom navigation and the footer, so a label or a
// route changes in one place.
//
// Routes do not move (S-14): "Politicians" is still /federal, which every member-page
// back link and the grade-band deep links depend on. `match` decides the active item
// from the current path, so a detail page lights its section; aria-current="page"
// marks it for assistive technology.

export type NavItem = {
  href: string;
  label: string;
  /** True when `path` belongs to this item's section. */
  match: (path: string) => boolean;
};

const under = (p: string, prefixes: string[]) =>
  prefixes.some((x) => p === x || p.startsWith(x.endsWith("/") ? x : `${x}/`));

/** Primary navigation, in the owner's order (S-14; prompt §5), less Accountability
 *  (V5 L-6, a copilot call). */
export const PRIMARY: NavItem[] = [
  { href: "/", label: "Today", match: (p) => p === "/" },
  { href: "/congress", label: "Congress", match: (p) => under(p, ["/congress"]) },
  { href: "/federal", label: "Politicians", match: (p) => under(p, ["/federal", "/m/", "/compare", "/pairing"]) },
  { href: "/votes", label: "Votes & Bills", match: (p) => under(p, ["/votes", "/v/", "/b/", "/topics"]) },
  { href: "/search", label: "Search", match: (p) => under(p, ["/search"]) },
];

/** V5 L-6 (IMPLEMENTATIONv5.md V-07): Accountability left the primary navigation until
 *  that page has content. Its route stays and so does its footer link: the footer's
 *  "Sections" list is the primary items plus this one. */
export const FOOTER_SECTIONS: { href: string; label: string }[] = [
  ...PRIMARY.map((t) => ({ href: t.href, label: t.label })),
  { href: "/accountability", label: "Accountability" },
];

/** Phone bottom navigation, under 768 px (§4.6; prompt §16). */
export const BOTTOM: NavItem[] = PRIMARY.filter((t) =>
  ["/", "/congress", "/federal", "/search"].includes(t.href));

/** Secondary navigation: the footer (S-14). Methodology, sources, corrections and
 *  privacy leave the primary navigation; contextual links elsewhere stay. */
export const SECONDARY: { href: string; label: string }[] = [
  { href: "/methods", label: "Methodology" },
  { href: "/methods#sources", label: "Data sources" },
  // V5 L-3: the rule that orders the front page left the homepage's lead for here.
  { href: "/methods#lead-stories", label: "How these stories are chosen" },
  { href: "/corrections", label: "Corrections" },
  { href: "/privacy", label: "Privacy" },
  { href: "/feed.xml", label: "Activity feed (Atom)" },
];

/** Where the header's "Find my representatives" action points: section F of the
 *  homepage (S-10), built by WP-6 with this id. */
export const FIND_REPS_HREF = "/#your-representatives";
export const FIND_REPS_LABEL = "Find my representatives";

/** The active primary item for a path, or undefined. */
export function activeItem(path: string, items: NavItem[] = PRIMARY): NavItem | undefined {
  return items.find((t) => t.match(path));
}
