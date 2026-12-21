// Header controls (WP-6): the appearance switch and the saved-representatives panel.
// Writes localStorage only when the reader picks Light or Dark; deletes on "Match my
// device" and on "Forget".
import { STATE_NAME } from "../../lib/states";
import { chooseTheme, storedTheme, type ThemeChoice } from "../../lib/v4/theme";
import {
  REPS_EVENT, forgetChoice, savedChoice, seatLabel, type RepsEventDetail,
} from "../../lib/v4/myreps";
import { pageData, choiceWords } from "./render";

type Pop = { btn: HTMLButtonElement; panel: HTMLElement };
const pops: Pop[] = [];

function close(p: Pop, focus = false): void {
  p.panel.hidden = true;
  p.btn.setAttribute("aria-expanded", "false");
  if (focus) p.btn.focus();
}

function wire(p: Pop): void {
  pops.push(p);
  p.btn.addEventListener("click", () => {
    const open = p.panel.hidden;
    for (const o of pops) if (o !== p) close(o);
    p.panel.hidden = !open;
    p.btn.setAttribute("aria-expanded", String(open));
  });
  p.panel.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") close(p, true);
  });
  p.btn.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !p.panel.hidden) close(p);
  });
}

document.addEventListener("click", (ev) => {
  for (const p of pops) {
    if (p.panel.hidden) continue;
    const t = ev.target as Node;
    if (!p.panel.contains(t) && !p.btn.contains(t)) close(p);
  }
});

function initTheme(): void {
  const wrap = document.querySelector<HTMLElement>("[data-theme-switch]");
  const btn = wrap?.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  const panel = wrap?.querySelector<HTMLElement>("[data-theme-panel]");
  if (!wrap || !btn || !panel) return;
  const opts = [...panel.querySelectorAll<HTMLButtonElement>("[data-theme-choice]")];
  const mark = (c: ThemeChoice) => {
    for (const o of opts) o.setAttribute("aria-pressed", String(o.dataset.themeChoice === c));
  };
  mark(storedTheme());
  // Re-read on open: /privacy's "Delete both" can clear it while the page is open.
  btn.addEventListener("click", () => mark(storedTheme()));
  for (const o of opts) {
    o.addEventListener("click", () => {
      const c = o.dataset.themeChoice as ThemeChoice;
      chooseTheme(c);
      mark(c);
    });
  }
  wire({ btn, panel });
  wrap.hidden = false;
}

function initReps(): void {
  const root = document.querySelector<HTMLElement>("[data-reps-hdr]");
  const link = root?.querySelector<HTMLAnchorElement>("[data-shell-reps]");
  const btn = root?.querySelector<HTMLButtonElement>("[data-reps-hdr-btn]");
  const panel = root?.querySelector<HTMLElement>("[data-reps-hdr-panel]");
  const words = root?.querySelector<HTMLElement>("[data-reps-hdr-choice]");
  const forget = root?.querySelector<HTMLButtonElement>("[data-reps-hdr-forget]");
  const go = root?.querySelector<HTMLAnchorElement>("[data-reps-hdr-go]");
  if (!root || !link || !btn || !panel || !words || !forget) return;
  const p = { btn, panel };
  wire(p);

  const show = () => {
    const c = savedChoice();
    const saved = !!c;
    link.hidden = saved;
    btn.hidden = !saved;
    if (!saved) close(p);
    if (c) {
      words.textContent = pageData()
        ? choiceWords(pageData(), c, STATE_NAME)
        : c.district === null ? (STATE_NAME[c.state] ?? c.state) : `${STATE_NAME[c.state] ?? c.state}, ${seatLabel(c.district)}`;
    }
  };
  show();
  forget.addEventListener("click", () => {
    forgetChoice();
    show();
    link.focus();
    window.dispatchEvent(new CustomEvent<RepsEventDetail & { from: string }>(REPS_EVENT, {
      detail: { choice: null, saved: false, from: "header" },
    }));
  });
  go?.addEventListener("click", () => close(p));
  window.addEventListener(REPS_EVENT, (ev) => {
    if ((ev as CustomEvent<{ from: string }>).detail.from !== "header") show();
  });
}

export function initHeader(): void {
  initTheme();
  initReps();
}
