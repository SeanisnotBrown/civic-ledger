// P10 (f): the paths of the gated pages the slot components link to. PROPOSED names
// (docs/design/p10/06-rankings-and-slots/README.md); not a public contract until the
// owning phase ships. Each is also listed in lib/flags.ts GATED_ROUTES and in
// scripts/check-flag-off.mjs, so a flag-off build that builds or links one fails.

export const ACCOUNT_ROUTES = {
  signUp: "/account/sign-up",
  verify: "/account/verify",
  signIn: "/account/sign-in",
  reset: "/account/reset",
  settings: "/account/settings",
  subscriptions: "/account/subscriptions",
} as const;

export const TOOLS_ROUTE = "/tools";
export const FACT_CHECK_ROUTE = "/methods/fact-check";
