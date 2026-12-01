// Writes the three static mocks (directions/<n>-<name>/index.html) from ONE content
// skeleton, so every direction shows exactly the same content. Run: node build.mjs
// Design input only. Not part of the site build.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DIRECTIONS, GRADE_LABELS } from "./tokens.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

// ---------------------------------------------------------------- content ----
// Every record below is copied from the build (civicledger.net, 2026-12-01) or from
// the committed data the build reads; see directions.md "Where the content comes from".
const NAV = ["Members", "Congress", "Rankings", "Methodology"];

const note = (t) => `<p class="mock-note">${t}</p>`;

const gradeTile = (g, size = "") =>
  `<span class="grade grade-${g} ${size}" aria-hidden="true">${g}</span>`;
const partyMark = (p) => `<span class="party party-${p}" aria-hidden="true"></span>`;

const header = `
<header class="site-header">
  <div class="wrap hdr">
    <a class="wordmark" href="#">Civic Ledger</a>
    <nav class="nav-desktop" aria-label="Primary">
      <ul>${NAV.map((n) => `<li><a href="#">${n}</a></li>`).join("")}</ul>
    </nav>
    <button class="menu-btn" type="button" aria-expanded="false"><span class="burger" aria-hidden="true"></span>Menu</button>
  </div>
</header>`;

const navSpecimen = `
<section class="wrap block" aria-label="Header specimens">
  ${note("Specimen: the header. Phone shows the wordmark and a labelled Menu button; desktop shows all four items. Below: the active state (on a member page, Members is lit) and the phone menu open.")}
  <div class="spec-row">
    <div class="spec spec-desktop-nav">
      <div class="hdr hdr-static">
        <span class="wordmark">Civic Ledger</span>
        <ul class="nav-static">${NAV.map((n) => `<li><span class="${n === "Members" ? "is-active" : ""}">${n}</span></li>`).join("")}</ul>
      </div>
    </div>
    <div class="spec spec-phone">
      <div class="hdr hdr-static">
        <span class="wordmark">Civic Ledger</span>
        <span class="menu-btn menu-btn-static is-open"><span class="burger" aria-hidden="true"></span>Menu</span>
      </div>
      <ul class="menu-open">${NAV.map((n) => `<li><span class="${n === "Members" ? "is-active" : ""}">${n}</span></li>`).join("")}</ul>
    </div>
  </div>
</section>`;

const demo = `
<figure class="demo" aria-label="Illustration of how the site works">
  <figcaption class="demo-cap"><span class="pill">Illustration</span> How the site works. No real member, statement, vote or grade is shown.</figcaption>
  <ol class="demo-steps">
    <li class="step">
      <span class="step-n">1</span>
      <div class="step-body"><p class="step-label">What they said in public</p>
        <div class="quote"><span class="sk w90"></span><span class="sk w75"></span><span class="sk w40"></span></div></div>
    </li>
    <li class="step">
      <span class="step-n">2</span>
      <div class="step-body"><p class="step-label">The bill it named</p>
        <div class="billbox"><span class="sk w30 strong"></span><span class="sk w80"></span></div></div>
    </li>
    <li class="step">
      <span class="step-n">3</span>
      <div class="step-body"><p class="step-label">How they voted on it</p>
        <div class="votebox"><span class="pos pos-empty" aria-hidden="true"></span><span class="sk w50"></span></div></div>
    </li>
    <li class="step">
      <span class="step-n">4</span>
      <div class="step-body"><p class="step-label">Where it counts: Consistency, one of five categories</p>
        <ul class="card5">
          ${["Consistency", "Attendance", "Effectiveness", "Bipartisanship", "Responsiveness"].map((c, i) =>
            `<li class="${i === 0 ? "lead" : ""}"><span class="slot" aria-hidden="true"></span>${c}</li>`).join("")}
        </ul></div>
    </li>
  </ol>
</figure>`;

const hero = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <h1>Know what the people you vote for actually do.</h1>
      <p class="lead">Nobody should have to become an expert, or spend their life tracking
        politicians, to know what the people they vote for actually do.</p>
      <p class="lead2">So this site does the tracking. It is built from the official record — the
        votes, the bills, the attendance — and it is the same record for every member
        of every party.</p>
      <div class="finder">
        <label class="meta" for="state-pick">Start with your state</label>
        <div class="select-wrap"><select id="state-pick"><option>Pick a state…</option></select></div>
        <p class="small">539 members currently in office. Or <a href="#">search every member by name →</a></p>
      </div>
    </div>
    <div class="hero-demo">${demo}</div>
  </div>
</section>`;

const inCongress = `
<section class="wrap block">
  <div class="sec-head"><h2>In Congress</h2></div>
  <ol class="activity">
    <li class="act">
      <div class="act-top">
        <span class="outcome outcome-passed">Passed — recorded vote 220–213</span>
        <span class="small"><a href="#">H.Res. 5 (118th)</a> · <span class="num">Jan 9, 2023</span></span>
      </div>
      <p class="act-title">Adopting the Rules of the House of Representatives for the One Hundred Eighteenth Congress, and for other purposes.</p>
      <p class="act-text">Passed/agreed to in House: On agreeing to the resolution Agreed to by the Yeas and Nays: 220 - 213 (Roll no. 23). (text: CR H51-57)</p>
      <p class="small">50.8% of the yea/nay votes cast were on the winning side — <a href="#">see the roll call</a>.</p>
    </li>
  </ol>
  ${note("One In Congress row. Bill and roll call from the e2e fixture (roll h-118-1-0021 is on H.Res. 5); the row is what the site's own row rule renders for that bill, whose deciding vote is roll 23. Jan 2023 is outside today's 14-day window.")}
</section>`;

const memberHeader = `
<section class="wrap block">
  <p class="crumb small"><a href="#">Members</a> / Robert B. Aderholt</p>
  <div class="mh">
    <div class="mh-id">
      <div class="portrait" role="img" aria-label="Portrait (not copied into the mock)"></div>
      <div>
        <h2 class="mh-name">Robert B. Aderholt</h2>
        <p class="mh-seat">${partyMark("R")}Republican · U.S. House, Alabama, District 4</p>
        <p class="small">In office since 1997.</p>
        <div class="actions">
          <a class="btn btn-primary" href="#">Compare with someone</a>
          <a class="btn btn-secondary" href="#">Official record ↗</a>
        </div>
      </div>
    </div>
    <div class="mh-grade">
      <p class="meta">Attendance grade</p>
      <div class="mh-grade-row">${gradeTile("B", "grade-xl")}<span class="mh-pct num">97.48%</span></div>
      <p class="mh-label" data-grade-label>B — Good attendance</p>
      <p class="small">1,858 of 1,906 eligible recorded votes.</p>
      <p class="small">273rd of 512 House members by attendance — higher than 46.5% of them.</p>
    </div>
  </div>
  ${note("Member header, verbatim from civicledger.net/m/A000055/1 (the e2e fixture's House member). The paragraph about categories not yet graded is left out: it moves behind the flag (owner, 2026-12-01).")}
</section>`;

const COLS = [
  ["Attendance", "med 97%", "97%", "1858/1906"],
  ["Cross-aisle", "med 51%", "83%", "104/125"],
  ["Yea share", "med 57%", "74%", "1373/1858"],
  ["Sponsored", "med 48", "22", ""],
  ["Cosponsored", "med 547", "328", ""],
  ["Became law", "med 0%", "9%", "2/22"],
];

const directory = `
<section class="wrap block">
  <div class="sec-head"><h2>Directory row</h2></div>
  <div class="dir-phone-frame">
    <p class="spec-label">Phone</p>
    <div class="dirrow-phone">
      <button class="cmp" type="button" aria-label="Add Robert B. Aderholt to comparison">+</button>
      <div class="dp-main">
        <a class="dp-name" href="#">Robert B. Aderholt</a>
        <span class="small">${partyMark("R")}R · AL-4</span>
      </div>
      <div class="dp-grade">${gradeTile("B")}<span class="dp-att"><span class="num">97%</span><i class="num">1858/1906</i></span></div>
      <p class="dp-more small"><span>Cross-aisle <b class="num">83%</b></span><span>Yea share <b class="num">74%</b></span><span>Sponsored <b class="num">22</b></span><span>Cosponsored <b class="num">328</b></span><span>Became law <b class="num">9%</b></span></p>
    </div>
  </div>
  <div class="dir-desktop-frame">
    <p class="spec-label">Desktop</p>
    <div class="dtable" role="table" aria-label="Federal members">
      <div class="dt-row dt-head" role="row">
        <span role="columnheader" class="c-cmp"></span>
        <span role="columnheader" class="c-name">Member</span>
        <span role="columnheader" class="c-seat">Seat</span>
        <span role="columnheader" class="c-grade">Grade</span>
        ${COLS.map(([h, m]) => `<span role="columnheader" class="c-m">${h}<i class="num">${m}</i></span>`).join("")}
        <span role="columnheader" class="c-x"></span>
      </div>
      <div class="dt-row" role="row">
        <span role="cell" class="c-cmp"><button class="cmp" type="button" aria-label="Add Robert B. Aderholt to comparison">+</button></span>
        <span role="cell" class="c-name"><a href="#">Robert B. Aderholt</a></span>
        <span role="cell" class="c-seat small">${partyMark("R")}R · AL-4</span>
        <span role="cell" class="c-grade">${gradeTile("B")}</span>
        ${COLS.map(([, , v, d]) => `<span role="cell" class="c-m num">${v}${d ? `<i>${d}</i>` : ""}</span>`).join("")}
        <span role="cell" class="c-x"><button class="cmp" type="button" aria-label="Set aside Robert B. Aderholt">×</button></span>
      </div>
    </div>
  </div>
  ${note("Aderholt's row, verbatim values from civicledger.net/federal. Phone: grade and attendance stay on screen with no sideways scroll; the other five measures sit beneath. The desktop table appears at 1440 px.")}
</section>`;

const marks = `
<section class="wrap block">
  <div class="sec-head"><h2>Marks and labels</h2></div>
  <div class="marks">
    <div>
      <p class="meta">Grades</p>
      <ul class="list-marks">${GRADE_LABELS.map(([g, l]) => `<li>${gradeTile(g)}<span>${l}</span></li>`).join("")}</ul>
    </div>
    <div>
      <p class="meta">Parties</p>
      <ul class="list-marks">
        <li><span class="pchip pchip-D">${partyMark("D")}D</span><span>Democrat · Democrats</span></li>
        <li><span class="pchip pchip-R">${partyMark("R")}R</span><span>Republican · Republicans</span></li>
        <li><span class="pchip pchip-I">${partyMark("I")}I</span><span>Independent · Independents</span></li>
      </ul>
    </div>
    <div>
      <p class="meta">Outcomes</p>
      <ul class="list-marks list-outcomes">
        <li><span class="outcome outcome-law">Became law</span></li>
        <li><span class="outcome outcome-passed">Passed — recorded vote 220–213</span></li>
        <li><span class="outcome outcome-passed">Passed — no roll call in the record</span></li>
        <li><span class="outcome outcome-failed">Failed on the floor</span></li>
        <li><span class="outcome outcome-cal">Placed on a calendar</span></li>
      </ul>
    </div>
    <div>
      <p class="meta">Vote positions</p>
      <ul class="list-marks">
        <li><span class="pos pos-yea" aria-hidden="true"></span><span>Yea</span></li>
        <li><span class="pos pos-nay" aria-hidden="true"></span><span>Nay</span></li>
        <li><span class="pos pos-present" aria-hidden="true"></span><span>Present</span></li>
        <li><span class="pos pos-nv" aria-hidden="true"></span><span>Not voting</span></li>
      </ul>
    </div>
  </div>
  ${note("Labels as the site words them today. Outcomes and vote positions carry no color: fill, outline and the label tell them apart, so color keeps one job.")}
</section>`;

const controls = `
<section class="wrap block">
  <div class="sec-head"><h2>Controls and prose</h2></div>
  <div class="controls">
    <div class="ctl"><p class="meta">Primary</p><a class="btn btn-primary" href="#">Compare with someone</a></div>
    <div class="ctl"><p class="meta">Secondary</p><a class="btn btn-secondary" href="#">Official record ↗</a></div>
    <div class="ctl"><p class="meta">Selected</p>
      <div class="seg" role="group" aria-label="Chamber"><button type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">House</button><button type="button" aria-pressed="false">Senate</button></div></div>
    <div class="ctl"><p class="meta">Link</p><p><a href="#">how attendance is graded</a></p></div>
    <div class="ctl"><p class="meta">Keyboard focus</p><a class="btn btn-secondary is-focus" href="#">Official record ↗</a></div>
  </div>
  <p class="prose">Every member of the U.S. House and Senate serving in the 118th–119th Congresses. Filter by chamber, party or attendance grade, search by name or state, and sort by any column. Attendance is graded A–F against fixed thresholds <a href="#">published on the methodology page</a>; the same standard applies to everyone. Non-voting delegates appear but are not graded on attendance — they cannot vote on final passage, so their record is not comparable.</p>
  ${note("Prose verbatim from civicledger.net/federal, set at about 68 characters a line.")}
</section>`;

const body = `${header}
<main id="main">
${hero}
${navSpecimen}
${inCongress}
${memberHeader}
${directory}
${marks}
${controls}
</main>`;

// ------------------------------------------------------------------ styles ---
const BASE = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--canvas);color:var(--text);font:400 16px/1.55 var(--f-body);font-feature-settings:"tnum" 0}
a{color:var(--link);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.num,.c-m{font-variant-numeric:tabular-nums}
.wrap{max-width:1180px;margin:0 auto;padding:0 var(--s4)}
.small{font-size:14px;color:var(--text2);margin:0}
.meta{font:var(--meta-font);letter-spacing:.06em;text-transform:uppercase;color:var(--text2);margin:0 0 var(--s2)}
.mock-note{font:12px/1.45 ui-monospace,Consolas,monospace;color:var(--text2);border-top:1px dashed var(--rule);padding-top:var(--s2);margin:var(--s4) 0 0;max-width:80ch}
.spec-label{font:12px ui-monospace,Consolas,monospace;color:var(--text2);margin:0 0 var(--s2)}
h1,h2,h3{font-family:var(--f-head);font-weight:var(--w-head);letter-spacing:var(--track-head);margin:0}
h1{font-size:var(--t-title-phone);line-height:1.12}
h2{font-size:var(--t-sec-phone);line-height:1.2}
.block{padding-top:var(--s7)}
.sec-head{margin-bottom:var(--s4)}
/* header */
.site-header{border-bottom:var(--hdr-border);background:var(--hdr-bg)}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:var(--s4);min-height:60px}
.wordmark{font-family:var(--f-mark);font-weight:var(--w-mark);font-size:var(--t-mark);letter-spacing:var(--track-mark);color:var(--text);text-decoration:none;white-space:nowrap}
.nav-desktop{display:none}
.nav-desktop ul,.nav-static{display:flex;gap:var(--s5);list-style:none;margin:0;padding:0}
.nav-desktop a,.nav-static span{font:500 15px/1 var(--f-ui);color:var(--text);text-decoration:none;padding:20px 0 18px;border-bottom:2px solid transparent;display:inline-block}
.nav-static .is-active{border-bottom-color:var(--accent)}
.menu-btn{display:inline-flex;align-items:center;gap:var(--s2);min-height:44px;padding:0 var(--s3);font:500 15px var(--f-ui);color:var(--text);background:transparent;border:1px solid var(--rule-strong);border-radius:var(--radius);cursor:pointer}
.burger{width:16px;height:12px;background:linear-gradient(var(--text),var(--text)) 0 0/100% 2px no-repeat,linear-gradient(var(--text),var(--text)) 0 5px/100% 2px no-repeat,linear-gradient(var(--text),var(--text)) 0 10px/100% 2px no-repeat}
.spec-row{display:grid;gap:var(--s4)}
.spec{border:1px solid var(--rule);background:var(--canvas)}
.spec .hdr{padding:0 var(--s4);border-bottom:var(--hdr-border);background:var(--hdr-bg)}
.spec-desktop-nav{display:none}
.spec-phone{max-width:390px}
.menu-open{list-style:none;margin:0;padding:var(--s2) 0}
.menu-open span{display:block;padding:14px var(--s4);font:500 17px var(--f-ui);border-left:3px solid transparent}
.menu-open .is-active{border-left-color:var(--accent);background:var(--accent-tint)}
.menu-btn.is-open{background:var(--accent-tint)}
/* hero */
.hero{background:var(--hero-bg);border-bottom:var(--hero-border)}
.hero-grid{display:grid;gap:var(--s6);padding-top:var(--s6);padding-bottom:var(--s7)}
.lead{font-size:18px;line-height:1.55;margin:var(--s4) 0 0;max-width:60ch}
.lead2{font-size:16px;line-height:1.6;color:var(--text2);margin:var(--s3) 0 0;max-width:62ch}
.finder{margin-top:var(--s5)}
.select-wrap{position:relative;max-width:360px}
.select-wrap::after{content:"";position:absolute;right:16px;top:50%;width:8px;height:8px;border-right:2px solid var(--text);border-bottom:2px solid var(--text);transform:translateY(-70%) rotate(45deg);pointer-events:none}
select{appearance:none;width:100%;min-height:48px;padding:0 var(--s6) 0 var(--s3);font:400 16px var(--f-ui);color:var(--text);background:var(--field-bg);border:1px solid var(--rule-strong);border-radius:var(--radius)}
.finder .small{margin-top:var(--s2)}
/* demo */
.demo{margin:0;background:var(--demo-ground);border:var(--demo-border);border-radius:var(--radius-lg);padding:var(--s4)}
.demo-cap{font-size:14px;color:var(--text2);margin-bottom:var(--s4);line-height:1.45}
.pill{display:inline-block;font:var(--meta-font);letter-spacing:.06em;text-transform:uppercase;color:var(--text);border:1px solid var(--rule-strong);border-radius:999px;padding:2px 8px;margin-right:6px;background:var(--canvas)}
.demo-steps{list-style:none;margin:0;padding:0;position:relative}
.step{display:grid;grid-template-columns:28px 1fr;gap:var(--s3);padding-bottom:var(--s4);position:relative}
.step:not(:last-child)::before{content:"";position:absolute;left:13px;top:28px;bottom:0;border-left:2px solid var(--rule-strong)}
.step-n{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:600 13px var(--f-ui);background:var(--canvas);border:2px solid var(--text);color:var(--text)}
.step-label{margin:3px 0 var(--s2);font:500 15px/1.35 var(--f-ui)}
.quote,.billbox,.votebox{background:var(--canvas);border:1px solid var(--rule);border-radius:var(--radius);padding:var(--s3);display:grid;gap:8px}
.quote{border-left:3px solid var(--text)}
.votebox{display:flex;align-items:center;gap:var(--s3)}
.sk{display:block;height:9px;border-radius:5px;background:var(--rule)}
.sk.strong{background:var(--text2);opacity:.55}
.w90{width:90%}.w80{width:80%}.w75{width:75%}.w50{width:50%}.w40{width:40%}.w30{width:30%}
.card5{list-style:none;margin:0;padding:0;background:var(--canvas);border:1px solid var(--rule);border-radius:var(--radius)}
.card5 li{display:flex;align-items:center;gap:var(--s3);padding:8px var(--s3);border-top:1px solid var(--rule-soft);font-size:15px}
.card5 li:first-child{border-top:0}
.card5 li.lead{font-weight:600;font-size:17px;padding:12px var(--s3)}
.slot{width:28px;height:28px;border:2px dashed var(--rule-strong);border-radius:var(--radius-sm);flex:none}
.card5 li.lead .slot{width:36px;height:36px;border-color:var(--text)}
/* activity */
.activity{list-style:none;margin:0;padding:0;max-width:760px;border-top:1px solid var(--rule)}
.act{padding:var(--s4) 0;border-bottom:1px solid var(--rule)}
.act-top{display:flex;flex-wrap:wrap;gap:var(--s2) var(--s3);align-items:center}
.act-title{font:var(--w-strong) 17px/1.4 var(--f-body);margin:var(--s2) 0 0}
.act-text{font-size:15px;line-height:1.55;color:var(--text2);margin:var(--s1) 0 var(--s2)}
/* outcomes: ink only */
.outcome{display:inline-block;font:500 13px/1.3 var(--f-ui);padding:3px 8px;border-radius:var(--radius-sm);color:var(--ink);border:1.5px solid var(--ink)}
.outcome-law{background:var(--ink);color:var(--canvas)}
.outcome-failed{border-style:dashed}
.outcome-cal{border-color:transparent;color:var(--text2);padding-left:0}
/* member header */
.crumb{margin-bottom:var(--s3)}
.mh{display:grid;gap:var(--s5)}
.mh-id{display:grid;grid-template-columns:64px 1fr;gap:var(--s4);align-items:start}
.mh-id>div{min-width:0}
.portrait{width:64px;height:80px;border-radius:var(--radius);background:linear-gradient(160deg,var(--rule) 0%,var(--rule-soft) 100%);border:1px solid var(--rule)}
.mh-name{font-size:var(--t-title-phone);line-height:1.1}
.mh-seat{margin:var(--s2) 0 var(--s1);font-size:16px}
.actions{display:flex;flex-wrap:wrap;gap:var(--s2);margin-top:var(--s4)}
.mh-grade{border-top:1px solid var(--rule);padding-top:var(--s4)}
.mh-grade-row{display:flex;align-items:center;gap:var(--s4)}
.mh-pct{font:var(--w-head) 34px/1 var(--f-num);letter-spacing:-.01em}
.mh-label{font:600 17px/1.3 var(--f-ui);margin:var(--s3) 0 var(--s1)}
/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 var(--s4);font:500 15px var(--f-ui);border-radius:var(--radius);text-decoration:none;border:1.5px solid transparent;white-space:nowrap}
.btn-primary{background:var(--accent);color:var(--accent-text)}
.btn-secondary{background:transparent;color:var(--text);border-color:var(--rule-strong)}
.is-focus{outline:3px solid var(--focus);outline-offset:2px}
.seg{display:inline-flex;border:1.5px solid var(--rule-strong);border-radius:var(--radius);overflow:hidden}
.seg button{min-height:44px;min-width:64px;padding:0 var(--s3);font:500 15px var(--f-ui);background:transparent;color:var(--text);border:0;border-left:1.5px solid var(--rule-strong)}
.seg button:first-child{border-left:0}
.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-text)}
.controls{display:grid;grid-template-columns:1fr;gap:var(--s4);margin-bottom:var(--s5)}
.prose{max-width:68ch;font-size:17px;line-height:1.65;margin:0}
/* marks */
.grade{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:var(--radius-sm);font:700 15px/1 var(--f-ui);color:var(--g-text);flex:none}
.grade-xl{width:64px;height:64px;font-size:38px;border-radius:var(--radius)}
.grade-A{background:var(--gA)}.grade-B{background:var(--gB)}.grade-C{background:var(--gC)}.grade-D{background:var(--gD)}.grade-F{background:var(--gF)}
.party{display:inline-block;width:10px;height:10px;border-radius:2px;flex:none;margin-right:6px}
.party-D{background:var(--pD)}.party-R{background:var(--pR)}.party-I{background:var(--pI)}
.pchip{display:inline-flex;align-items:center;font:600 13px var(--f-ui);padding:2px 8px;border-radius:999px;border:1px solid var(--rule);min-width:42px}
.marks{display:grid;gap:var(--s5)}
.list-marks{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.list-marks li{display:flex;align-items:center;gap:var(--s3);font-size:15px}
.pos{display:inline-block;width:14px;height:14px;flex:none;border:2px solid var(--ink)}
.pos-yea{background:var(--ink)}
.pos-nay{background:transparent}
.pos-present{background:linear-gradient(135deg,var(--ink) 50%,transparent 50%)}
.pos-nv{border-style:dotted;border-color:var(--text2)}
.pos-empty{border-style:dashed;border-color:var(--rule-strong);width:20px;height:20px}
/* directory */
.dirrow-phone{display:grid;grid-template-columns:44px 1fr auto;gap:0 var(--s3);align-items:center;padding:var(--s3) 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);max-width:420px}
.cmp{width:44px;height:44px;border:1.5px solid var(--rule-strong);border-radius:var(--radius);background:transparent;color:var(--text);font:500 20px/1 var(--f-ui);cursor:pointer}
.dp-name{font:600 17px var(--f-ui);color:var(--text);text-decoration:none;display:block}
.dp-main .small{display:flex;align-items:center}
.dp-grade{display:flex;align-items:center;gap:var(--s2)}
.dp-att{display:grid;text-align:right;font:600 16px/1.15 var(--f-num)}
.dp-att i{font:400 13px var(--f-num);color:var(--text2);font-style:normal}
.dp-more{grid-column:2/4;display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:var(--s2)}
.dp-more b{color:var(--text);font-weight:600}
.dir-desktop-frame{display:none;margin-top:var(--s5)}
.dtable{border-top:1px solid var(--rule)}
.dt-row{display:grid;grid-template-columns:52px minmax(190px,1.6fr) 90px 64px repeat(6,minmax(84px,1fr)) 52px;align-items:center;border-bottom:1px solid var(--rule);min-height:56px}
.dt-head{font:var(--meta-font);letter-spacing:.06em;text-transform:uppercase;color:var(--text2);min-height:48px}
.dt-head i{display:block;font:400 13px var(--f-num);text-transform:none;letter-spacing:0;color:var(--text2);font-style:normal}
.dt-row .c-name a{font:600 16px var(--f-ui);color:var(--text);text-decoration:none}
.dt-row .c-seat{display:flex;align-items:center}
.dt-row .c-m{text-align:right;padding-right:var(--s3);font:500 15px var(--f-num)}
.dt-row .c-m i{display:block;font:400 13px var(--f-num);color:var(--text2);font-style:normal}
.dt-head .c-m{font:var(--meta-font);text-align:right;padding-right:var(--s3)}
.dt-row .cmp{width:40px;height:40px}
@media (min-width:768px){
  .wrap{padding:0 var(--s5)}
  .controls{grid-template-columns:repeat(3,auto);justify-content:start;column-gap:var(--s6)}
  .marks{grid-template-columns:repeat(2,1fr)}
}
@media (min-width:1024px){
  h1{font-size:var(--t-title-desk)}
  h2{font-size:var(--t-sec-desk)}
  .nav-desktop{display:block}
  .spec-row{grid-template-columns:1fr 390px;align-items:start}
  .spec-desktop-nav{display:block}
  .menu-btn:not(.menu-btn-static){display:none}
  .hero-grid{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:var(--s7);align-items:start;padding-top:var(--s7);padding-bottom:var(--s8)}
  .mh{grid-template-columns:1.3fr 1fr;align-items:start}
  .mh-id{grid-template-columns:120px 1fr}
  .portrait{width:120px;height:150px}
  .mh-name{font-size:var(--t-title-desk)}
  .mh-grade{border-top:0;border-left:1px solid var(--rule);padding:0 0 0 var(--s5)}
  .marks{grid-template-columns:repeat(4,auto);justify-content:start;column-gap:var(--s7)}
  .controls{grid-template-columns:repeat(5,auto)}
  .dir-desktop-frame{display:block}
  .block{padding-top:var(--s8)}
}
`;

const SPACE = `--s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;`;

function vars(d) {
  const c = d.c;
  return `--canvas:${c.canvas};--surface:${c.surface};--text:${c.text};--text2:${c.text2};--rule:${c.rule};--rule-soft:${c.ruleSoft};
--accent:${c.accent};--accent-text:${c.accentText};--accent-tint:${c.accentTint};--link:${d.n === 1 ? c.accent : c.text};--focus:${c.accent};
--gA:${c.gA};--gB:${c.gB};--gC:${c.gC};--gD:${c.gD};--gF:${c.gF};--g-text:${c.gText};
--pD:${c.pD};--pR:${c.pR};--pI:${c.pI};--ink:${c.ink};--demo-ground:${c.demoGround};`;
}

const INTER = `@font-face{font-family:"Inter";font-weight:400 500;font-display:swap;src:url("../../../../../../site/public/fonts/inter-latin.woff2") format("woff2")}`;

const PER = {
  1: `${INTER}
@font-face{font-family:"Source Serif 4";font-weight:600;font-display:swap;src:url("../fonts/source-serif-4-600-latin.woff2") format("woff2")}
:root{--f-head:"Source Serif 4",Georgia,serif;--f-mark:"Source Serif 4",Georgia,serif;--f-body:"Inter",system-ui,sans-serif;--f-ui:"Inter",system-ui,sans-serif;--f-num:"Inter",system-ui,sans-serif;
--w-head:600;--w-mark:600;--w-strong:500;--track-head:-.01em;--track-mark:-.01em;--t-mark:24px;
--t-title-phone:32px;--t-title-desk:44px;--t-sec-phone:24px;--t-sec-desk:28px;--meta-font:500 13px/1.3 "Inter",system-ui,sans-serif;
--radius:4px;--radius-sm:3px;--radius-lg:6px;--rule-strong:#a79f90;
--hdr-bg:var(--canvas);--hdr-border:1px solid var(--text);--hero-bg:var(--canvas);--hero-border:0;--field-bg:var(--surface);--demo-border:0}
.site-header{border-top:5px solid var(--text)}
.hero-text h1{max-width:16ch}
.sec-head{border-top:2px solid var(--text);padding-top:var(--s3)}
.pchip{border-color:var(--rule-strong)}
.act-title{font-family:"Source Serif 4",Georgia,serif;font-weight:600;font-size:18px}`,
  2: `@font-face{font-family:"Public Sans";font-weight:400 700;font-display:swap;src:url("../fonts/public-sans-var-latin.woff2") format("woff2")}
:root{--f-head:"Public Sans",system-ui,sans-serif;--f-mark:"Public Sans",system-ui,sans-serif;--f-body:"Public Sans",system-ui,sans-serif;--f-ui:"Public Sans",system-ui,sans-serif;--f-num:"Public Sans",system-ui,sans-serif;
--w-head:600;--w-mark:700;--w-strong:600;--track-head:-.025em;--track-mark:-.03em;--t-mark:23px;
--t-title-phone:32px;--t-title-desk:48px;--t-sec-phone:24px;--t-sec-desk:30px;--meta-font:600 13px/1.3 "Public Sans",system-ui,sans-serif;
--radius:6px;--radius-sm:4px;--radius-lg:12px;--rule-strong:#9a9a9a;
--hdr-bg:#ffffff;--hdr-border:1px solid var(--rule);--hero-bg:var(--demo-ground) linear-gradient(rgba(25,25,25,.045) 1px,transparent 1px) 0 0/48px 48px,var(--demo-ground);--hero-border:1px solid var(--rule);--field-bg:#ffffff;--demo-border:1px solid var(--rule)}
.hero{background:linear-gradient(rgba(25,25,25,.05) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,rgba(25,25,25,.05) 1px,transparent 1px) 0 0/48px 48px,var(--demo-ground)}
.demo{background:#ffffff}
.quote,.billbox,.votebox,.card5{background:var(--surface);border-color:var(--surface)}
.pill{background:#efefef;border-color:#efefef}
.meta{display:inline-block;background:#efefef;border-radius:999px;padding:3px 10px}
.dt-head .meta,.dt-head{background:none}
.pchip{border:0}
.pchip-D{background:#e8f0ff;color:var(--pD)}.pchip-R{background:#fbeaec;color:var(--pR)}.pchip-I{background:#efefef;color:var(--pI)}
.btn-secondary{border-color:var(--text)}
footer{background:var(--surface)}`,
  3: `${INTER}
@font-face{font-family:"IBM Plex Mono";font-weight:400;font-display:swap;src:url("../fonts/ibm-plex-mono-400-latin.woff2") format("woff2")}
@font-face{font-family:"IBM Plex Mono";font-weight:500;font-display:swap;src:url("../fonts/ibm-plex-mono-500-latin.woff2") format("woff2")}
:root{color-scheme:dark;--f-head:"Inter",system-ui,sans-serif;--f-mark:"Inter",system-ui,sans-serif;--f-body:"Inter",system-ui,sans-serif;--f-ui:"Inter",system-ui,sans-serif;--f-num:"IBM Plex Mono",ui-monospace,monospace;
--w-head:500;--w-mark:500;--w-strong:500;--track-head:-.025em;--track-mark:-.02em;--t-mark:21px;
--t-title-phone:31px;--t-title-desk:44px;--t-sec-phone:23px;--t-sec-desk:28px;--meta-font:500 13px/1.3 "IBM Plex Mono",ui-monospace,monospace;
--radius:6px;--radius-sm:4px;--radius-lg:8px;--rule-strong:#5d5f66;
--hdr-bg:var(--canvas);--hdr-border:1px solid var(--rule);--hero-bg:var(--canvas);--hero-border:1px solid var(--rule);--field-bg:var(--surface);--demo-border:1px solid var(--rule)}
.wordmark::before{content:"";display:inline-block;width:10px;height:10px;background:var(--text);margin-right:10px;vertical-align:1px}
.grade{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500}
.mh-pct{font-weight:500}
.sec-head h2::after{content:"";display:block;width:40px;height:2px;background:var(--text);margin-top:var(--s3)}
.small .num,.act-top .num{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px}`,
};

for (const d of DIRECTIONS) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>P10 direction ${d.n}: ${d.name} (mock)</title>
<!-- Generated by _tools/build.mjs from one shared skeleton. Static design mock,
     not part of the site build. Palette and fonts are proposals for the owner. -->
<style>
:root{${SPACE}${vars(d)}}
${PER[d.n]}
${BASE}
</style>
</head>
<body>
${body}
</body>
</html>
`;
  const dir = path.join(ROOT, d.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log("wrote", path.relative(ROOT, path.join(dir, "index.html")));
}
