// "How your representatives voted" (IMPLEMENTATIONv4.md §7.3 WP-6; prompt §6 D question 4,
// §7 "[How your representative voted]"). Fills every [data-reps-vote="<roll id>"] mount
// on the page (WP-4 puts one in each roll-call story) from the page's inline data block
// and the reader's choice. With no choice, or nobody of theirs in that chamber, the mount
// stays hidden: nothing is shown in place of a vote that is not there.
import { pageData, voteLine, voteMarks } from "./render";
import { REPS_EVENT, savedChoice, type RepsChoice, type RepsEventDetail } from "../../lib/v4/myreps";

export function fillVoteMounts(choice: RepsChoice | null): void {
  const data = pageData();
  if (!data) return;
  for (const el of document.querySelectorAll<HTMLElement>("[data-reps-vote]")) {
    // A V5 story unit takes the short marks (direction S-7); every other mount keeps
    // the full vote line.
    const short = el.hasAttribute("data-reps-vote-short");
    const html = short
      ? voteMarks(data, el.dataset.repsVote ?? "", choice)
      : voteLine(data, el.dataset.repsVote ?? "", choice);
    el.innerHTML = html;
    el.hidden = html === "";
    el.classList.toggle("rp-vl", html !== "" && !short);
  }
}

/** For pages without section F (RepsVoteData.astro): the saved choice, and any change
 *  made in the header panel. */
export function initIsland(): void {
  fillVoteMounts(savedChoice());
  window.addEventListener(REPS_EVENT, (ev) => {
    fillVoteMounts((ev as CustomEvent<RepsEventDetail>).detail.choice);
  });
}
