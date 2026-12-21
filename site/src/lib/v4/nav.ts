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

/** Primary navigation, in the owner's order (S-14; prompt §5). */
export const PRIMARY: NavItem[] = [
  { href: "/", label: "Today", match: (p) => p === "/" },
  { href: "/congress", label: "Congress", match: (p) => under(p, ["/congress"]) },
  { href: "/federal", label: "Politicians", match: (p) => under(p, ["/federal", "/m/", "/compare", "/pairing"]) },
  { href: "/votes", label: "Votes & Bills", match: (p) => under(p, ["/votes", "/v/", "/b/", "/topics"]) },
  { href: "/accountability", label: "Accountability", match: (p) => under(p, ["/accountability"]) },
  { href: "/search", label: "Search", match: (p) => under(p, ["/search"]) },
];

/** Phone bottom navigation, under 768 px (§4.6; prompt §16). */
export const BOTTOM: NavItem[] = PRIMARY.filter((t) =>
  ["/", "/congress", "/federal", "/search"].includes(t.href));

/** Secondary navigation: the footer (S-14). Methodology, sources, corrections and
 *  privacy leave the primary navigation; contextual links elsewhere stay. */
export const SECONDARY: { href: string; label: string }[] = [
  { href: "/methods", label: "Methodology" },
  { href: "/methods#sources", label: "Data sources" },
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
