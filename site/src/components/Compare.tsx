/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from "preact/hooks";
import { gradeRange, type GradeBar } from "../lib/display";

// V2-5 Nocturne — the /compare island (README screen 4). Reads the embedded data blob
// (#cmp-data) + the ?m= query string and renders 2–4 members side by side. This is the
// one client-rendered view (D77 carve-out): the member set is in the URL, invisible to a
// static build. It prints only strings the blob carried (grade labels are verbatim from
// data/grades — no evaluative literal lives here), and colours are derived from the grade
// letter, so nothing evaluative is invented client-side. Cap 2–4; a single ?m= (the
// profile's "Compare with someone" link) lands on one member + a prompt to add.
//
// V4 WP-7: each summary carries the member's official portrait (or initials where the
// collection has none), the seat as the directory prints it (At-Large, never "-0"),
// and a "Copy link to this comparison" control; the URL already holds the selection.

const MAX = 4;
const GRADE_COLOR: Record<string, string> = {
  A: "--color-grade-a", B: "--color-grade-b", C: "--color-grade-c", D: "--color-grade-d", F: "--color-grade-f",
};
const COL_COLOR: Record<string, string> = {
  cross: "--color-accent-300", yea: "--color-pos-yea", spon: "--color-accent",
  cospon: "--color-accent", law: "--color-accent",
};
const PARTY_COLOR: Record<string, string> = {
  D: "--color-party-d", R: "--color-party-r", I: "--color-party-i",
};
const PARTY_LABEL: Record<string, string> = { D: "Democrat", R: "Republican", I: "Independent" };
// The three vote-derived measures are NOT comparable for a non-voting delegate (D66 —
// barred from final passage), so a delegate shows "—" on these and only their bill metrics.
const VOTE_METRICS = new Set(["att", "cross", "yea"]);

function barVar(key: string, gradeLetter: string | null): string {
  if (key === "att") return `var(${gradeLetter ? GRADE_COLOR[gradeLetter] : "--color-accent-700"})`;
  return `var(${COL_COLOR[key] ?? "--color-accent"})`;
}

interface Cell { display: string; fraction: string | null; fill: number }
interface Grade { letter: string | null; label: string }
interface Member {
  name: string; party: string; state: string; district: number | null; chamber: string;
  seat: string; photo: boolean;
  isDelegate: boolean;
  attRank: { rank: number; percentile: number; covered: number } | null;
  grade: Grade | null;
  cells: Record<string, Cell>;
}
interface Column { key: string; short: string; domain: string; def: string }
// `bars` (P10 (c), D3): the ratified attendance bars from data/grades, so the island can
// print each letter's range from the data, never from a literal.
interface Blob {
  columns: Column[]; cThreshold: number | null; bars?: GradeBar[]; members: Record<string, Member>;
  /** V4 WP-7: the portrait collection's credit, from data/media/portraits.json. */
  portraits?: { source: string; url: string } | null;
}

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
};
const chamberWord = (c: string) => (c === "senate" ? "Senate" : "House");
const SUFFIX = /^(Jr\.?|Sr\.?|II|III|IV|V)$/;
const initialsOf = (name: string) => {
  const w = name.split(/[\s,]+/).filter((x) => /^[A-Z]/.test(x) && !SUFFIX.test(x));
  return w.length ? w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "") : "";
};

export default function Compare() {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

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

  // Load the blob + initial selection on the client (the component is SSR'd with no
  // document, so this can't run during render).
  useEffect(() => {
    const el = document.getElementById("cmp-data");
    if (!el?.textContent) return;
    let data: Blob;
    try { data = JSON.parse(el.textContent); } catch { return; }
    setBlob(data);
    const wanted = new URLSearchParams(window.location.search).getAll("m")
      .filter((id) => data.members[id]);
    setIds([...new Set(wanted)].slice(0, MAX));
  }, []);

  // Keep the URL in step so a comparison is shareable.
  useEffect(() => {
    if (!blob) return;
    const p = new URLSearchParams();
    for (const id of ids) p.append("m", id);
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [ids, blob]);

  // Wire the server-rendered picker (#cmp-add). Functional update avoids a stale closure.
  useEffect(() => {
    const sel = document.getElementById("cmp-add") as HTMLSelectElement | null;
    if (!sel) return;
    const onChange = () => {
      const id = sel.value;
      sel.value = "";
      if (!id) return;
      setIds((prev) => (prev.includes(id) || prev.length >= MAX ? prev : [...prev, id]));
    };
    sel.addEventListener("change", onChange);
    return () => sel.removeEventListener("change", onChange);
  }, []);

  const remove = (id: string) => setIds((prev) => prev.filter((x) => x !== id));

  const members = useMemo(
    () => (blob ? ids.map((id) => ({ id, m: blob.members[id] })).filter((x) => x.m) : []),
    [blob, ids],
  );
  const mixedChamber = useMemo(
    () => new Set(members.map((x) => x.m.chamber)).size > 1,
    [members],
  );

  if (!blob) return <p class="cmp-note">Loading…</p>;

  if (members.length === 0) {
    return (
      <p class="cmp-empty">
        Add a member above to start. You can compare up to four at once — attendance,
        cross-aisle support, vote mix, and legislative output, each on its own stated scale.
      </p>
    );
  }

  const cThreshPos = blob.cThreshold != null ? ((blob.cThreshold - 50) / 50) * 100 : null;
  const bars = blob.bars ?? [];

  // P10 (c), AES-30: on a phone, one compact summary per member (stacked, never narrow
  // side-by-side columns), and every measure as a labelled block that repeats each
  // member's name beside their value. Wider screens set the same blocks side by side.
  return (
    <div class="cmp">
      {/* Selection chips, and the link to this comparison */}
      <div class="cmp-bar">
      <div class="cmp-chips">
        {members.map(({ id, m }) => (
          <span class="cmp-chip">
            <span aria-hidden="true" class="cmp-dot" style={`background:var(${PARTY_COLOR[m.party]})`}></span>
            {m.name}
            <button type="button" aria-label={`Remove ${m.name}`} onClick={() => remove(id)} class="cmp-x">✕</button>
          </span>
        ))}
        {members.length < MAX && (
          <span class="cmp-more">· add up to {MAX - members.length} more</span>
        )}
      </div>
      <div class="cmp-share">
        <button type="button" class="pd-act" onClick={copyLink}>Copy link to this comparison</button>
        <span class="pd-copied" role="status">
          {copied === "ok" ? "Link copied." : copied === "fail" ? "Copy did not work here; the address bar holds this comparison's link." : ""}
        </span>
      </div>
      </div>

      {/* One summary per member */}
      <div class="cmp-cards">
        {members.map(({ id, m }) => {
          const att = m.cells.att;
          const range = m.grade?.letter ? gradeRange(m.grade.letter, bars) : null;
          return (
            <div class="cmp-card">
              <div class="cmp-who">
                {m.photo
                  ? <img src={`/photos/${id}.jpg`} alt="" width={225} height={275} loading="lazy" decoding="async" class="cmp-photo" />
                  : <span class="cmp-photo cmp-initials" aria-hidden="true">{initialsOf(m.name)}</span>}
                <div>
                  <div class="cmp-name">{m.name}</div>
                  <div class="cmp-seat">
                    <span aria-hidden="true" class="cmp-dot" style={`background:var(${PARTY_COLOR[m.party]})`}></span>
                    {PARTY_LABEL[m.party]} · {chamberWord(m.chamber)}, {m.seat}
                  </div>
                </div>
              </div>
              {m.grade?.letter ? (
                <div class="cmp-grade">
                  <div class="cmp-grade-row">
                    <span class="cmp-letter" style={`background:var(${GRADE_COLOR[m.grade.letter]})`}>{m.grade.letter}</span>
                    <span class="cmp-rate tabular-nums">{att.display}</span>
                  </div>
                  <div class="cmp-label">{m.grade.label}</div>
                  {range && (
                    <div class="cmp-fact">
                      Grade {m.grade.letter} covers {range}.{" "}
                      <a href="/methods#grade-attendance" class="ui-link">How attendance is graded</a>
                    </div>
                  )}
                  {m.attRank && (
                    <div class="cmp-fact">
                      {ordinal(m.attRank.rank)} of {m.attRank.covered} in the {chamberWord(m.chamber)} — higher attendance than {m.attRank.percentile}% of them.
                    </div>
                  )}
                </div>
              ) : (
                <div class="cmp-grade cmp-fact">
                  {m.isDelegate
                    ? "Non-voting delegate — cannot vote on final passage, so attendance is not graded or ranked."
                    : (m.grade?.label || "Not graded on attendance.")}
                </div>
              )}
              <a href={`/m/${id}/1`} class="ui-link cmp-open">Open full record →</a>
            </div>
          );
        })}
      </div>

      {members.some(({ m }) => m.photo) && (
        <p class="cmp-credit">
          Portraits: official photographs, {blob.portraits?.source ?? "U.S. Government Publishing Office"}. Public domain.
          {blob.portraits && <> Source: <a href={blob.portraits.url} class="ui-link">{blob.portraits.url.replace(/^https:\/\/github\.com\//, "")}</a>.</>}
        </p>
      )}

      {/* Attendance, on one axis */}
      <section class="cmp-sec" aria-labelledby="cmp-att-h">
        <h2 id="cmp-att-h" class="cmp-h2">Attendance, on one axis</h2>
        <div class="cmp-axis">
          {members.map(({ m }) => {
            const att = m.cells.att;
            const has = att.display !== "—" && !m.isDelegate;
            return (
              <div class="cmp-axis-row">
                <span class="cmp-axis-name">{m.name}</span>
                <span class="cmp-track">
                  {cThreshPos != null && (
                    <span class="cmp-tick" style={`left:${cThreshPos}%`}></span>
                  )}
                  {has && (
                    <span class="cmp-mark" style={`left:${att.fill}%;background:${m.grade?.letter ? `var(${GRADE_COLOR[m.grade.letter]})` : "var(--color-ink-2)"}`}></span>
                  )}
                </span>
                <span class="cmp-axis-v tabular-nums">{m.isDelegate ? "—" : att.display}</span>
              </div>
            );
          })}
        </div>
        <p class="cmp-note">
          Axis: 50–100%{blob.cThreshold != null ? `; the tick marks the C grade (≥${blob.cThreshold}%)` : ""}. Attendance is the share of each
          member's own eligible roll calls.{mixedChamber ? " House and Senate members are shown together here for reference, but each figure is measured against that member's own chamber; the site does not rank attendance across chambers." : ""}
        </p>
      </section>

      {/* Every measure, side by side */}
      <section class="cmp-sec" aria-labelledby="cmp-all-h">
        <h2 id="cmp-all-h" class="cmp-h2">Every measure, side by side</h2>
        <div class="cmp-measures">
          {blob.columns.map((c) => (
            <div class="cmp-measure">
              <div class="cmp-measure-k">
                <span title={c.def}>{c.short}</span>
                <span class="cmp-scale">scale {c.domain}</span>
              </div>
              {members.map(({ m }) => {
                const cell = m.cells[c.key];
                const suppressed = m.isDelegate && VOTE_METRICS.has(c.key);
                return (
                  <div class="cmp-mrow">
                    <span class="cmp-mname">{m.name}</span>
                    <span class="cmp-mval tabular-nums" title={suppressed ? "Non-voting delegate — not comparable on vote measures (D66)" : undefined}>
                      {suppressed ? "—" : cell.display}
                      {!suppressed && cell.fraction && <span class="cmp-frac">{cell.fraction}</span>}
                    </span>
                    <span class="cmp-mbar">
                      {!suppressed && (
                        <span style={`width:${cell.fill}%;background:${barVar(c.key, m.grade?.letter ?? null)}`}></span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p class="cmp-note">
          Each row is scaled within its own stated range, so a count column can't look like a
          percentage. Counts and rates run to the dataset's own maximum where a fixed 0–100
          scale would render every bar invisible.
        </p>
      </section>
    </div>
  );
}
