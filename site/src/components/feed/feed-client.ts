// Client behaviour for the feed, the scoreboard and the history calendar (WP-4).
// Progressive enhancement only: with JavaScript off every row of the default window is
// in the page and visible, and the controls stay hidden.
//
// Relative words ("Today", "Yesterday", "This week", "Last week") are printed only when
// the reader's own clock makes them true (IMPLEMENTATIONv4.md §3.2 C). The built page
// prints dates.

/** The reader's local date, YYYY-MM-DD. */
export function readerDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Monday of the reader's week, shifted by whole weeks. */
export function readerWeekStart(weeks = 0): string {
  const d = new Date();
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow + weeks * 7);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Swap in a relative word on every [data-rel-day] / [data-rel-week] label that the
 *  reader's clock makes true. */
export function relabel(root: ParentNode = document): void {
  const today = readerDate(0);
  const yesterday = readerDate(-1);
  root.querySelectorAll<HTMLElement>("[data-rel-day]").forEach((el) => {
    const d = el.dataset.relDay;
    if (d === today) el.textContent = "Today";
    else if (d === yesterday) el.textContent = "Yesterday";
  });
  const thisWeek = readerWeekStart(0);
  const lastWeek = readerWeekStart(-1);
  root.querySelectorAll<HTMLElement>("[data-rel-week]").forEach((el) => {
    const w = el.dataset.relWeek;
    if (w === thisWeek) el.textContent = "This week";
    else if (w === lastWeek) el.textContent = "Last week";
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function md(iso: string): string {
  return `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
}

type Show =
  | "all" | "house" | "senate" | "passed" | "failed" | "major" | "nominations" | "procedural"
  | "votes" | "law" | "vetoes" | "amendments" | "nomination-votes";

const SHOW_WORDS: Record<string, [string, string]> = {
  votes: ["recorded vote", "recorded votes"],
  passed: ["measure passed", "measures passed"],
  failed: ["measure failed", "measures failed"],
  law: ["measure became law", "measures became law"],
  vetoes: ["veto or veto-override story", "veto or veto-override stories"],
  amendments: ["recorded amendment vote", "recorded amendment votes"],
  "nomination-votes": ["recorded vote on a nomination", "recorded votes on nominations"],
};

interface State { show: Show; chamber: string | null; from: string | null; to: string | null }

function has(el: HTMLElement, attr: string): boolean {
  return el.hasAttribute(attr);
}
function words(v: string | undefined): string[] {
  return (v ?? "").split(" ").filter(Boolean);
}

function storyMatches(li: HTMLElement, st: State): boolean {
  const date = li.dataset.date ?? "";
  if (st.from && date < st.from) return false;
  if (st.to && date > st.to) return false;
  const chambers = words(li.dataset.chambers);
  if (st.chamber && !chambers.includes(st.chamber)) return false;
  const rolls = [...li.querySelectorAll<HTMLElement>("[data-roll-item]")]
    .filter((r) => !st.chamber || r.dataset.chamber === st.chamber);
  switch (st.show) {
    case "all": return true;
    case "house": return chambers.includes("house");
    case "senate": return chambers.includes("senate");
    case "passed": return st.chamber ? words(li.dataset.passed).includes(st.chamber) : !!li.dataset.passed;
    case "failed": return st.chamber ? words(li.dataset.failed).includes(st.chamber) : !!li.dataset.failed;
    case "major": return has(li, "data-major");
    case "nominations": return has(li, "data-nom");
    case "procedural": return has(li, "data-proc");
    case "votes": return rolls.length > 0;
    case "law": return li.dataset.lead === "became_law";
    case "vetoes": return has(li, "data-veto");
    case "amendments": return rolls.some((r) => r.dataset.class === "amendment");
    case "nomination-votes": return rolls.some((r) => r.hasAttribute("data-nomq"));
  }
  return true;
}

/** How many records the current view holds, in the unit its figure counted. */
function countOf(visible: HTMLElement[], st: State): number {
  const rolls = () => visible.flatMap((li) => [...li.querySelectorAll<HTMLElement>("[data-roll-item]")])
    .filter((r) => !st.chamber || r.dataset.chamber === st.chamber);
  switch (st.show) {
    case "votes": return rolls().length;
    case "amendments": return rolls().filter((r) => r.dataset.class === "amendment").length;
    case "nomination-votes": return rolls().filter((r) => r.hasAttribute("data-nomq")).length;
    case "passed":
    case "failed":
      return new Set(visible.map((li) => li.dataset.bill).filter(Boolean)).size;
    default: return visible.length;
  }
}

function apply(root: HTMLElement, st: State): void {
  const stories = [...root.querySelectorAll<HTMLElement>("[data-story]")];
  const visible: HTMLElement[] = [];
  for (const li of stories) {
    const ok = storyMatches(li, st);
    li.hidden = !ok;
    if (ok) visible.push(li);
  }
  // Open the steps of a story when the figure counted a vote that sits inside them.
  if (["votes", "amendments", "nomination-votes"].includes(st.show)) {
    for (const li of visible) li.querySelectorAll("details.fs-steps").forEach((d) => d.setAttribute("open", ""));
  }
  root.querySelectorAll<HTMLElement>("[data-fd-day]").forEach((day) => {
    const any = day.querySelector("[data-story]:not([hidden])");
    const date = day.dataset.fdDay ?? "";
    const inRange = (!st.from || date >= st.from) && (!st.to || date <= st.to);
    // A day stays when it holds a matching story, or when the view is "everything" and
    // the day is in range (its count lines are records too).
    day.hidden = !(any || (st.show === "all" && !st.chamber && inRange));
    day.querySelectorAll<HTMLElement>("[data-fd-group]").forEach((g) => {
      g.hidden = !g.querySelector("[data-story]:not([hidden])");
    });
    day.querySelectorAll<HTMLElement>("[data-fd-extra]").forEach((x) => {
      x.hidden = !(st.show === "all" && !st.chamber);
    });
  });

  const status = root.querySelector<HTMLElement>("[data-fd-status]");
  const empty = root.querySelector<HTMLElement>("[data-fd-empty]");
  const n = countOf(visible, st);
  const range = st.from && st.to ? (st.from === st.to ? md(st.from) : `${md(st.from)} – ${md(st.to)}`) : "";
  const where = st.chamber ? ` in the ${st.chamber === "house" ? "House" : "Senate"}` : "";
  if (status) {
    const unit = SHOW_WORDS[st.show];
    if (unit) {
      status.textContent = `${n.toLocaleString("en-US")} ${n === 1 ? unit[0] : unit[1]}${where}${range ? `, ${range}` : ""}.`;
    } else {
      status.textContent = `${n.toLocaleString("en-US")} ${n === 1 ? "story" : "stories"}${where}${range ? `, ${range}` : ""}.`;
    }
    status.dataset.count = String(n);
  }
  if (empty) empty.hidden = visible.length > 0;
}

function shiftDay(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const monthName = (iso: string) =>
  new Date(`${iso.slice(0, 7)}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** Wire one feed root. Reads `?chamber=&show=&from=&to=` when the root allows it. */
export function initFeed(root: HTMLElement): void {
  const controls = root.querySelector<HTMLElement>("[data-fd-controls]");
  if (controls) controls.hidden = false;
  relabel(root);

  const def = root.querySelector<HTMLElement>("[data-fd-win][aria-pressed='true']");
  const st: State = {
    show: "all", chamber: null,
    from: def?.dataset.from ?? null, to: def?.dataset.to ?? null,
  };
  if (root.hasAttribute("data-fd-url")) {
    const q = new URLSearchParams(location.search);
    const show = q.get("show");
    const ch = q.get("chamber");
    const from = q.get("from");
    const to = q.get("to");
    if (ch === "house" || ch === "senate") st.chamber = ch;
    if (show && (show in SHOW_WORDS || ["all", "major", "nominations", "procedural"].includes(show))) st.show = show as Show;
    if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) st.from = from;
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) st.to = to;
    // The page carries only its own dates (/congress the latest 7 days, a month page its
    // month). A range reaching outside them is cut to them, the status line prints the
    // dates shown, and a line links to the month page holding the rest.
    const min = root.dataset.fdMin;
    const max = root.dataset.fdMax;
    if (min && max && st.from && st.to && st.from <= st.to) {
      const restHref = (f: string, t: string) => {
        const p = new URLSearchParams(q);
        p.set("from", f);
        p.set("to", t);
        return `/congress/${t.slice(0, 7)}?${p.toString()}#feed`;
      };
      if (st.to < min || st.from > max) {
        const href = restHref(st.from, st.to);
        if (!href.startsWith(`${location.pathname.replace(/\/$/, "")}?`)) {
          location.replace(href);
          return;
        }
      }
      const notes: [string, string, string][] = [];
      if (st.from < min) {
        notes.push([`Dates before ${md(min)} are on the `, restHref(st.from, shiftDay(min, -1)), monthName(shiftDay(min, -1))]);
        st.from = min;
      }
      if (st.to > max && st.from <= max) {
        notes.push([`Dates after ${md(max)} are on the `, restHref(shiftDay(max, 1), st.to), monthName(st.to)]);
        st.to = max;
      }
      const el = root.querySelector<HTMLElement>("[data-fd-elsewhere]");
      if (el && notes.length) {
        for (const [text, href, name] of notes) {
          const line = document.createElement("span");
          const a = document.createElement("a");
          a.href = href;
          a.className = "ui-link";
          a.textContent = `${name} page`;
          line.append(text, a, ". ");
          el.append(line);
        }
        el.hidden = false;
      }
    }
    if (q.has("show") || q.has("from")) {
      // A figure's own view: no chip describes it, so none is pressed.
      root.querySelectorAll("[data-fd-show],[data-fd-win]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      const from = root.querySelector<HTMLInputElement>("[data-fd-from]");
      const to = root.querySelector<HTMLInputElement>("[data-fd-to]");
      if (from && st.from) from.value = st.from;
      if (to && st.to) to.value = st.to;
    }
  }

  root.querySelectorAll<HTMLButtonElement>("[data-fd-show]").forEach((b) => {
    b.addEventListener("click", () => {
      root.querySelectorAll("[data-fd-show]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const v = b.dataset.fdShow as Show;
      st.show = v;
      st.chamber = null;
      apply(root, st);
    });
  });
  root.querySelectorAll<HTMLButtonElement>("[data-fd-win]").forEach((b) => {
    b.addEventListener("click", () => {
      root.querySelectorAll("[data-fd-win]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      st.from = b.dataset.from ?? null;
      st.to = b.dataset.to ?? null;
      apply(root, st);
    });
  });
  const from = root.querySelector<HTMLInputElement>("[data-fd-from]");
  const to = root.querySelector<HTMLInputElement>("[data-fd-to]");
  root.querySelector<HTMLFormElement>("[data-fd-range]")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!from?.value || !to?.value) return;
    root.querySelectorAll("[data-fd-win]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    st.from = from.value <= to.value ? from.value : to.value;
    st.to = from.value <= to.value ? to.value : from.value;
    apply(root, st);
  });
  root.querySelector<HTMLButtonElement>("[data-fd-reset]")?.addEventListener("click", () => {
    st.show = "all"; st.chamber = null;
    const d = root.querySelector<HTMLElement>("[data-fd-win][data-default]");
    st.from = d?.dataset.from ?? null; st.to = d?.dataset.to ?? null;
    root.querySelectorAll("[data-fd-show]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.fdShow === "all")));
    root.querySelectorAll("[data-fd-win]").forEach((x) => x.setAttribute("aria-pressed", String(x === d)));
    apply(root, st);
  });
  apply(root, st);
  root.setAttribute("data-fd-ready", "");
}

/** Period tabs on the scoreboard: one panel at a time once JavaScript runs. */
export function initTabs(root: HTMLElement): void {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-sb-tab]")];
  const panels = [...root.querySelectorAll<HTMLElement>("[data-sb-panel]")];
  const bar = root.querySelector<HTMLElement>("[data-sb-tabs]");
  if (!tabs.length || !bar) return;
  bar.hidden = false;
  relabel(root);
  const show = (key: string) => {
    for (const t of tabs) t.setAttribute("aria-pressed", String(t.dataset.sbTab === key));
    for (const p of panels) p.hidden = p.dataset.sbPanel !== key;
  };
  for (const t of tabs) t.addEventListener("click", () => show(t.dataset.sbTab ?? ""));
  show(tabs.find((t) => t.getAttribute("aria-pressed") === "true")?.dataset.sbTab ?? tabs[0].dataset.sbTab ?? "");
}
