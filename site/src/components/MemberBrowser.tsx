/** @jsxImportSource preact */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";

// V4 WP-7 (IMPLEMENTATIONv4.md §7.3, prompt §8) adds the state, current/former and
// Congress filters (URL parameters `state`, `status`, `congress`), the card and table
// views (`view=table`; the card view is the default and has no parameter), sorting by
// the date of the last recorded vote (`sort=last`), "More filters" on a phone, a
// copy-link button for the current view, and "Clear filters". The existing parameters
// keep their names and values: `chamber`, `grade`, `party`, `q`, `sort`.
//
// V2-5 Nocturne (explorer, D73/D74): a CONTROLS-ONLY island. The member rows are static
// HTML rendered by /federal (crawlable, works JS-off, cheap first paint). This island
// hydrates the search box, the filters and the column toggles and enhances the rows in
// place: it filters by toggling each row's inline `display`, sorts by reordering rows,
// and hides a column by toggling `display` on every `[data-col=key]`. It reads only the
// rows' own `data-*` attributes; it never owns or re-serialises the rows (rendering rows
// in the island is what sank mobile perf at D73). Default sort stays `name` and matches
// the static order, so the first (perf-critical) pass does no reorder and adds no shift.
//
// Filtering uses `el.style.display` (inline) not the `hidden` attribute: rows and cells
// carry author `display` values that beat the UA `[hidden]{display:none}` in the cascade.

const GRADE_ORDER: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };
const LIST_ID = "member-list";
const MAX_COMPARE = 4; // /compare is hard-capped at four members.
const VIEW_ATTR = "data-pd-view"; // on <html>; set before first paint by /federal's inline script

type Col = { key: string; short: string };
type Opt = { v: string; l: string; sub?: string };
type View = "cards" | "table";
type SavedView = {
  cmp: string[]; excl: [string, string][]; all: boolean;
  anchor: { id: string; top: number } | null;
};
type SortKey = string; // "name" | "grade" | "last" | a column key

function num(v: string | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export default function MemberBrowser({ total, columns, states, congresses }: {
  total: number; columns: Col[]; states: Opt[]; congresses: Opt[];
}) {
  const [chamber, setChamber] = useState("all");
  const [party, setParty] = useState("all");
  const [grade, setGrade] = useState("all");
  const [st, setSt] = useState("all");
  const [status, setStatus] = useState("all");
  const [congress, setCongress] = useState("all");
  const [view, setView] = useState<View>("cards");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [count, setCount] = useState<number | null>(null);
  // Phone only: the status, Congress and grade filters sit behind "More filters".
  const [moreOpen, setMoreOpen] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  // Reader-side selection. Both are session-ephemeral (NOT in the URL — only filter,
  // sort and view state is linkable). `excluded` maps id → name so the "Set aside" chips
  // can show the name without a DOM lookup. `compare` is an ordered id list, capped at 4.
  const [excluded, setExcluded] = useState<Map<string, string>>(new Map());
  const [compare, setCompare] = useState<string[]>([]);
  // D6 / AES-11 (P10 (c)): the other measures open for the whole list at once.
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

  // Deep links: grade bands, rankings and shared links land here with query parameters
  // so a number clicks straight through to the list that reproduces it.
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
    else if (so === "last" || (so && colKeys.includes(so))) { setSort(so); setDir("desc"); }
    const query = p.get("q");
    if (query) setQ(query);
    const s = p.get("state");
    const okState = s != null && states.some((o) => o.v === s);
    if (okState) setSt(s);
    const sv = p.get("status");
    const okStatus = sv === "current" || sv === "former";
    if (okStatus) setStatus(sv);
    const cg = p.get("congress");
    const okCongress = cg != null && congresses.some((o) => o.v === cg);
    if (okCongress) setCongress(cg);
    if (okStatus || okCongress || (gr && gr in GRADE_ORDER)) setMoreOpen(true);
    if (p.get("view") === "table") setView("table");
    if (ch || pa || gr || so || query || okState || okStatus || okCongress) awaitingState.current = true;
    const saved = (window.history.state ?? {}).mb as SavedView | undefined;
    if (saved) {
      if (saved.cmp?.length) { setCompare(saved.cmp.slice(0, MAX_COMPARE)); awaitingState.current = true; }
      if (saved.excl?.length) { setExcluded(new Map(saved.excl)); awaitingState.current = true; }
      if (saved.all) { setAllMeasures(true); awaitingState.current = true; }
      if (saved.anchor) restoreTo.current = saved.anchor;
    }
  }, [colKeys, states, congresses]);

  // The view is one attribute on <html>; the stylesheet lays the same rows out as cards
  // or as a table. /federal's inline script already set it before first paint.
  // The first pass is skipped: `view` starts as "cards" before the URL is read, and
  // removing the attribute then would flash a `?view=table` page as cards for a frame.
  const viewInit = useRef(true);
  useEffect(() => {
    if (viewInit.current) { viewInit.current = false; return; }
    if (view === "table") document.documentElement.setAttribute(VIEW_ATTR, "table");
    else document.documentElement.removeAttribute(VIEW_ATTR);
  }, [view]);

  // The one effect that touches the rows: filter → sort → column visibility → header.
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
        (st === "all" || tr.dataset.state === st) &&
        (status === "all" || tr.dataset.status === status) &&
        (congress === "all" || (tr.dataset.congress ?? "").split(" ").includes(congress)) &&
        (!needle || (tr.dataset.search ?? "").includes(needle));
      tr.style.display = ok ? "" : "none";
      if (ok) shown++;
    }
    setCount(shown);

    // Sort. Skip entirely on the first pass while at the default name sort (static order
    // already matches): that keeps the perf-critical initial render reorder-free.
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

    // Column visibility: every header, cell, and definition entry by data-col.
    for (const key of colKeys) {
      const on = !hidden.has(key);
      for (const el of list.querySelectorAll<HTMLElement>(`[data-col="${key}"]`)) {
        el.style.display = on ? "" : "none";
      }
      const def = document.querySelector<HTMLElement>(`#defs-h ~ div [data-col="${key}"]`);
      if (def) def.style.display = on ? "" : "none";
    }

    // Header active/direction markers (CSS draws the arrow from these) and aria-sort on
    // the enclosing columnheader so assistive tech announces the sorted column.
    for (const btn of list.querySelectorAll<HTMLElement>(".hdr-btn")) {
      const active = btn.dataset.sort === sort;
      if (active) { btn.dataset.active = ""; btn.dataset.dir = dir; }
      else { delete btn.dataset.active; delete btn.dataset.dir; }
      const header = btn.closest<HTMLElement>('[role="columnheader"]');
      if (header) header.setAttribute("aria-sort", active ? (dir === "asc" ? "ascending" : "descending") : "none");
    }

    // Reflect filter, sort and view in the URL so a view is linkable. Skip on the very
    // first pass so an incoming deep link is not clobbered before it has been applied.
    if (!isFirst) {
      const p = new URLSearchParams();
      if (chamber !== "all") p.set("chamber", chamber);
      if (party !== "all") p.set("party", party);
      if (grade !== "all") p.set("grade", grade);
      if (st !== "all") p.set("state", st);
      if (status !== "all") p.set("status", status);
      if (congress !== "all") p.set("congress", congress);
      if (q.trim()) p.set("q", q.trim());
      if (sort !== "name") p.set("sort", sort);
      if (view === "table") p.set("view", "table");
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
  }, [chamber, party, grade, st, status, congress, q, sort, dir, view, hidden, excluded, colKeys]);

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
    const saved: SavedView = { cmp: compare, excl: [...excluded], all: allMeasures, anchor };
    window.history.replaceState({ ...(window.history.state ?? {}), mb: saved }, "");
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

  // D6 / AES-11: one control opens the other measures for every row (a class on the
  // list, read by CSS). Cards: every width. Table: the phone.
  useEffect(() => {
    document.getElementById(LIST_ID)?.classList.toggle("pd-all", allMeasures);
  }, [allMeasures]);

  // Inject the per-row selection controls ON HYDRATION rather than shipping them static:
  // 637 extra static cells would grow the perf-critical initial DOM (D73/D78). Each control
  // is a role="cell"/columnheader wrapper (a bare <button> child of role="row" fails axe
  // aria-required-children) positioned into space the stylesheet reserves statically, so
  // nothing reflows (CLS stays ~0). ONE delegated click listener on the list reads the
  // member off the clicked row and mutates state with functional updaters. Runs once; the
  // loop is write-only (no interleaved layout reads).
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

  // Reflect the compare set onto the injected buttons and the "Compare selected (n)"
  // link. At the cap, un-selected buttons disable so the four-member max is visible. The
  // link appears only at two or more (a comparison needs a second member).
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

  // Wire the static column-header buttons to sorting. The listener re-binds when sort/dir
  // change so it closes over fresh state. Clicking the active column flips direction; a
  // new column opens ascending for name/grade, descending (high→low, newest first) for
  // the measures and the last-vote date.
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
    // Signal that header sorting is wired, so tests can wait for the island to finish
    // enhancing the grid instead of racing client:idle hydration.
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

  const anyFilter = chamber !== "all" || party !== "all" || grade !== "all" || st !== "all" ||
    status !== "all" || congress !== "all" || q.trim() !== "";
  const nMore = [status, congress, grade].filter((v) => v !== "all").length;
  const clearAll = () => {
    setChamber("all"); setParty("all"); setGrade("all"); setSt("all");
    setStatus("all"); setCongress("all"); setQ("");
  };

  // Share: the address already holds the view (filters, sort and view are in the URL);
  // this copies it. Picks and set-asides are not in the URL, so they are not shared.
  const copyLink = async () => {
    const url = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); ok = true; }
    } catch { ok = false; }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = url; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
    }
    setCopied(ok ? "ok" : "fail");
    window.setTimeout(() => setCopied(""), 4000);
  };

  // AES-05: a filter is a toggle button, 44 px tall; the selected one is marked.
  const group = (
    label: string,
    name: string,
    value: string,
    set: (v: string) => void,
    opts: Opt[],
  ) => (
    <div class="pd-group" role="group" aria-label={label}>
      <div class="pd-ctl-k" aria-hidden="true">{label}</div>
      <div class="pd-chips">
        {opts.map((o) => (
          <button
            type="button"
            data-chip={name}
            data-value={o.v}
            aria-pressed={value === o.v}
            onClick={() => set(o.v)}
            class="pd-chip"
          >{o.l}{o.sub && <span class="pd-chip-sub">{o.sub}</span>}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div class="pd-controls">
      <div class="pd-find">
        <div class="pd-search">
          <label for="mb-q" class="pd-ctl-k">Search by name, state or district</label>
          <input
            id="mb-q"
            type="search"
            value={q}
            placeholder="e.g. Smith, Ohio, OH or GA-3"
            autocomplete="off"
            onInput={(e) => setQ((e.target as HTMLInputElement).value)}
            class="ui-search"
          />
        </div>
        <div class="pd-state">
          <label for="mb-state" class="pd-ctl-k">State</label>
          <div class="ui-select-wrap">
            <select
              id="mb-state"
              class="ui-select"
              value={st}
              onChange={(e) => setSt((e.target as HTMLSelectElement).value)}
            >
              <option value="all">All states</option>
              {states.map((o) => <option value={o.v}>{o.l}</option>)}
            </select>
          </div>
        </div>
        <div class="pd-view" role="group" aria-label="View">
          <div class="pd-ctl-k" aria-hidden="true">View</div>
          <div class="pd-seg">
            <button type="button" data-view="cards" aria-pressed={view === "cards"} onClick={() => setView("cards")} class="pd-seg-btn">Cards</button>
            <button type="button" data-view="table" aria-pressed={view === "table"} onClick={() => setView("table")} class="pd-seg-btn">Table</button>
          </div>
        </div>
      </div>

      <div class={`pd-filters${moreOpen ? " pd-more-open" : ""}`}>
        {group("Chamber", "chamber", chamber, setChamber, [
          { v: "all", l: "All" }, { v: "house", l: "House" }, { v: "senate", l: "Senate" },
        ])}
        {group("Party", "party", party, setParty, [
          { v: "all", l: "All" }, { v: "D", l: "Dem" }, { v: "R", l: "Rep" }, { v: "I", l: "Ind" },
        ])}
        <button
          type="button"
          class="pd-more-btn"
          aria-expanded={moreOpen}
          aria-controls="pd-more"
          onClick={() => setMoreOpen((v) => !v)}
        >{moreOpen ? "Fewer filters" : nMore ? `More filters (${nMore} on)` : "More filters"}</button>
        <div id="pd-more" class="pd-more">
          {group("In office", "status", status, setStatus, [
            { v: "all", l: "All" }, { v: "current", l: "Current" }, { v: "former", l: "Former" },
          ])}
          {group("Congress", "congress", congress, setCongress, [{ v: "all", l: "Both" }, ...congresses])}
          {group("Attendance grade", "grade", grade, setGrade, [
            { v: "all", l: "All" }, { v: "A", l: "A" }, { v: "B", l: "B" },
            { v: "C", l: "C" }, { v: "D", l: "D" }, { v: "F", l: "F" },
          ])}
        </div>
      </div>

      <div class="pd-group pd-cols" role="group" aria-label="Columns">
        <div class="pd-ctl-k" aria-hidden="true">Columns</div>
        <div class="pd-chips">
          {columns.map((c) => {
            const on = !hidden.has(c.key);
            return (
              <button
                type="button"
                data-chip="col"
                data-value={c.key}
                aria-pressed={on}
                onClick={() => toggleCol(c.key)}
                class="pd-chip"
              >{c.short}</button>
            );
          })}
        </div>
      </div>

      {excluded.size > 0 && (
        <div class="pd-group">
          <div class="pd-ctl-k">Set aside by you</div>
          <div class="pd-chips">
            {[...excluded].map(([id, name]) => (
              <button
                type="button"
                onClick={() => restore(id)}
                aria-label={`Restore ${name}`}
                class="pd-chip pd-chip-aside"
              >{name} <span aria-hidden="true">↺</span></button>
            ))}
            <button type="button" onClick={restoreAll} class="pd-chip pd-chip-link">Put everyone back</button>
          </div>
        </div>
      )}

      <div class="pd-countrow">
        <p aria-live="polite" class="pd-count tabular-nums">
          {count === null || count === total ? `${total} members` : `${count} of ${total} members`}
        </p>
        <div class="pd-acts">
          {anyFilter && (
            <button type="button" class="pd-act" onClick={clearAll}>Clear filters</button>
          )}
          <button type="button" class="pd-act" onClick={copyLink}>Copy link to this view</button>
          <button
            type="button"
            class="pd-act pd-measures-btn"
            aria-pressed={allMeasures}
            aria-controls={LIST_ID}
            onClick={() => setAllMeasures((v) => !v)}
          >{allMeasures ? "Show fewer measures" : "Show every measure"}</button>
          <span class="pd-copied" role="status">
            {copied === "ok" ? "Link copied." : copied === "fail" ? "Copy did not work here; the address bar holds this view's link." : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
