# V4 token contrast table (WP-1)

Computed 2026-12-17 from the values in `site/src/styles/tokens.css` (light: the first
`:root` block; dark: `:root[data-theme="dark"]`, which the `prefers-color-scheme: dark`
block repeats). Ratios are WCAG 2 contrast ratios (relative luminance, sRGB). The
done-criterion (IMPLEMENTATIONv4.md §4) is: no text pair under 4.5:1, no control
boundary or meaningful non-text mark under 3:1. **No failing pair: 60 pairs, both
themes.**

Pairs not listed are decorative by design and carry no information on their own:
`--rule` and `--rule-soft` hairlines, `--track` bar tracks, `--navy-2` bands, the
tally bar's segments (the tally line beside them carries the counts). `--rule-strong`
is a control border on `--canvas` and `--surface` only (§4.1); on `--sunk` it is 2.87
in light, so no control sits on `--sunk`.

The axe run in `site/e2e/a11y.spec.ts` checks the rendered pages in both themes; this
table checks the tokens themselves.

| Pair | Kind, minimum | Light | Dark |
|---|---|---|---|
| `--ink` on `--canvas` | text, 4.5 | 17.12 | 15.84 |
| `--ink` on `--surface` | text, 4.5 | 17.89 | 14.48 |
| `--ink` on `--sunk` | text, 4.5 | 16.06 | 15.19 |
| `--ink` on `--raised` | text, 4.5 | 17.89 | 12.91 |
| `--ink-2` on `--canvas` | text, 4.5 | 10.01 | 10.21 |
| `--ink-2` on `--surface` | text, 4.5 | 10.46 | 9.33 |
| `--ink-2` on `--sunk` | text, 4.5 | 9.39 | 9.79 |
| `--ink-2` on `--raised` | text, 4.5 | 10.46 | 8.32 |
| `--ink-3` on `--canvas` | text, 4.5 | 5.74 | 7.06 |
| `--ink-3` on `--surface` | text, 4.5 | 6.00 | 6.45 |
| `--ink-3` on `--sunk` | text, 4.5 | 5.38 | 6.77 |
| `--ink-3` on `--raised` | text, 4.5 | 6.00 | 5.76 |
| `--ink-4` on `--canvas` | text, 4.5 | 7.81 | 8.55 |
| `--ink-4` on `--surface` | text, 4.5 | 8.16 | 7.81 |
| `--ink-4` on `--sunk` | text, 4.5 | 7.32 | 8.19 |
| `--accent` on `--canvas` | text, 4.5 | 6.10 | 8.92 |
| `--accent` on `--surface` | text, 4.5 | 6.37 | 8.15 |
| `--accent` on `--sunk` | text, 4.5 | 5.72 | 8.55 |
| `--accent` on `--accent-tint` | text, 4.5 | 5.50 | 6.53 |
| `--ink` on `--accent-tint` | text, 4.5 | 15.43 | 11.59 |
| `--on-accent` on `--accent` | text, 4.5 | 6.37 | 8.00 |
| `--on-navy` on `--navy` | text, 4.5 | 16.06 | 15.29 |
| `--on-navy-2` on `--navy` | text, 4.5 | 10.10 | 9.86 |
| `--on-navy-accent` on `--navy` | text, 4.5 | 8.57 | 8.61 |
| `--on-navy` on `--navy-2` | text, 4.5 | 13.11 | 12.24 |
| `--on-navy-2` on `--navy-2` | text, 4.5 | 8.25 | 7.89 |
| `--ink` on `--surface` (menu panel) | text, 4.5 | 17.89 | 14.48 |
| `--ink-3` on `--surface` (bottom nav label) | text, 4.5 | 6.00 | 6.45 |
| `--party-d` on `--canvas` | text, 4.5 | 6.51 | 8.15 |
| `--party-r` on `--canvas` | text, 4.5 | 6.16 | 8.30 |
| `--party-i` on `--canvas` | text, 4.5 | 5.33 | 8.29 |
| `--party-d` on `--surface` | text, 4.5 | 6.80 | 7.45 |
| `--party-r` on `--surface` | text, 4.5 | 6.44 | 7.59 |
| `--party-i` on `--surface` | text, 4.5 | 5.57 | 7.58 |
| `--on-grade` on `--grade-a` | text, 4.5 | 6.38 | 8.47 |
| `--on-grade` on `--grade-b` | text, 4.5 | 4.90 | 9.46 |
| `--on-grade` on `--grade-c` | text, 4.5 | 4.92 | 9.77 |
| `--on-grade` on `--grade-d` | text, 4.5 | 5.02 | 8.44 |
| `--on-grade` on `--grade-f` | text, 4.5 | 10.47 | 8.35 |
| `--passed` on `--canvas` | text, 4.5 | 5.16 | 8.56 |
| `--passed` on `--passed-tint` | text, 4.5 | 4.71 | 6.50 |
| `--failed` on `--canvas` | text, 4.5 | 5.69 | 7.88 |
| `--failed` on `--failed-tint` | text, 4.5 | 5.04 | 6.46 |
| `--scheduled` on `--canvas` | text, 4.5 | 5.67 | 10.46 |
| `--scheduled` on `--scheduled-tint` | text, 4.5 | 5.24 | 8.12 |
| `--on-scheduled` on `--scheduled-fill` | text, 4.5 | 7.86 | 10.46 |
| `--pending` on `--canvas` | text, 4.5 | 5.74 | 7.68 |
| `--pending` on `--pending-tint` | text, 4.5 | 5.20 | 6.02 |
| `--decided` on `--canvas` | text, 4.5 | 10.01 | 10.21 |
| `--decided` on `--sunk` | text, 4.5 | 9.39 | 9.79 |
| `--rule-strong` on `--canvas` | non-text, 3.0 | 3.06 | 3.95 |
| `--rule-strong` on `--surface` | non-text, 3.0 | 3.20 | 3.61 |
| `--on-navy-2` on `--navy` (menu button and field borders on navy) | non-text, 3.0 | 10.10 | 9.86 |
| `--accent` on `--canvas` (focus ring) | non-text, 3.0 | 6.10 | 8.92 |
| `--accent` on `--surface` (focus ring) | non-text, 3.0 | 6.37 | 8.15 |
| `--on-navy-accent` on `--navy` (focus ring on navy) | non-text, 3.0 | 8.57 | 8.61 |
| `--passed` on `--canvas` (mark shape) | non-text, 3.0 | 5.16 | 8.56 |
| `--failed` on `--canvas` (mark shape) | non-text, 3.0 | 5.69 | 7.88 |
| `--scheduled` on `--canvas` (diamond edge) | non-text, 3.0 | 5.67 | 10.46 |
| `--pending` on `--canvas` (mark shape) | non-text, 3.0 | 5.74 | 7.68 |

## How to recompute

From `site/`: save the script below as a file and run `node <file> src/styles/tokens.css`.
It prints the rows above and, on stderr, the number of failing pairs.

<details><summary>contrast script</summary>

```js
const fs=require("fs");
const css=fs.readFileSync(process.argv[2],"utf8");
function block(re){const m=css.match(re);const o={};for(const x of m[1].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi))o[x[1]]=x[2].toUpperCase();return o;}
const light=block(/\/\* ---- 1\. §4 tokens, light[\s\S]*?:root \{([\s\S]*?)\n\}/);
const dark=block(/:root\[data-theme="dark"\] \{([\s\S]*?)\n\}/);
const L=h=>{h=h.replace('#','');const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
// [fg, bg, kind] kind: text (4.5) | ui (3.0)
const pairs=[
 ["ink","canvas","text"],["ink","surface","text"],["ink","sunk","text"],["ink","raised","text"],
 ["ink-2","canvas","text"],["ink-2","surface","text"],["ink-2","sunk","text"],["ink-2","raised","text"],
 ["ink-3","canvas","text"],["ink-3","surface","text"],["ink-3","sunk","text"],["ink-3","raised","text"],
 ["ink-4","canvas","text"],["ink-4","surface","text"],["ink-4","sunk","text"],
 ["accent","canvas","text"],["accent","surface","text"],["accent","sunk","text"],["accent","accent-tint","text"],["ink","accent-tint","text"],["on-accent","accent","text"],
 ["on-navy","navy","text"],["on-navy-2","navy","text"],["on-navy-accent","navy","text"],["on-navy","navy-2","text"],["on-navy-2","navy-2","text"],
 ["ink","surface","text","(menu panel)"],
 ["ink-3","surface","text","(bottom nav label)"],
 ["party-d","canvas","text"],["party-r","canvas","text"],["party-i","canvas","text"],["party-d","surface","text"],["party-r","surface","text"],["party-i","surface","text"],
 ["on-grade","grade-a","text"],["on-grade","grade-b","text"],["on-grade","grade-c","text"],["on-grade","grade-d","text"],["on-grade","grade-f","text"],
 ["passed","canvas","text"],["passed","passed-tint","text"],["failed","canvas","text"],["failed","failed-tint","text"],
 ["scheduled","canvas","text"],["scheduled","scheduled-tint","text"],["on-scheduled","scheduled-fill","text"],
 ["pending","canvas","text"],["pending","pending-tint","text"],["decided","canvas","text"],["decided","sunk","text"],
 ["rule-strong","canvas","ui"],["rule-strong","surface","ui"],
 ["on-navy-2","navy","ui","(menu button and field borders on navy)"],
 ["accent","canvas","ui","(focus ring)"],["accent","surface","ui","(focus ring)"],["on-navy-accent","navy","ui","(focus ring on navy)"],
 ["passed","canvas","ui","(mark shape)"],["failed","canvas","ui","(mark shape)"],["scheduled","canvas","ui","(diamond edge)"],["pending","canvas","ui","(mark shape)"],
];
let out=[],fails=0;
for(const [f,b,k,note] of pairs){
  const row=[];
  for(const [name,t] of [["light",light],["dark",dark]]){
    const fg=t[f],bg=t[b];
    if(!fg||!bg){row.push("n/a");continue}
    const r=cr(fg,bg);const min=k==="text"?4.5:3;const ok=r>=min;if(!ok)fails++;
    row.push(`${r.toFixed(2)}${ok?"":" **FAIL**"}`);
  }
  out.push(`| \`--${f}\` on \`--${b}\`${note?" "+note:""} | ${k==="text"?"text, 4.5":"non-text, 3.0"} | ${row[0]} | ${row[1]} |`);
}
console.log(out.join("\n"));
console.error("fails",fails,"pairs",pairs.length);
```

</details>
