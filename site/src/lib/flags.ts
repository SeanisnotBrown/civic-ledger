// The ONE reader of PUBLIC_FUTURE_SLOTS (IMPLEMENTATIONv3.md §5 Phase 10 "The flag";
// owner ruling P10-Q3, 2026-12-01: one switch for every future slot).
//
// Set to "on" at BUILD time, the build includes the slots for unbuilt phases (4-9, 11).
// Unset, or anything else, it does not: that is what the public gets. It is never set
// in a workflow, in site/wrangler.jsonc, or in a committed env file. A flag-on build
// goes to site/dist-flag-on/ and is for screenshots only.
//
// Keep the markup attribute out of this module: the slot wrapper
// (components/ui/FutureSlot.astro) stamps it, so nothing imported by a client island
// can carry it into a script bundle.

/** True only for a build made with PUBLIC_FUTURE_SLOTS=on. */
export const FUTURE_SLOTS_ON: boolean =
  (import.meta.env.PUBLIC_FUTURE_SLOTS ?? process.env.PUBLIC_FUTURE_SLOTS) === "on";

/** The phases a slot may belong to: the unbuilt ones (§5). */
export type FuturePhase = 4 | 5 | 6 | 7 | 8 | 9 | 11;

/** Whether a slot owned by `phase` renders in this build. One switch for all phases
 *  today (P10-Q3); the phase is carried so each slot can be found and un-gated by the
 *  phase that ships it, in the same commit as the feature (rule 0). */
export function showFutureSlot(phase: FuturePhase): boolean {
  void phase;
  return FUTURE_SLOTS_ON;
}

/** Routes that exist only in a flag-on build, with the phase that owns each.
 *  scripts/check-flag-off.mjs keeps its own copy of these paths and fails if any is
 *  built or linked in a flag-off build. */
export const GATED_ROUTES: { path: string; phase: FuturePhase | "p10" }[] = [
  { path: "/rankings", phase: 4 },   // ruling 6; filled in increment (f)
  { path: "/p10-preview", phase: "p10" }, // the Phase 10 component preview, review only
  // Increment (f): the gated pages of Phases 7, 8 and 9. The NAMES are proposals
  // (docs/design/p10/06-rankings-and-slots/README.md), not a public contract until the
  // owning phase ships; components/slots/routes.ts holds the same paths for links.
  { path: "/account/sign-up", phase: 7 },
  { path: "/account/verify", phase: 7 },
  { path: "/account/sign-in", phase: 7 },
  { path: "/account/reset", phase: 7 },
  { path: "/account/settings", phase: 7 },
  { path: "/account/subscriptions", phase: 7 },
  { path: "/tools", phase: 8 },
  { path: "/methods/fact-check", phase: 9 },
];

/** getStaticPaths body for a gated page: one path when the flag is on, none when off,
 *  so a flag-off build leaves no file for it. Use with a [...slug].astro route. */
export function gatedPaths(): { params: { slug: undefined } }[] {
  return FUTURE_SLOTS_ON ? [{ params: { slug: undefined } }] : [];
}
