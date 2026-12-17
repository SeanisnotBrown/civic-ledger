/** @jsxImportSource preact */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";

// V2-5 Nocturne (explorer, D73/D74): a CONTROLS-ONLY island. The 637-row metric table is
// static HTML rendered by /federal (crawlable, works JS-off, cheap first paint). This
// island hydrates the search box + chip filters + column toggles and enhances the table in
// place: it filters by toggling each row's inline `display`, sorts by reordering rows, and
// hides a column by toggling `display` on every `[data-col=key]`. It reads only the rows'
// own `data-*` attributes — it never owns or re-serialises the rows (rendering rows in the
// island is what sank mobile perf at D73). Default sort stays `name` and matches the static
// order, so the first (perf-critical) pass does no reorder and adds no layout shift.
//
// Filtering uses `el.style.display` (inline) not the `hidden` attribute: table cells and
// rows carry author `display` values that beat the UA `[hidden]{display:none}` in the
// cascade, so `hidden` could leave a "filtered-out" row visible while the count disagreed.

const GRADE_ORDER: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };
const LIST_ID = "member-list";
const MAX_COMPARE = 4; // /compare is hard-capped at four members.

type Col = { key: string; short: string };
type SavedView = {
  cmp: string[]; excl: [string, string][]; all: boolean;
  anchor: { id: string; top: number } | null;
};
type SortKey = string; // "name" | "grade" | a column key

function num(v: string | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export default function MemberBrowser({ total, columns }: { total: number; columns: Col[] }) {
  const [chamber, setChamber] = useState("all");
  const [party, setParty] = useState("all");
  const [grade, setGrade] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [count, setCount] = useState<number | null>(null);
  // Reader-side selection. Both are session-ephemeral (NOT in the URL — only filter/column
  // state is linkable per the spec). `excluded` maps id → name so the "Set aside" chips can
  // show the name without a DOM lookup. `compare` is an ordered id list, capped at 4.
  const [excluded, setExcluded] = useState<Map<string, string>>(new Map());
  const [compare, setCompare] = useState<string[]>([]);
  // D6 / AES-11 (P10 (c)): on a phone the other measures open for the whole list at once.
  const [allMeasures, setAllMeasures] = useState(false);
  const first = useRef(true);
  // D2 (P10 (c)): coming Back from a member page restores the reader's place in the list.
  // The browser restores the scroll before this island has re-applied the filter, so the
  // rows move under it. The island saves the first row in view (and the compare and
  // set-aside picks) in THIS page's own history entry, and puts the reader back on that
  // row once the filter is applied again. Nothing is kept beyond the tab's own
  // Back/Forward history, and nothing is added to the URL.
  const restoreTo = useRef<{ id: string; top: number } | null>(null);
  const awaitingState = useRef(false);

  const colKeys = useMemo(() => columns.map((c) => c.key), [columns]);

  // Deep-link support: dashboard tiles/band chips link here with query params so a headline
  // number clicks straight through to the list that reproduces it (?grade=A&sort=grade, …).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ch = p.get("chamber");
    if (ch === "house" || ch === "senate") setChamber(ch);
    const pa = p.get("party");
    if (pa === "D" || pa === "R" || pa === "I") setParty(pa);
    const gr = p.get("grade");
    if (gr && gr in GRADE_ORDER) { setGrade(gr); setSort("grade"); setDir("asc"); }
    const so = p.get("sort");
    if (so === "name") { setSort("name"); setDir("asc"); }
    else if (so === "grade") { setSort("grade"); setDir("asc"); }
    else if (so && colKeys.includes(so)) { setSort(so); setDir("desc"); }
    const query = p.get("q");
    if (query) setQ(query);
    if (ch || pa || gr || so || query) awaitingState.current = true;
    const saved = (window.history.state ?? {}).mb as SavedView | undefined;
    if (saved) {
      if (saved.cmp?.length) { setCompare(saved.cmp.slice(0, MAX_COMPARE)); awaitingState.current = true; }
      if (saved.excl?.length) { setExcluded(new Map(saved.excl)); awaitingState.current = true; }
      if (saved.all) { setAllMeasures(true); awaitingState.current = true; }
      if (saved.anchor) restoreTo.current = saved.anchor;
    }
  }, [colKeys]);

  // The one effect that touches the DOM: filter → sort → column visibility → header state.
  useEffect(() => {
    const list = document.getElementById(LIST_ID);
    if (!list) return;
    const isFirst = first.current;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-member]"));
    const needle = q.trim().toLowerCase();
    let shown = 0;
    for (const tr of rows) {
      const ok =
        !excluded.has(tr.dataset.id ?? "") &&
        (chamber === "all" || tr.dataset.chamber === chamber) &&
        (party === "all" || tr.dataset.party === party) &&
        (grade === "all" || tr.dataset.grade === grade) &&
        (!needle || (tr.dataset.search ?? "").includes(needle));
      tr.style.display = ok ? "" : "none";
      if (ok) shown++;
    }
    setCount(shown);

    // Sort. Skip entirely on the first pass while at the default name sort (static order
    // already matches) — that keeps the perf-critical initial render reorder-free.
    if (!(isFirst && sort === "name")) {
      const cmpName = (a: HTMLElement, b: HTMLElement) =>
        (a.dataset.name ?? "").localeCompare(b.dataset.name ?? "");
      const sign = dir === "asc" ? 1 : -1;
      const sorted = rows.slice().sort((a, b) => {
        if (sort === "name") return sign * cmpName(a, b);
        if (sort === "grade") {
          const ao = a.dataset.grade ? GRADE_ORDER[a.dataset.grade] : 99;
          const bo = b.dataset.grade ? GRADE_ORDER[b.dataset.grade] : 99;
          if (ao === 99 && bo === 99) return cmpName(a, b);
          if (ao === 99) return 1; // ungraded last, both directions
          if (bo === 99) return -1;
          return ao !== bo ? sign * (ao - bo) : cmpName(a, b);
        }
        const av = num(a.dataset[sort]);
        const bv = num(b.dataset[sort]);
        if (av == null && bv == null) return cmpName(a, b);
        if (av == null) return 1; // missing values sort LAST in both directions
        if (bv == null) return -1;
        return av !== bv ? sign * (av - bv) : cmpName(a, b);
      });
      const body = rows[0]?.parentNode;
      if (body) for (const tr of sorted) body.appendChild(tr);
    }

    // Column visibility — hide/show every header, cell, and definition entry by data-col.
    for (const key of colKeys) {
      const on = !hidden.has(key);
      for (const el of list.querySelectorAll<HTMLElement>(`[data-col="${key}"]`)) {
        el.style.display = on ? "" : "none";
      }
      const def = document.querySelector<HTMLElement>(`#defs-h ~ div [data-col="${key}"]`);
      if (def) def.style.display = on ? "" : "none";
    }

    // Header active/direction markers (CSS renders the ↑/↓ arrow from these) + aria-sort on
    // the enclosing columnheader so assistive tech announces the sorted column + direction.
    for (const btn of list.querySelectorAll<HTMLElement>(".hdr-btn")) {
      const active = btn.dataset.sort === sort;
      if (active) { btn.dataset.active = ""; btn.dataset.dir = dir; }
      else { delete btn.dataset.active; delete btn.dataset.dir; }
      const header = btn.closest<HTMLElement>('[role="columnheader"]');
      if (header) header.setAttribute("aria-sort", active ? (dir === "asc" ? "ascending" : "descending") : "none");
    }

    // Reflect filter/sort state in the URL so a filtered view is linkable. Skip on the
    // very first pass so an incoming deep-link (?grade=A&sort=grade) is not clobbered
    // before its state has been applied.
    if (!isFirst) {
      const p = new URLSearchParams();
      if (chamber !== "all") p.set("chamber", chamber);
      if (party !== "all") p.set("party", party);
      if (grade !== "all") p.set("grade", grade);
      if (q.trim()) p.set("q", q.trim());
      if (sort !== "name") p.set("sort", sort);
      const qs = p.toString();
      window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
    }

    // D2: back on the row the reader left, once the restored filter has been applied.
    if (restoreTo.current && !(isFirst && awaitingState.current)) {
      const { id, top } = restoreTo.current;
      restoreTo.current = null;
      const row = list.querySelector<HTMLElement>(`[data-member][data-id="${id}"]`);
      if (row && row.style.display !== "none") {
        // Rows off screen use an estimated height (content-visibility), so one jump can
        // land a little off once they render: re-measure and correct for a few frames.
        let tries = 0;
        const settle = () => {
          const off = row.getBoundingClientRect().top - top;
          if (Math.abs(off) >= 1) window.scrollTo(0, window.scrollY + off);
          if (++tries < 6) requestAnimationFrame(settle);
        };
        requestAnimationFrame(settle);
      }
    }

    first.current = false;
  }, [chamber, party, grade, q, sort, dir, hidden, excluded, colKeys]);

  // D2: keep the reader's place and picks in this page's history entry (see restoreTo).
  // Saved when the picks change, after scrolling stops, and when the page is left.
  const saveView = () => {
    const list = document.getElementById(LIST_ID);
    if (!list) return;
    let anchor: { id: string; top: number } | null = null;
    for (const row of Array.from(list.querySelectorAll<HTMLElement>("[data-member]"))) {
      if (row.style.display === "none") continue;
      const r = row.getBoundingClientRect();
      if (r.bottom > 0) { anchor = { id: row.dataset.id ?? "", top: r.top }; break; }
    }
    const view: SavedView = { cmp: compare, excl: [...excluded], all: allMeasures, anchor };
    window.history.replaceState({ ...(window.history.state ?? {}), mb: view }, "");
  };
  const saveRef = useRef(saveView);
  saveRef.current = saveView;
  useEffect(() => {
    if (!first.current) saveRef.current();
  }, [compare, excluded, allMeasures]);
  useEffect(() => {
    let t: number | undefined;
    const onScroll = () => { window.clearTimeout(t); t = window.setTimeout(() => saveRef.current(), 200); };
    const onHide = () => saveRef.current();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onHide);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  // D6 / AES-11: the phone shows name, seat, grade and attendance; this one control opens
  // the other measures for every row (a class on the list, read by CSS).
  useEffect(() => {
    document.getElementById(LIST_ID)?.classList.toggle("fd-all", allMeasures);
  }, [allMeasures]);

  // Inject the per-row selection controls ON HYDRATION rather than shipping them static:
  // 637 extra static cells would grow the perf-critical initial DOM (D73/D78). Each control
  // is a role="cell"/columnheader wrapper (a bare <button> child of role="row" fails axe
  // aria-required-children) absolutely positioned into the statically-reserved 30px/24px
  // gutters, so nothing reflows (CLS stays ~0). ONE delegated click listener on the list
  // (not 1,274) reads the member off the clicked row and mutates state with functional
  // updaters, so it never closes over a stale selection. Runs once; the loop is write-only
  // (no interleaved layout reads, which would force 637 synchronous layouts).
  useEffect(() => {
    const list = document.getElementById(LIST_ID);
    if (!list) return;

    const header = list.querySelector<HTMLElement>('[role="row"].hrow');
    if (header && !header.querySelector(".c-cmp")) {
      const h1 = document.createElement("div");
      h1.className = "c-cmp"; h1.setAttribute("role", "columnheader");
      h1.innerHTML = '<span class="sr-only">Compare</span>';
      const h2 = document.createElement("div");
      h2.className = "c-excl"; h2.setAttribute("role", "columnheader");
      h2.innerHTML = '<span class="sr-only">Set aside</span>';
      header.insertBefore(h1, header.firstChild);
      header.appendChild(h2);
    }

    for (const row of Array.from(list.querySelectorAll<HTMLElement>("[data-member]"))) {
      if (row.querySelector(".c-cmp")) continue; // idempotent (StrictMode / re-mount)
      const name = row.dataset.name ?? "";

      const cmpCell = document.createElement("div");
      cmpCell.className = "c-cmp"; cmpCell.setAttribute("role", "cell");
      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button"; cmpBtn.dataset.act = "cmp";
      cmpBtn.setAttribute("aria-pressed", "false");
      cmpBtn.setAttribute("aria-label", `Add ${name} to comparison`);
      cmpBtn.textContent = "+";
      cmpCell.appendChild(cmpBtn);

      const exclCell = document.createElement("div");
      exclCell.className = "c-excl"; exclCell.setAttribute("role", "cell");
      const exclBtn = document.createElement("button");
      exclBtn.type = "button"; exclBtn.dataset.act = "excl";
      exclBtn.setAttribute("aria-label", `Set aside ${name}`);
      exclBtn.textContent = "✕";
      exclCell.appendChild(exclBtn);

      row.insertBefore(cmpCell, row.firstChild);
      row.appendChild(exclCell);
    }

    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
      if (!btn) return;
      const row = btn.closest<HTMLElement>("[data-member]");
      const id = row?.dataset.id;
      if (!id) return;
      const name = row?.dataset.name ?? "";
      if (btn.dataset.act === "cmp") {
        setCompare((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id)
            : prev.length >= MAX_COMPARE ? prev : [...prev, id]);
      } else {
        setExcluded((prev) => new Map(prev).set(id, name));
        setCompare((prev) => prev.filter((x) => x !== id)); // can't compare someone set aside
      }
    };
    list.addEventListener("click", onClick);
    return () => list.removeEventListener("click", onClick);
  }, []);

  // Reflect the compare set onto the injected buttons + the heading "Compare selected (n)"
  // link. Runs after injection; on the empty initial set it's a harmless no-op. At the cap,
  // un-selected buttons disable so the four-member max is visible rather than a silent
  // no-op. The heading link appears only at two or more (a comparison needs a second member).
  useEffect(() => {
    const list = document.getElementById(LIST_ID);
    if (list) {
      const selected = new Set(compare);
      const atCap = compare.length >= MAX_COMPARE;
      for (const btn of Array.from(list.querySelectorAll<HTMLButtonElement>('button[data-act="cmp"]'))) {
        const row = btn.closest<HTMLElement>("[data-member]");
        const id = row?.dataset.id ?? "";
        const name = row?.dataset.name ?? "";
        const on = selected.has(id);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.textContent = on ? "✓" : "+";
        btn.setAttribute("aria-label", on ? `Remove ${name} from comparison` : `Add ${name} to comparison`);
        btn.disabled = !on && atCap;
      }
    }
    const cmp = document.getElementById("mb-compare") as HTMLAnchorElement | null;
    if (cmp) {
      const nSpan = cmp.querySelector("[data-cmp-n]");
      if (nSpan) nSpan.textContent = String(compare.length);
      if (compare.length >= 2) {
        const p = new URLSearchParams();
        for (const id of compare) p.append("m", id);
        cmp.setAttribute("href", `/compare?${p.toString()}`);
        cmp.hidden = false;
      } else {
        cmp.hidden = true;
        cmp.setAttribute("href", "/compare");
      }
    }
  }, [compare]);

  // Wire the static column-header buttons to sorting (they live in the Astro table). The
  // listener re-binds when sort/dir change so it closes over fresh state — that lets the
  // handler use plain setState calls (never a side-effect inside a functional updater,
  // which Preact may drop or replay). Clicking the active column flips direction; a new
  // column opens ascending for name/grade, descending (high→low) for the metric columns.
  useEffect(() => {
    const list = document.getElementById(LIST_ID);
    if (!list) return;
    const btns = Array.from(list.querySelectorAll<HTMLButtonElement>(".hdr-btn"));
    const onClick = (e: Event) => {
      const key = (e.currentTarget as HTMLElement).dataset.sort;
      if (!key) return;
      if (key === sort) {
        setDir(dir === "asc" ? "desc" : "asc");
      } else {
        setSort(key);
        setDir(key === "name" || key === "grade" ? "asc" : "desc");
      }
    };
    for (const b of btns) b.addEventListener("click", onClick);
    // Signal that header sorting is wired, so tests (and anything else) can wait for the
    // island to finish enhancing the grid instead of racing client:idle hydration.
    list.setAttribute("data-mb-ready", "");
    return () => { for (const b of btns) b.removeEventListener("click", onClick); };
  }, [sort, dir]);

  const toggleCol = (key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (colKeys.length - next.size > 1) next.add(key); // never hide the last column
      return next;
    });
  };

  const restore = (id: string) =>
    setExcluded((prev) => { const n = new Map(prev); n.delete(id); return n; });
  const restoreAll = () => setExcluded(new Map());

  // AES-05: a filter is a toggle button, 44 px tall; the selected one is filled.
  const chip = (active: boolean) => `fd-chip${active ? " fd-chip-on" : ""}`;

  const group = (
    label: string,
    name: string,
    value: string,
    set: (v: string) => void,
    opts: { v: string; l: string }[],
  ) => (
    <div class="fd-group" role="group" aria-label={label}>
      <div class="fd-ctl-k" aria-hidden="true">{label}</div>
      <div class="fd-chips">
        {opts.map((o) => (
          <button
            type="button"
            data-chip={name}
            data-value={o.v}
            aria-pressed={value === o.v}
            onClick={() => set(o.v)}
            class={chip(value === o.v)}
          >{o.l}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div class="fd-controls">
      <div class="fd-search">
        <label for="mb-q" class="fd-ctl-k">Search name or state</label>
        <input
          id="mb-q"
          type="search"
          value={q}
          placeholder="e.g. Smith, Ohio or OH"
          autocomplete="off"
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
          class="ui-search"
        />
      </div>
      <div class="fd-filters">
        {group("Chamber", "chamber", chamber, setChamber, [
          { v: "all", l: "All" }, { v: "house", l: "House" }, { v: "senate", l: "Senate" },
        ])}
        {group("Party", "party", party, setParty, [
          { v: "all", l: "All" }, { v: "D", l: "Dem" }, { v: "R", l: "Rep" }, { v: "I", l: "Ind" },
        ])}
        {group("Attendance grade", "grade", grade, setGrade, [
          { v: "all", l: "All" }, { v: "A", l: "A" }, { v: "B", l: "B" },
          { v: "C", l: "C" }, { v: "D", l: "D" }, { v: "F", l: "F" },
        ])}
      </div>

      <div class="fd-group fd-cols" role="group" aria-label="Columns">
        <div class="fd-ctl-k" aria-hidden="true">Columns</div>
        <div class="fd-chips">
          {columns.map((c) => {
            const on = !hidden.has(c.key);
            return (
              <button
                type="button"
                data-chip="col"
                data-value={c.key}
                aria-pressed={on}
                onClick={() => toggleCol(c.key)}
                class={chip(on)}
              >{c.short}</button>
            );
          })}
        </div>
      </div>

      {excluded.size > 0 && (
        <div class="fd-group">
          <div class="fd-ctl-k">Set aside by you</div>
          <div class="fd-chips">
            {[...excluded].map(([id, name]) => (
              <button
                type="button"
                onClick={() => restore(id)}
                aria-label={`Restore ${name}`}
                class="fd-chip fd-chip-aside"
              >{name} <span aria-hidden="true">↺</span></button>
            ))}
            <button type="button" onClick={restoreAll} class="fd-chip fd-chip-link">Put everyone back</button>
          </div>
        </div>
      )}

      <div class="fd-countrow">
        <p aria-live="polite" class="fd-count">
          {count === null || count === total ? `${total} members` : `${count} of ${total} members`}
        </p>
        <button
          type="button"
          class="fd-chip fd-phone-only"
          aria-pressed={allMeasures}
          aria-controls={LIST_ID}
          onClick={() => setAllMeasures((v) => !v)}
        >{allMeasures ? "Show fewer measures" : "Show every measure"}</button>
      </div>
    </div>
  );
}
