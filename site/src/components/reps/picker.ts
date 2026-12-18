// Section F's picker (WP-6): state, then district, the "Remember on this device" and
// "Forget" controls, and the vote lines in section D. Reads the page's inline data;
// writes localStorage only on "Remember", deletes it on "Forget".
import { pageData, statePanel, choiceWords } from "./render";
import { fillVoteMounts } from "./island";
import { STATE_NAME } from "../../lib/states";
import {
  REPS_EVENT, forgetChoice, saveChoice, savedChoice, seatLabel,
  type RepsChoice, type RepsEventDetail,
} from "../../lib/v4/myreps";

const SOURCE = "section-f";

export function initPicker(): void {
  const root = document.querySelector<HTMLElement>("[data-reps]");
  const data = pageData();
  if (!root || !data) return;
  const q = <T extends Element>(s: string) => root.querySelector<T>(s);
  const sel = q<HTMLSelectElement>("[data-reps-select]");
  const dWrap = q<HTMLElement>("[data-reps-district-wrap]");
  const dSel = q<HTMLSelectElement>("[data-reps-district]");
  const panels = q<HTMLElement>("[data-reps-panels]");
  const empty = q<HTMLElement>("[data-reps-empty]");
  const save = q<HTMLElement>("[data-reps-save]");
  const remember = q<HTMLButtonElement>("[data-reps-remember]");
  const savedP = q<HTMLElement>("[data-reps-saved]");
  const forget = q<HTMLButtonElement>("[data-reps-forget]");
  const status = q<HTMLElement>("[data-reps-status]");
  if (!sel || !dWrap || !dSel || !panels || !empty || !save || !remember || !savedP || !forget) return;

  let current: RepsChoice | null = null;

  const seatsOf = (code: string) => data.states.find((s) => s.code === code)?.seats ?? [];

  function fillDistricts(code: string): void {
    const seats = seatsOf(code);
    dSel!.length = 1; // keep "Pick a district…"
    if (seats.length <= 1) {
      dWrap!.hidden = true;
      return;
    }
    for (const n of seats) dSel!.add(new Option(seatLabel(n), String(n)));
    dWrap!.hidden = false;
  }

  const same = (a: RepsChoice | null, b: RepsChoice | null) =>
    !!a && !!b && a.state === b.state && a.district === b.district;

  function render(announce: boolean): void {
    panels!.innerHTML = current ? statePanel(data!, current) : "";
    empty!.hidden = !!current;
    save!.hidden = !current;
    const isSaved = same(savedChoice(), current);
    remember!.hidden = isSaved;
    savedP!.hidden = !isSaved;
    if (status && announce) status.textContent = current ? `Showing ${choiceWords(data, current, STATE_NAME)}.` : "";
    fillVoteMounts(current);
    window.dispatchEvent(new CustomEvent<RepsEventDetail & { from: string }>(REPS_EVENT, {
      detail: { choice: current, saved: isSaved, from: SOURCE },
    }));
  }

  function set(c: RepsChoice | null, announce: boolean): void {
    current = c;
    sel!.value = c?.state ?? "";
    fillDistricts(c?.state ?? "");
    if (c && c.district !== null) {
      dSel!.value = String(c.district);
      if (dSel!.value !== String(c.district)) current = { state: c.state, district: null };
    }
    render(announce);
  }

  sel.addEventListener("change", () => set(sel.value ? { state: sel.value, district: null } : null, true));
  dSel.addEventListener("change", () => {
    if (!current) return;
    current = { state: current.state, district: dSel.value === "" ? null : Number(dSel.value) };
    render(true);
  });
  remember.addEventListener("click", () => {
    if (!current) return;
    if (!saveChoice(current) && status) status.textContent = "This browser did not allow saving.";
    render(false);
    forget.focus();
  });
  forget.addEventListener("click", () => {
    forgetChoice();
    set(null, true);
    sel.focus();
  });
  // The header panel's "Forget" clears this section too.
  window.addEventListener(REPS_EVENT, (ev) => {
    const d = (ev as CustomEvent<RepsEventDetail & { from: string }>).detail;
    if (d.from !== SOURCE && d.choice === null) set(null, false);
  });

  const saved = savedChoice();
  set(saved && seatsOf(saved.state).length ? saved : null, false);
}
