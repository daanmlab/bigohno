import { guess as guessIds, change as changeIds } from "./problems/index.js";
import { CLASSES, html as cxHtml, classify, rank, parseAnnotated, stripMarkers } from "./lib/complexity.js";

// ---------- data ----------
const problems = { guess: [], change: [] };
const DIFFS = ["easy", "medium", "hard"];

async function loadProblems() {
  const load = (dir, ids) => Promise.all(ids.map((id) => import(`./problems/${dir}/${id}.js`).then((m) => m.default)));
  [problems.guess, problems.change] = await Promise.all([load("guess", guessIds), load("change", changeIds)]);
}

// ---------- persistence (per viewer, optional) ----------
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("ct:" + key);
      return v == null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem("ct:" + key, JSON.stringify(value)); } catch { /* storage off: fine */ }
  },
};
const solved = { guess: store.get("solved:guess", {}), change: store.get("solved:change", {}) };
function markSolved(mode, id) {
  solved[mode][id] = true;
  store.set("solved:" + mode, solved[mode]);
  renderRail(mode, id);
}

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
const ICON = {
  check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  dot: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor" opacity=".5"/></svg>',
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="currentColor"/></svg>',
  reset: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v3h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tick: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const cx = (id) => `<span class="cx">${cxHtml(id)}</span>`;
const nVar = (text) => esc(text).replace(/\bn\b/g, "<i>n</i>");

// ---------- syntax highlighting ----------
function highlightLines(code, lang) {
  const lines = [[]];
  const mode = lang === "python" ? "python" : "javascript";
  window.CodeMirror.runMode(code, mode, (text, style) => {
    const parts = text.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (!part) return;
      const cls = style ? style.split(" ").map((s) => "tok-" + s).join(" ") : "";
      lines[lines.length - 1].push(cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part));
    });
  });
  return lines.map((l) => l.join(""));
}

// ---------- the score: annotated code with cost brackets ----------
const LINE = 28;
function renderScore(src, lang, { revealed = false, hint = true } = {}) {
  const { lines, brackets } = parseAnnotated(src);
  const code = lines.map((l) => l.code).join("\n");
  const hl = highlightLines(code, lang);
  const maxDepth = brackets.reduce((m, b) => Math.max(m, b.depth + 1), 0);
  const labelRoom = 52;
  const step = 14;
  const gutter = maxDepth ? labelRoom + maxDepth * step + 10 : 12;

  const el = h(`<div class="score${revealed ? " revealed" : ""}"><div class="score-grid" style="--gutter:${gutter}px"></div></div>`);
  const grid = el.firstElementChild;
  const frag = document.createDocumentFragment();
  lines.forEach((l, i) => {
    const gut = document.createElement("div");
    gut.className = "gut";
    gut.dataset.row = i;
    const ln = h(`<div class="ln" data-row="${i}">${i + 1}</div>`);
    const c = document.createElement("div");
    c.className = "code";
    c.dataset.row = i;
    c.innerHTML = hl[i] || " ";
    c.style.setProperty("--ind", l.code.match(/^ */)[0].length);
    const note = document.createElement("div");
    note.className = "note";
    note.dataset.row = i;
    note.style.setProperty("--i", i);
    note.innerHTML = l.note ? `<span class="ink">${nVar(l.note)}</span>` : "";
    if (i === 0 && hint && !revealed) {
      note.className = "notes-hint";
      note.textContent = "Notes appear here after you answer.";
    }
    frag.append(gut, ln, c, note);
  });
  grid.append(frag);

  if (brackets.length) {
    const layer = h(`<div class="brackets" style="width:${gutter}px"></div>`);
    brackets.forEach((b) => {
      const left = labelRoom + b.depth * step;
      const br = h(`<div class="bracket" aria-hidden="true"><span class="line"></span><span class="mult">×${esc(b.label)}</span></div>`);
      Object.assign(br.style, {
        top: b.from * LINE + 5 + "px",
        height: (b.to - b.from + 1) * LINE - 10 + "px",
        left: left + "px",
        width: gutter - left - 2 + "px",
      });
      br.dataset.from = b.from;
      br.dataset.to = b.to;
      br.style.setProperty("--d", b.depth);
      // Every label sits in the label column, left of all bracket lines, so no line crosses it.
      Object.assign(br.querySelector(".mult").style, { top: LINE / 2 - 5 + "px", left: -left + "px", width: labelRoom - 6 + "px" });
      layer.append(br);
    });
    el.append(layer);
    // Notes can wrap (narrow screens), so place brackets from the real row positions.
    el._place = () => {
      const top0 = grid.offsetTop + parseFloat(getComputedStyle(grid).paddingTop);
      layer.querySelectorAll(".bracket").forEach((br) => {
        const a = grid.querySelector(`.code[data-row="${br.dataset.from}"]`);
        const z = grid.querySelector(`.code[data-row="${br.dataset.to}"]`);
        if (!a || !z) return;
        br.style.top = a.offsetTop - top0 + 5 + "px";
        br.style.height = z.offsetTop + z.offsetHeight - a.offsetTop - 10 + "px";
      });
    };
  }

  // Hovering a note lights up its code line.
  grid.addEventListener("mouseover", (e) => {
    const row = e.target.closest("[data-row]")?.dataset.row;
    grid.querySelectorAll(".row-hover").forEach((n) => n.classList.remove("row-hover"));
    if (row == null || !el.classList.contains("revealed")) return;
    grid.querySelectorAll(`[data-row="${row}"]`).forEach((n) => n.classList.add("row-hover"));
  });
  grid.addEventListener("mouseleave", () => grid.querySelectorAll(".row-hover").forEach((n) => n.classList.remove("row-hover")));
  return el;
}
function revealScore(el) {
  const hintEl = el.querySelector(".notes-hint");
  if (hintEl) {
    hintEl.className = "note";
    hintEl.innerHTML = hintEl.dataset.note ? `<span class="ink">${nVar(hintEl.dataset.note)}</span>` : "";
  }
  requestAnimationFrame(() => {
    el.classList.add("revealed");
    el._place && el._place();
  });
}
window.addEventListener("resize", () => document.querySelectorAll(".score.revealed").forEach((el) => el._place && el._place()));

// ---------- rail ----------
function renderRail(mode, currentId) {
  document.querySelectorAll(".mode").forEach((a) => {
    if (a.dataset.mode === mode) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const list = $("#problem-list");
  const select = $("#problem-select");
  const items = problems[mode] || [];
  list.innerHTML = "";
  select.innerHTML = "";
  for (const d of DIFFS) {
    const group = items.filter((p) => p.difficulty === d);
    if (!group.length) continue;
    const done = group.filter((p) => solved[mode][p.id]).length;
    list.append(h(`<div class="rail-group" data-d="${d}"><span>${d}</span><span>${done}/${group.length}</span></div>`));
    const og = document.createElement("optgroup");
    og.label = d[0].toUpperCase() + d.slice(1);
    for (const p of group) {
      const isSolved = !!solved[mode][p.id];
      const a = h(`<a class="rail-item${isSolved ? " solved" : ""}" href="#/${mode}/${p.id}"><span class="mark">${isSolved ? ICON.tick : ""}</span><span class="title">${esc(p.title)}</span></a>`);
      if (p.id === currentId) a.setAttribute("aria-current", "page");
      if (isSolved) a.setAttribute("aria-label", p.title + " (solved)");
      list.append(a);
      const o = new Option((isSolved ? "✓ " : "") + p.title, p.id, false, p.id === currentId);
      og.append(o);
    }
    select.append(og);
  }
  select.onchange = () => { location.hash = `#/${mode}/${select.value}`; };
  const total = items.length;
  const done = items.filter((p) => solved[mode][p.id]).length;
  $("#progress-line").textContent = `${done} of ${total} ${mode === "guess" ? "read correctly" : "rewritten"}`;
  const cur = list.querySelector('[aria-current="page"]');
  if (cur) cur.scrollIntoView({ block: "nearest" });
}

function nextProblem(mode, id) {
  const items = problems[mode];
  const i = items.findIndex((p) => p.id === id);
  const after = [...items.slice(i + 1), ...items.slice(0, i)];
  return after.find((p) => !solved[mode][p.id]) || items[(i + 1) % items.length];
}

// ---------- welcome ----------
function renderWelcome() {
  renderRail("guess", null);
  document.querySelectorAll(".mode").forEach((a) => a.removeAttribute("aria-current"));
  const g = problems.guess.length;
  const c = problems.change.length;
  const gp = problems.guess[0];
  const cp = problems.change[0];
  return h(`<section class="welcome">
    <h1>Read the cost of code at a glance.</h1>
    <p>Two decks of practice cards. Read a function and name its cost, or rewrite one until it meets a target. Every answer comes back marked up line by line.</p>
    <div class="deck">
      <a class="card" href="#/guess/${gp.id}">
        <span class="card-tab">${g} cards</span>
        <div class="problem-head"><h2>Guess</h2><span class="count">Time and space, then the why</span></div>
        <div class="lines">
          <p class="sample">for (let i = 0; i < n; i++)   <span class="ann">n passes</span></p>
          <p class="sample">  for (let j = 0; j < n; j++) <span class="ann">n each: n²</span></p>
          <p>Pick a time and a space class. The card is then marked line by line, with loop brackets in the margin.</p>
        </div>
        <span class="go">Start with “${esc(gp.title)}” ${ICON.next}</span>
      </a>
      <a class="card" href="#/change/${cp.id}">
        <span class="card-tab medium">${c} cards</span>
        <div class="problem-head"><h2>Change</h2><span class="count">Rewrite to a target</span></div>
        <div class="lines">
          <p class="sample">Time  <span class="cancel">O(<i>n</i><sup>2</sup>)</span>  →  O(<i>n</i>)</p>
          <p>Edit the function in the browser. It runs against test cases, then at growing input sizes. The growth curve shows if you hit the target.</p>
        </div>
        <span class="go">Start with “${esc(cp.title)}” ${ICON.next}</span>
      </a>
    </div>
  </section>`);
}

// ---------- guess mode ----------
const CHOICE_IDS = CLASSES.map((c) => c.id);
function renderGuess(p) {
  let lang = store.get("lang", "js");
  if (!p.code[lang]) lang = "js";
  const pick = { time: null, space: null };
  let checked = false;

  const root = h(`<article>
    <div class="card">
    <span class="card-tab ${p.difficulty}">${p.difficulty}</span>
    <header class="problem-head">
      <div>
        <h1>${esc(p.title)}</h1>
        <div class="meta"><span class="nvar">${nVar(p.n)}</span></div>
      </div>
      <div class="segmented" role="group" aria-label="Language">
        <button type="button" data-lang="js">JavaScript</button>
        <button type="button" data-lang="python">Python</button>
      </div>
    </header>
    <div class="score-slot"></div>
    </div>
    <section class="answer" aria-label="Your answer">
      <div class="qrow"><div class="qlabel" id="q-time">Time<small>How the work grows</small></div><div class="choices" role="group" aria-labelledby="q-time" data-q="time"></div></div>
      <div class="qrow"><div class="qlabel" id="q-space">Space<small>Extra memory, including output</small></div><div class="choices" role="group" aria-labelledby="q-space" data-q="space"></div></div>
      <div class="actions">
        <button class="btn primary" type="button" data-act="check" disabled>Check answer <span class="kbd">Enter</span></button>
        <span class="hint">Pick one for time and one for space.</span>
      </div>
      <div class="verdict-slot" aria-live="polite"></div>
    </section>
  </article>`);

  const slot = $(".score-slot", root);
  let score;
  const drawScore = () => {
    score = renderScore(p.code[lang], lang, { revealed: checked });
    const hintEl = score.querySelector(".notes-hint");
    if (hintEl) hintEl.dataset.note = parseAnnotated(p.code[lang]).lines[0].note;
    slot.replaceChildren(score);
  };
  drawScore();

  root.querySelectorAll("[data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.lang === lang);
    b.onclick = () => {
      lang = b.dataset.lang;
      store.set("lang", lang);
      root.querySelectorAll("[data-lang]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.lang === lang));
      drawScore();
    };
  });

  const checkBtn = $('[data-act="check"]', root);
  for (const q of ["time", "space"]) {
    const box = $(`[data-q="${q}"]`, root);
    for (const id of CHOICE_IDS) {
      const b = h(`<button type="button" class="choice" aria-pressed="false" data-id="${id}" aria-label="${CLASSES.find((c) => c.id === id).label}">${cxHtml(id)}</button>`);
      b.onclick = () => {
        if (checked) return;
        pick[q] = id;
        box.querySelectorAll(".choice").forEach((x) => x.setAttribute("aria-pressed", x === b));
        checkBtn.disabled = !(pick.time && pick.space);
        $(".hint", root).textContent = pick.time && pick.space ? "" : pick.time ? "Now pick the space complexity." : pick.space ? "Now pick the time complexity." : "Pick one for time and one for space.";
      };
      box.append(b);
    }
  }

  function check() {
    if (checked || !(pick.time && pick.space)) return;
    checked = true;
    $(".answer", root).classList.add("checked");
    const ok = { time: pick.time === p.time, space: pick.space === p.space };
    for (const q of ["time", "space"]) {
      $(`[data-q="${q}"]`, root).querySelectorAll(".choice").forEach((b) => {
        b.disabled = true;
        b.setAttribute("aria-pressed", "false");
        if (b.dataset.id === p[q]) b.classList.add("is-correct");
        else if (b.dataset.id === pick[q]) b.classList.add("is-wrong");
      });
    }
    revealScore(score);
    const both = ok.time && ok.space;
    const head = both ? "Both right." : ok.time ? "Time right, space wrong." : ok.space ? "Space right, time wrong." : "Not this time.";
    const verdict = h(`<div class="verdict ${both ? "good" : "bad"}">
      <h2>${both ? ICON.check : ICON.cross}${head}</h2>
      <p>Time ${cx(p.time)}, space ${cx(p.space)}. ${nVar(p.summary)}</p>
    </div>`);
    $(".verdict-slot", root).replaceChildren(verdict);
    const nxt = nextProblem("guess", p.id);
    checkBtn.replaceWith(h(`<a class="btn primary" href="#/guess/${nxt.id}" data-act="next">Next problem ${ICON.next}</a>`));
    $(".hint", root).replaceWith(h(`<button class="btn quiet" type="button" data-act="retry">${ICON.reset} Try again</button>`));
    $('[data-act="retry"]', root).onclick = () => mount(renderGuess(p));
    $('[data-act="next"]', root).focus({ preventScroll: true });
    if (both) markSolved("guess", p.id);
  }
  checkBtn.onclick = check;
  root._onKey = (e) => {
    if (e.key === "Enter" && !checked && pick.time && pick.space && !e.target.closest("a")) {
      e.preventDefault();
      check();
    }
  };
  return root;
}

// ---------- worker runner ----------
function runInWorker(job, onEvent, timeoutMs = 15000) {
  return new Promise((resolve) => {
    const w = new Worker("lib/worker.js");
    const events = [];
    let lastN = null;
    const finish = (extra) => { clearTimeout(timer); w.terminate(); resolve({ events, ...extra }); };
    const timer = setTimeout(() => finish({ timedOut: true, lastN }), timeoutMs);
    w.onmessage = (e) => {
      const ev = e.data;
      events.push(ev);
      if (ev.type === "size") lastN = ev.n;
      onEvent && onEvent(ev);
      if (ev.type === "done" || ev.type === "error") finish({ timedOut: false });
    };
    w.onerror = (e) => {
      e.preventDefault();
      const ev = { type: "error", stage: "run", message: e.message || "The worker failed." };
      events.push(ev);
      onEvent && onEvent(ev);
      finish({ timedOut: false });
    };
    w.postMessage(job);
  });
}
const baselines = new Map();

function summarise(result) {
  const sizes = result.events.filter((e) => e.type === "size");
  return {
    sizes,
    tests: result.events.filter((e) => e.type === "test"),
    error: result.events.find((e) => e.type === "error"),
    time: classify(sizes.map((s) => ({ n: s.n, y: s.ops }))).id,
    space: classify(sizes.map((s) => ({ n: s.n, y: s.allocs + s.maxDepth }))).id,
    wall: classify(sizes.filter((s) => s.ms > 0.05).map((s) => ({ n: s.n, y: s.ms * 1000 }))).id,
    timedOut: result.timedOut,
    lastN: result.lastN,
  };
}

// ---------- growth chart ----------
function chart(mine, start) {
  const W = 360, H = 190, P = { l: 44, r: 64, t: 10, b: 26 };
  const all = [...mine, ...(start || [])];
  if (!all.length) return "";
  const xs = all.map((s) => s.n);
  const ys = all.map((s) => Math.max(1, s.ops));
  const lx = (v) => Math.log(v);
  const [x0, x1] = [lx(Math.min(...xs)), lx(Math.max(...xs))];
  const [y0, y1] = [lx(Math.min(...ys)), lx(Math.max(...ys) * 1.05)];
  const X = (n) => P.l + ((lx(n) - x0) / (x1 - x0 || 1)) * (W - P.l - P.r);
  const Y = (v) => H - P.b - ((lx(Math.max(1, v)) - y0) / (y1 - y0 || 1)) * (H - P.t - P.b);
  const fmt = (v) => (v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + "M" : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1) + "k" : String(Math.round(v)));
  const line = (pts, cls) => pts.length ? `<polyline class="${cls}" points="${pts.map((s) => `${X(s.n).toFixed(1)},${Y(s.ops).toFixed(1)}`).join(" ")}"/>` + pts.map((s) => `<circle class="${cls}-pt" cx="${X(s.n).toFixed(1)}" cy="${Y(s.ops).toFixed(1)}" r="2.6"/>`).join("") : "";
  const uniqN = [...new Set(xs)].sort((a, b) => a - b);
  const yt = [Math.min(...ys), Math.sqrt(Math.min(...ys) * Math.max(...ys)), Math.max(...ys)];
  const endLabel = (pts, cls, text) => {
    if (!pts.length) return "";
    const p = pts[pts.length - 1];
    return `<text class="lbl ${cls}" x="${X(p.n) + 8}" y="${Y(p.ops) + 4}">${text}</text>`;
  };
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Operations against input size, log scale">
    ${yt.map((v) => `<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/>
    ${uniqN.map((n) => `<text x="${X(n)}" y="${H - P.b + 16}" text-anchor="middle">${fmt(n)}</text>`).join("")}
    ${line(start || [], "start")}${line(mine, "yours")}
    ${endLabel(start || [], "start-l", "start")}${endLabel(mine, "yours-l", "yours")}
  </svg>`;
}

// ---------- change mode ----------
function renderChange(p) {
  const draftKey = "draft:" + p.id;
  const isSolved = () => !!solved.change[p.id];
  const targetBits = ["time", "space"].map((k) => {
    if (p.target[k]) return `<span class="target">${k === "time" ? "Time" : "Space"} <span class="from cancel">${cxHtml(p.from[k])}</span>${ICON.arrow}<span class="to">${cxHtml(p.target[k])}</span></span>`;
    return "";
  }).join("");

  const root = h(`<article>
    <div class="card">
      <span class="card-tab ${p.difficulty}">${p.difficulty}</span>
      <header class="problem-head">
        <div>
          <h1>${esc(p.title)}</h1>
          <div class="meta"><span class="nvar">${nVar(p.n)}</span></div>
        </div>
      </header>
      <div class="task-block">
        <p class="task">${esc(p.task)}</p>
        <div class="targets">${targetBits}</div>
      </div>
    </div>
    <div class="workbench">
      <div>
        <div class="editor-wrap card">
          <div class="editor-bar"><span>JavaScript · keep the name <code>${esc(p.fn)}</code></span><span>Now: ${cx(p.from.time)} time, ${cx(p.from.space)} space</span></div>
          <div class="editor"></div>
          <div class="editor-actions">
            <button class="btn primary" type="button" data-act="run">${ICON.play} Check my code <span class="kbd">⌘↵</span></button>
            <button class="btn quiet" type="button" data-act="reset">${ICON.reset} Reset</button>
            <span class="spacer"></span>
            <button class="btn quiet" type="button" data-act="ref">${ICON.eye} Show reference</button>
          </div>
        </div>
      </div>
      <div class="results" aria-live="polite">
        <section class="panel card">
          <h3>Result</h3>
          <div class="panel-body">
            <p class="empty-state">Edit the function, then check it. Your code first runs against ${p.tests.length} test cases.</p>
            <p class="empty-state">If they pass, it runs at ${p.sizes.length} input sizes, from <i>n</i> = ${p.sizes[0].toLocaleString()} to ${p.sizes[p.sizes.length - 1].toLocaleString()}. Loop passes, calls and allocations are counted, and the growth curve gives the estimate.</p>
          </div>
        </section>
      </div>
    </div>
    <section class="reference-slot"></section>
  </article>`);

  const editorEl = $(".editor", root);
  const cm = window.CodeMirror(editorEl, {
    value: store.get(draftKey, p.start),
    mode: "javascript",
    lineNumbers: true,
    lineWrapping: window.matchMedia("(max-width: 760px)").matches,
    indentUnit: 2,
    tabSize: 2,
    matchBrackets: true,
    autoCloseBrackets: true,
    viewportMargin: Infinity,
    extraKeys: {
      "Cmd-Enter": () => run(),
      "Ctrl-Enter": () => run(),
      Tab: (c) => c.execCommand(c.somethingSelected() ? "indentMore" : "insertSoftTab"),
    },
  });
  cm.on("change", () => store.set(draftKey, cm.getValue()));
  if (cm.getOption("lineWrapping")) {
    // Hanging indent: wrapped parts start two columns past the line's own indent.
    cm.on("renderLine", (c, line, elt) => {
      const off = (window.CodeMirror.countColumn(line.text, null, c.getOption("tabSize")) + 2) * c.defaultCharWidth();
      elt.style.textIndent = -off + "px";
      elt.style.paddingLeft = 4 + off + "px";
    });
    cm.refresh();
  }
  root._afterMount = () => cm.refresh();

  $('[data-act="reset"]', root).onclick = () => {
    cm.setValue(p.start);
    cm.focus();
  };
  const showReference = () => {
    const slot = $(".reference-slot", root);
    if (slot.firstChild) { slot.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const sec = h(`<div class="reference card"><header class="problem-head"><div><h2>Reference solution</h2><p>${nVar(p.explanation)}</p></div></header></div>`);
    const sc = renderScore(p.reference, "js", { revealed: false, hint: false });
    sec.append(sc);
    slot.append(sec);
    revealScore(sc);
    $('[data-act="ref"]', root).textContent = "Reference shown below";
    $('[data-act="ref"]', root).disabled = true;
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  $('[data-act="ref"]', root).onclick = showReference;

  const results = $(".results", root);
  const runBtn = $('[data-act="run"]', root);
  let running = false;

  async function run() {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    const total = p.sizes.length * (baselines.has(p.id) ? 1 : 2);
    let done = 0;
    results.innerHTML = `<section class="panel card"><h3>Checking<span class="aside" data-status>Running tests…</span></h3><div class="panel-body"><div class="progress-bar"><span></span></div></div></section>`;
    const bar = results.querySelector(".progress-bar span");
    const status = results.querySelector("[data-status]");
    const tick = (ev) => {
      if (ev.type === "size") {
        done++;
        bar.style.width = Math.min(100, (done / total) * 100) + "%";
        status.textContent = `Measuring at n = ${ev.n.toLocaleString()}`;
      }
    };
    const job = (code) => ({
      code, fnName: p.fn, refCode: stripMarkers(p.reference), tests: p.tests,
      genSrc: p.gen.toString(), sizes: p.sizes, compare: p.compare, budgetMs: 8000,
    });
    if (!baselines.has(p.id)) {
      status.textContent = "Measuring the starting code…";
      baselines.set(p.id, summarise(await runInWorker(job(p.start), tick, 20000)));
    }
    const mine = summarise(await runInWorker(job(cm.getValue()), tick, 15000));
    running = false;
    runBtn.disabled = false;
    showResults(mine, baselines.get(p.id));
  }
  runBtn.onclick = run;

  function row(state, what, val, sub = "") {
    const icon = state === "pass" ? ICON.check : state === "fail" ? ICON.cross : ICON.dot;
    return `<li class="check ${state}"><span class="ic">${icon}</span><span class="what">${what}</span><span class="val">${val}</span>${sub ? `<span class="sub">${sub}</span>` : ""}</li>`;
  }

  function showResults(r, base) {
    const passed = r.tests.filter((t) => t.pass).length;
    const testsOk = r.tests.length > 0 && passed === r.tests.length;
    const compileErr = r.error && r.error.stage === "compile";
    const wrongAt = r.sizes.find((s) => !s.correct);
    const measured = r.sizes.length >= 3;
    const correct = testsOk && !wrongAt && !r.error && !r.timedOut;
    const checks = [];
    if (compileErr) {
      checks.push(row("fail", "Code runs", "", `<code>${esc(r.error.message)}</code>`));
    } else {
      checks.push(row(testsOk ? "pass" : "fail", "Tests", `${passed} / ${r.tests.length}`, testsOk ? "" : "Fix the failing cases below before the growth is measured."));
      if (testsOk) {
        checks.push(row(wrongAt ? "fail" : r.error || r.timedOut ? "fail" : "pass", "Large inputs match the reference", "",
          wrongAt ? `At n = ${wrongAt.n.toLocaleString()} you returned <code>${esc(wrongAt.got)}</code>, expected <code>${esc(wrongAt.expected)}</code>.` :
          r.timedOut ? `Stopped after 15 s${r.lastN ? `; the last finished size was n = ${r.lastN.toLocaleString()}` : ""}. The code is too slow or never ends.` :
          r.error ? esc(r.error.message) : ""));
      }
    }
    const goals = { time: true, space: true };
    if (testsOk && measured) {
      for (const k of ["time", "space"]) {
        const got = r[k];
        const target = p.target[k];
        const label = k === "time" ? "Time" : "Space";
        if (target) {
          const ok = rank(got) <= rank(target);
          goals[k] = ok;
          const sub = ok ? `Target ${cxHtml(target)} met.` : `Target is ${cxHtml(target)}. ${k === "time" ? "Look for a loop, or a call like includes or indexOf, that runs once per element." : "Look for arrays, strings or sets that grow with n, and for deep recursion."}`;
          checks.push(row(ok ? "pass" : "fail", label, cxHtml(got), sub));
        } else {
          // No target for this dimension: report it, never fail on it.
          const worse = rank(got) > rank(p.from[k]);
          checks.push(row("pending", label, cxHtml(got), worse ? `No target for ${k}. It was ${cxHtml(p.from[k])} before: you traded ${k} for speed, which is often the point.` : `No target for ${k}.`));
        }
      }
      if (r.wall && r.wall !== r.time && Math.abs(rank(r.wall) - rank(r.time)) >= 2) {
        checks.push(row("pending", "Wall clock", cxHtml(r.wall), "Timing in a browser is noisy. The verdict uses counted operations, which are exact."));
      }
    } else if (testsOk && r.timedOut) {
      goals.time = false;
    }
    const success = correct && measured && goals.time && goals.space;
    if (success && !isSolved()) markSolved("change", p.id);

    const headline = compileErr ? "The code does not compile." : !testsOk ? "Some tests fail." : !correct ? "Not correct on large inputs." : success ? "Target met." : "Correct, but not fast enough yet.";
    const sizes = r.sizes;
    const failingTests = r.tests.filter((t) => !t.pass);
    const passingTests = r.tests.filter((t) => t.pass);
    const testItems = [...failingTests, ...passingTests].map((t) => `<li class="${t.pass ? "pass" : "fail"}">${t.pass ? ICON.check : ICON.cross}<span class="detail"><code>${esc(p.fn)}(${esc(t.input.slice(1, -1))})</code>${t.pass ? ` → <code>${esc(t.got)}</code>` : `<br>expected <code>${esc(t.expected)}</code>, got <code>${esc(t.got)}</code>`}</span></li>`).join("");

    results.innerHTML = `
      <section class="panel card">
        <h3>Result</h3>
        <div class="panel-body">
          <div class="verdict ${success ? "good" : "bad"}"><h2>${success ? ICON.check : ICON.cross}${headline}</h2></div>
          <ul class="checks">${checks.join("")}</ul>
        </div>
      </section>
      ${sizes.length ? `<section class="panel card">
        <h3>Growth<span class="aside">operations, log scale</span></h3>
        <div class="panel-body">
          ${chart(sizes, base && base.sizes)}
          <div class="legend"><span><span class="sw"></span>your code</span>${base && base.sizes.length ? `<span><span class="sw dash"></span><span>starting code, ${cxHtml(p.from.time)}</span></span>` : ""}</div>
          <table class="growth-table" style="margin-top:10px">
            <thead><tr><th><i>n</i></th><th>ops</th><th>allocs</th><th>depth</th><th>ms</th></tr></thead>
            <tbody>${sizes.map((s) => `<tr class="${s.correct ? "" : "bad"}"><td>${s.n.toLocaleString()}</td><td>${s.ops.toLocaleString()}</td><td>${s.allocs.toLocaleString()}</td><td>${s.maxDepth}</td><td>${s.ms < 0.1 ? "<0.1" : s.ms.toFixed(1)}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>` : ""}
      ${r.tests.length ? `<section class="panel card"><h3>Tests<span class="aside">${passed} of ${r.tests.length} pass</span></h3><div class="panel-body"><ul class="tests">${testItems}</ul></div></section>` : ""}
    `;
    if (success) showReference();
  }

  root._onKey = () => {};
  return root;
}

// ---------- routing ----------
let current = null;
function mount(node) {
  const main = $("#main");
  main.replaceChildren(node);
  current = node;
  node._afterMount && node._afterMount();
}

function route() {
  const [, mode, id] = (location.hash.replace(/^#\/?/, "#/").match(/^#\/(guess|change)?\/?([\w-]*)/) || []);
  if (!mode) {
    mount(renderWelcome());
    document.title = "Complexity Trainer";
    return;
  }
  const list = problems[mode];
  let p = list.find((x) => x.id === id);
  if (!p) {
    p = list.find((x) => !solved[mode][x.id]) || list[0];
    history.replaceState(null, "", `#/${mode}/${p.id}`);
  }
  renderRail(mode, p.id);
  mount(mode === "guess" ? renderGuess(p) : renderChange(p));
  document.title = `${p.title} · Complexity Trainer`;
  window.scrollTo({ top: 0 });
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest(".CodeMirror, input, select, textarea")) return;
  current && current._onKey && current._onKey(e);
});
window.addEventListener("hashchange", route);

loadProblems().then(route).catch((err) => {
  $("#main").innerHTML = `<div class="verdict bad"><h2>Problems failed to load.</h2><p>${esc(err.message)}. Serve this folder over HTTP (see README) instead of opening the file directly.</p></div>`;
});
