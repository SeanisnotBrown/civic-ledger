// Palette proposals for the three P10 visual directions, BY JOB.
// Design input only: nothing here is read by the site build. Every hex value is a
// builder proposal for the owner's pick (IMPLEMENTATIONv3.md §2, ruling 8).
//
// Jobs with hue: interaction (direction 1 only), grade, party.
// Outcomes and vote positions carry NO hue in any direction: they are told apart
// by fill and outline in the ink color plus their printed label, so no color ever
// does two jobs.

export const DIRECTIONS = [
  {
    n: 1,
    slug: "1-newsroom",
    name: "Newsroom",
    scheme: "light",
    c: {
      canvas: "#f6f2ea",
      surface: "#fffcf6",
      text: "#1c1a17",
      text2: "#57524a",
      rule: "#d6cfc1",
      ruleSoft: "#e7e1d5",
      accent: "#0b5c66", // interaction: links, primary button, selected, focus
      accentText: "#ffffff", // text on an accent fill
      accentTint: "#e1eeee",
      gA: "#2f6b3c", gB: "#5f7a1c", gC: "#8a6d06", gD: "#b4530f", gF: "#4f3b33",
      gText: "#ffffff", // letter on a grade fill
      pD: "#2c59a6", pR: "#b02a45", pI: "#72706c",
      ink: "#1c1a17", // outcome + position glyphs
      demoGround: "#efe9dd",
    },
  },
  {
    n: 2,
    slug: "2-civic-white",
    name: "Civic White",
    scheme: "light",
    c: {
      canvas: "#ffffff",
      surface: "#f4f4f4",
      text: "#191919",
      text2: "#5c5c5c",
      rule: "#e1e1e1",
      ruleSoft: "#ececec",
      accent: "#191919", // interaction is ink: black buttons, black selected, ink links
      accentText: "#ffffff",
      accentTint: "#ebebeb",
      gA: "#2e6e45", gB: "#617c1f", gC: "#8b6c07", gD: "#b4560f", gF: "#503d35",
      gText: "#ffffff",
      pD: "#315ebc", pR: "#b22c4a", pI: "#646a71",
      pDTint: "#e8f0ff", pRTint: "#fbeaec", pITint: "#efefef",
      ink: "#191919",
      demoGround: "#e6edeb", // sage hero band (a ground, not a signal)
    },
  },
  {
    n: 3,
    slug: "3-graphite-ledger",
    name: "Graphite Ledger",
    scheme: "dark",
    c: {
      canvas: "#121315",
      surface: "#1b1c1f",
      text: "#ececec",
      text2: "#b4b5b9",
      rule: "#34353a",
      ruleSoft: "#26272b",
      accent: "#f2f2f2", // interaction is near-white, as today, with an underline/fill
      accentText: "#121315",
      accentTint: "#2a2b2f",
      gA: "#79c393", gB: "#bccb62", gC: "#e2c055", gD: "#ee9147", gF: "#a7826d",
      gText: "#121315",
      pD: "#7397ea", pR: "#f0657f", pI: "#9aa1a9",
      ink: "#ececec",
      demoGround: "#18191c",
    },
  },
];

export const GRADE_LABELS = [
  ["A", "A — Strong attendance"],
  ["B", "B — Good attendance"],
  ["C", "C — Fair attendance"],
  ["D", "D — Weak attendance"],
  ["F", "F — Poor attendance"],
];
