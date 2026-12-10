import { guess as guessIds, change as changeIds, ladder as ladderIds } from "./problems/index.js";
import { CLASSES, byId, html as cxHtml, classify, rank, parseAnnotated, stripMarkers } from "./lib/complexity.js";

// ---------- data ----------
const problems = { guess: [], change: [] };
const guessById = new Map();
const RUNGS = ladderIds.length;

async function loadProblems() {
  const load = (dir, ids) => Promise.all(ids.map((id) => import(`./problems/${dir}/${id}.js`).then((m) => m.default)));
  [problems.guess, problems.change] = await Promise.all([load("guess", guessIds), load("change", changeIds)]);
  problems.guess.forEach((p) => guessById.set(p.id, p));
}
const rungOf = (id) => ladderIds.findIndex((r) => r.includes(id));

// ---------- persistence (per viewer, optional) ----------
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("ct2:" + key);
      return v == null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem("ct2:" + key, JSON.stringify(value)); } catch { /* storage off: fine */ }
  },
};

// Ladder state: the rung (0-based), the problem on screen, and the last problem used per rung.
const climb = Object.assign({ rung: RUNGS - 1, id: ladderIds[RUNGS - 1][0], last: {} }, store.get("climb", {}));
const saveClimb = () => store.set("climb", climb);
function pickOnRung(rung, avoid) {
  const pool = ladderIds[rung];
  const prev = climb.last[rung];
  let i = (pool.indexOf(prev) + 1) % pool.length;
  if (pool[i] === avoid && pool.length > 1) i = (i + 1) % pool.length;
  climb.last[rung] = pool[i];
  return pool[i];
}

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
const label = (id) => (byId[id] ? byId[id].label : id);
const shortLabel = (id) => label(id).replace(/^O\((.*)\)$/, "$1");
const params = new URLSearchParams(location.search);
const noMotion = params.has("pick");

// ---------- growth curves ----------
// Each class drawn over n = 1..16. Choices normalise each curve on its own, so the shape shows.
// Comparisons share one scale, so a slow class flattens next to a fast one.
const N1 = 16;
const fOf = (id) => {
  const c = byId[id];
  return (n) => (c.lf ? Math.exp(c.lf(n)) : c.f(n));
};
const LIFT = 0.08; // keep every curve off the bottom edge, so a slow class still shows
function curvePoints(id, w, h, max, samples = 40) {
  const f = fOf(id);
  const pts = [];
  for (let k = 0; k <= samples; k++) {
    const n = 1 + (k / samples) * (N1 - 1);
    let y;
    if (id === "1") y = max == null ? 0.12 : 1 / max;
    else y = f(n) / (max == null ? f(N1) : max);
    pts.push([(k / samples) * w, h - (LIFT + (1 - LIFT) * Math.min(1, y)) * h]);
  }
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
}
const choiceCurve = (id) => `<svg class="curve" viewBox="0 0 60 16" preserveAspectRatio="none" aria-hidden="true"><path d="${curvePoints(id, 60, 15, null)}"/></svg>`;
function comparePlot(dim, truth, pick) {
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const W = phone ? 166 : 216, H = phone ? 64 : 80, LW = phone ? 50 : 64;
  const same = truth === pick;
  const max = Math.max(fOf(truth)(N1), pick ? fOf(pick)(N1) : 0);
  const end = (id) => {
    const f = fOf(id);
    const y = id === "1" ? 1 / max : f(N1) / max;
    return H - (LIFT + (1 - LIFT) * Math.min(1, y)) * H;
  };
  const ty = end(truth), py = pick && !same ? end(pick) : null;
  const sep = py != null && Math.abs(ty - py) < 13 ? (ty < py ? -7 : 7) : 0;
  return `<figure class="plot">
    <figcaption>${dim} · n = 1 to ${N1}</figcaption>
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${dim}: ${label(truth)}${py != null ? ` against your ${label(pick)}` : ""}">
      <path class="truth" transform="scale(${(W - LW) / W} 1)" d="${curvePoints(truth, W, H, max)}"/>
      ${py != null ? `<path class="pick" transform="scale(${(W - LW) / W} 1)" d="${curvePoints(pick, W, H, max)}"/>` : ""}
      <text class="t" x="${W - LW + 6}" y="${Math.max(10, Math.min(H, ty + 4 + sep))}">${esc(label(truth))}</text>
      ${py != null ? `<text class="p" x="${W - LW + 6}" y="${Math.max(10, Math.min(H, py + 4 - sep))}">${esc(label(pick))}</text>` : ""}
    </svg>
  </figure>`;
}

// ---------- syntax highlighting ----------
function highlightLines(code, lang) {
  const lines = [[]];
  window.CodeMirror.runMode(code, lang === "python" ? "python" : "javascript", (text, style) => {
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (!part) return;
      const cls = style ? style.split(" ").map((s) => "tok-" + s).join(" ") : "";
      lines[lines.length - 1].push(cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part));
    });
  });
  return lines.map((l) => l.join(""));
}

// ---------- the code, and the diagnostic drawn on it ----------
// Carets copy the line's own characters (spaces kept), so they wrap exactly where the line wraps.
const caretsFor = (code, ch) => code.replace(/\S/g, ch);
// A note is about cost when it opens a loop bracket or states a growth term; other notes are context.
const isCostly = (note, opensLoop) => opensLoop || /O\(|×|²|³|\bn\s*[×x*]\s*n\b|log₂? n|each level|copies n|\bn elements/.test(note);
function renderCode(src, lang, reveal) {
  const { lines, brackets } = parseAnnotated(src);
  const hl = highlightLines(lines.map((l) => l.code).join("\n"), lang);
  const mult = Object.fromEntries(brackets.map((b) => [b.from, b.label]));
  const el = h(`<div class="code${reveal === "miss" ? " miss" : ""}"></div>`);
  let k = 0;
  lines.forEach((l, i) => {
    const ind = l.code.match(/^ */)[0].length;
    el.append(h(`<div class="row" style="--ind:${ind}"><span class="no">${i + 1}</span><span class="src">${hl[i] || " "}</span></div>`));
    if (reveal && l.note) {
      const m = mult[i] ? `<span class="mult">×${esc(mult[i])}</span>` : "";
      const tone = isCostly(l.note, !!mult[i]) ? "cost" : "ctx";
      if (l.code.trim()) el.append(h(`<div class="row mark ${tone}" style="--ind:${ind};--k:${k}" aria-hidden="true"><span class="no"></span><span class="src">${caretsFor(l.code, tone === "cost" ? "^" : "-")}</span></div>`));
      el.append(h(`<div class="lab ${tone}" style="--ind:${ind};--k:${k}"><span></span><p>${m}${esc(l.note)}</p></div>`));
      k++;
    }
  });
  el.dataset.cols = Math.max(...lines.map((l) => l.code.length), 20);
  el.dataset.rows = lines.length;
  el.dataset.notes = k;
  return el;
}

let chRatio = 0;
function measureCh() {
  const probe = h(`<span style="position:absolute;visibility:hidden;font-size:100px;white-space:pre;font-family:'Geist Mono',ui-monospace,monospace">0000000000</span>`);
  document.body.append(probe);
  chRatio = probe.getBoundingClientRect().width / 1000 || 0.6;
  probe.remove();
}
// Scale the code to the stage: as large as the width allows, never above 30px, never
// below a floor. Under the floor it wraps with a hanging indent instead of overflowing.
function fitCode(codeEl, stage) {
  if (!codeEl || !stage) return;
  if (!chRatio) measureCh();
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const avail = codeEl.parentElement.clientWidth;
  const cols = +codeEl.dataset.cols + 3.5;
  let fs = avail / (cols * chRatio);
  const rows = +codeEl.dataset.rows;
  const height = stage.clientHeight - 150;
  if (height > 120) fs = Math.min(fs, height / (rows * 1.7));
  // Same size before and after an answer; the stage scrolls when the diagnostic is long.
  fs = Math.max(phone ? 12 : Math.min(20, avail / (cols * chRatio)), Math.min(phone ? 17 : 30, fs));
  codeEl.style.setProperty("--fs", fs.toFixed(1) + "px");
}
let fitters = [];
window.addEventListener("resize", () => fitters.forEach((f) => f()));

// ---------- status line ----------
function renderStatus({ path, rung, mark, lang, onLang }) {
  document.querySelectorAll(".paths a").forEach((a) => {
    if (a.dataset.path === path) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const end = $("#status-end");
  end.innerHTML = "";
  if (onLang) {
    const seg = h(`<div class="seg" role="group" aria-label="Language"><button type="button" data-lang="js">JS</button><button type="button" data-lang="python">Python</button></div>`);
    seg.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
      b.onclick = () => onLang(b.dataset.lang);
    });
    end.append(seg);
  }
  if (rung != null) {
    const segs = ladderIds.map((_, i) => {
      let c = i < rung ? "done" : i === rung ? "now" : "";
      if (mark && mark.at === i) c = mark.kind;
      return `<span class="${c}"></span>`;
    }).join("");
    end.append(h(`<div class="ladder" role="img" aria-label="Rung ${rung + 1} of ${RUNGS}">${segs}</div>`));
    end.append(h(`<span class="rung"><span class="rw">rung </span>${rung + 1}/${RUNGS}</span>`));
  }
}

// ---------- ladder drill ----------
function renderLadder(p, rung) {
  let lang = store.get("lang", "js");
  if (!p.code[lang]) lang = "js";
  const pick = { time: null, space: null };
  let checked = false;
  let result = null;

  const root = h(`<div class="screen">
    <section class="stage" aria-label="Function">
      <div class="stage-inner">
        <div class="title-row"><p class="title"><b>${esc(p.title)}</b> · ${esc(p.difficulty)} · <i>${esc(p.n)}</i></p>
        <div class="seg lang-inline" role="group" aria-label="Language"><button type="button" data-lang="js">JS</button><button type="button" data-lang="python">Py</button></div></div>
        <div class="code-slot"></div>
        <div class="diag-slot" aria-live="polite"></div>
      </div>
    </section>
    <aside class="rail" aria-label="Your answer">
      <div class="verdict-slot"></div>
      <div class="group"><h2 id="q-time"><span>time</span><span>how the work grows</span></h2><div class="choices" role="group" aria-labelledby="q-time" data-q="time"></div></div>
      <div class="group"><h2 id="q-space"><span>space</span><span>extra memory, output included</span></h2><div class="choices" role="group" aria-labelledby="q-space" data-q="space"></div></div>
      <p class="graded"></p>
      <button class="btn" type="button" data-act="check" disabled>Check <span class="kbd">enter</span></button>
      <p class="hint">pick one time and one space class</p>
    </aside>
  </div>`);

  const stage = $(".stage", root);
  const slot = $(".code-slot", root);
  let codeEl;
  const draw = () => {
    codeEl = renderCode(p.code[lang], lang, checked ? (result.both ? "hit" : "miss") : null);
    slot.replaceChildren(codeEl);
    fit();
  };
  const fit = () => fitCode(codeEl, stage);
  fitters = [fit];
  root._afterMount = () => { measureCh(); fit(); document.fonts && document.fonts.ready.then(() => { measureCh(); fit(); }); };

  const status = () => renderStatus({
    path: "ladder",
    rung: checked ? result.next : rung,
    mark: checked ? { at: rung, kind: result.both ? "up" : "fail" } : null,
    lang,
    onLang: (l) => { lang = l; store.set("lang", l); draw(); status(); $(".lang-inline", root)?.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l)); },
  });
  status();
  draw();
  const inline = $(".lang-inline", root);
  const syncInline = () => inline.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  inline.querySelectorAll("button").forEach((b) => { b.onclick = () => { lang = b.dataset.lang; store.set("lang", lang); draw(); status(); syncInline(); }; });
  syncInline();

  const btn = $('[data-act="check"]', root);
  const hint = $(".hint", root);
  for (const q of ["time", "space"]) {
    const box = $(`[data-q="${q}"]`, root);
    for (const c of CLASSES) {
      const b = h(`<button type="button" class="choice" aria-pressed="false" data-id="${c.id}" aria-label="${esc(c.label)}">${choiceCurve(c.id)}<span class="full">${c.html}</span><span class="short">${c.html.replace(/^O\((.*)\)$/, "$1")}</span></button>`);
      b.onclick = () => {
        if (checked) return;
        pick[q] = c.id;
        box.querySelectorAll(".choice").forEach((x) => x.setAttribute("aria-pressed", x === b));
        btn.disabled = !(pick.time && pick.space);
        hint.textContent = pick.time && pick.space ? "" : pick.time ? "now pick a space class" : pick.space ? "now pick a time class" : "pick one time and one space class";
      };
      box.append(b);
    }
  }

  function check() {
    if (checked || !(pick.time && pick.space)) return;
    const ok = { time: pick.time === p.time, space: pick.space === p.space };
    const both = ok.time && ok.space;
    const top = rung === RUNGS - 1;
    const next = both ? Math.min(rung + 1, RUNGS - 1) : 0;
    result = { ok, both, next, cleared: both && top };
    checked = true;
    climb.rung = next;
    climb.id = pickOnRung(next, p.id);
    saveClimb();

    root.classList.add("checked");
    for (const q of ["time", "space"]) {
      $(`[data-q="${q}"]`, root).querySelectorAll(".choice").forEach((b) => {
        b.disabled = true;
        b.setAttribute("aria-pressed", "false");
        if (b.dataset.id === p[q]) b.classList.add("is-correct");
        else if (b.dataset.id === pick[q]) b.classList.add("is-wrong");
      });
    }
    if (!noMotion) stage.classList.add("revealing");
    draw();

    const line = (q) => ok[q]
      ? `<p><span class="k ok">ok:</span> ${q} is ${cxHtml(p[q])}</p>`
      : `<p><span class="k e">error:</span> ${q} is ${cxHtml(p[q])}, not ${cxHtml(pick[q])}</p>`;
    const nextP = guessById.get(climb.id);
    const help = result.cleared
      ? `you cleared rung ${RUNGS}. Continue for another hard one, or open the <a href="#/change">change drill</a>.`
      : both ? `up to rung ${next + 1}/${RUNGS}, <b>${esc(nextP.title)}</b>.`
      : top ? `back to rung 1/${RUNGS}, <b>${esc(nextP.title)}</b>. Climb to ${RUNGS} to try a hard one again.`
      : `back to rung 1/${RUNGS}, <b>${esc(nextP.title)}</b>.`;
    const diag = h(`<div class="diag" style="--k:${codeEl.dataset.notes}">
      ${line("time")}${line("space")}
      <p class="sub"><span class="n">= note:</span> ${esc(p.summary)}</p>
      <div class="plots">${comparePlot("time", p.time, ok.time ? null : pick.time)}${comparePlot("space", p.space, ok.space ? null : pick.space)}</div>
      <p><span class="k h">help:</span> ${help}</p>
    </div>`);
    $(".diag-slot", root).replaceChildren(diag);
    fit();

    const head = both ? (result.cleared ? "Cleared the top rung." : "Both right. Up one rung.") : ok.time ? "Space missed. Back to rung 1." : ok.space ? "Time missed. Back to rung 1." : "Missed. Back to rung 1.";
    $(".verdict-slot", root).replaceChildren(h(`<p class="verdict ${both ? "hit" : "miss"}" role="status">${head}</p>`));
    const g = (q) => ok[q] ? `${q} <b class="ok">${esc(label(p[q]))}</b>` : `${q} <b class="e">${esc(label(pick[q]))}</b> → <b class="ok">${esc(label(p[q]))}</b>`;
    $(".graded", root).innerHTML = `${g("time")} · ${g("space")}<br>next: <b class="nx">${esc(nextP.title)}</b>, rung ${next + 1}/${RUNGS}`;
    const cont = h(`<a class="btn" href="#/" data-act="continue">${both ? `Up to rung ${next + 1}` : "Climb from rung 1"} <span class="kbd">enter</span></a>`);
    if (result.cleared) cont.innerHTML = `Another hard one <span class="kbd">enter</span>`;
    cont.onclick = (e) => { e.preventDefault(); goLadder(); };
    btn.replaceWith(cont);
    hint.textContent = "";
    status();
    cont.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 760px)").matches) stage.scrollTop = 0;
  }
  btn.onclick = check;
  root._onKey = (e) => {
    // Enter checks even while a choice has focus; other buttons and links keep their own Enter.
    if (e.key !== "Enter" || (e.target.closest("a, button") && !e.target.closest(".choice"))) return;
    e.preventDefault();
    if (!checked) check(); else goLadder();
  };

  // Deep link for screenshots and sharing a state: ?pick=n2,n2 answers on load.
  const pre = params.get("pick");
  if (pre) {
    const [t, s] = pre.split(",");
    root._afterMount = ((orig) => () => {
      orig();
      $(`[data-q="time"] [data-id="${t}"]`, root)?.click();
      $(`[data-q="space"] [data-id="${s}"]`, root)?.click();
      check();
      fit();
    })(root._afterMount);
  }
  return root;
}

function goLadder() {
  if (location.search) history.replaceState(null, "", location.pathname + "#/");
  if (location.hash === "#/" || location.hash === "") route();
  else location.hash = "#/";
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

// ---------- growth chart (change drill) ----------
function chart(mine, start) {
  const W = 420, H = 190, P = { l: 44, r: 64, t: 10, b: 26 };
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
  const line = (pts, cls) => pts.length ? `<polyline class="${cls}" points="${pts.map((s) => `${X(s.n).toFixed(1)},${Y(s.ops).toFixed(1)}`).join(" ")}"/>` + pts.map((s) => `<circle class="${cls}-pt" cx="${X(s.n).toFixed(1)}" cy="${Y(s.ops).toFixed(1)}" r="2.4"/>`).join("") : "";
  const uniqN = [...new Set(xs)].sort((a, b) => a - b);
  const yt = [Math.min(...ys), Math.sqrt(Math.min(...ys) * Math.max(...ys)), Math.max(...ys)];
  const endLabel = (pts, cls, text) => {
    if (!pts.length) return "";
    const p = pts[pts.length - 1];
    return `<text class="lbl ${cls}" x="${X(p.n) + 8}" y="${Y(p.ops) + 4}">${text}</text>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Operations against input size, log scale">
    ${yt.map((v) => `<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/>
    ${uniqN.map((n) => `<text x="${X(n)}" y="${H - P.b + 16}" text-anchor="middle">${fmt(n)}</text>`).join("")}
    ${line(start || [], "start")}${line(mine, "yours")}
    ${endLabel(start || [], "start-l", "start")}${endLabel(mine, "yours-l", "yours")}
  </svg>`;
}

// ---------- change drill ----------
function renderChange(p) {
  const draftKey = "draft:" + p.id;
  const targets = ["time", "space"].filter((k) => p.target[k]).map((k) =>
    `<span><span class="k">${k}</span><span class="from">${cxHtml(p.from[k])}</span><span class="arrow">to</span>${cxHtml(p.target[k])}</span>`).join("");
  const options = ["easy", "medium", "hard"].map((d) => {
    const group = problems.change.filter((x) => x.difficulty === d);
    return group.length ? `<optgroup label="${d}">${group.map((x) => `<option value="${x.id}"${x.id === p.id ? " selected" : ""}>${esc(x.title)}</option>`).join("")}</optgroup>` : "";
  }).join("");

  const root = h(`<div class="screen">
    <section class="stage" aria-label="Rewrite">
      <div class="stage-inner">
        <p class="title"><b>${esc(p.title)}</b> · ${esc(p.difficulty)} · <i>${esc(p.n)}</i></p>
        <p class="task">${esc(p.task)}</p>
        <div class="targets">${targets}</div>
        <div class="editor">
          <div class="editor-bar"><span>JavaScript · keep the name <code>${esc(p.fn)}</code></span><span>now ${esc(label(p.from.time))} time, ${esc(label(p.from.space))} space</span></div>
          <div class="cm"></div>
        </div>
        <div class="results" aria-live="polite">
          <p class="empty">Check runs your function against ${p.tests.length} tests, then at ${p.sizes.length} input sizes from n = ${p.sizes[0].toLocaleString()} to ${p.sizes[p.sizes.length - 1].toLocaleString()}. Loop passes, calls and allocations are counted, and the growth curve gives the class.</p>
        </div>
        <div class="reference-slot"></div>
      </div>
    </section>
    <aside class="rail change-rail" aria-label="Change drill">
      <div class="picker"><label for="change-pick">problem</label><select id="change-pick">${options}</select></div>
      <div class="actions-col">
        <button class="btn" type="button" data-act="run">Check my code <span class="kbd">⌘ enter</span></button>
        <button class="btn quiet" type="button" data-act="reset">Reset</button>
        <button class="btn quiet" type="button" data-act="ref">Reference</button>
      </div>
    </aside>
  </div>`);

  renderStatus({ path: "change" });
  fitters = [];
  $("#change-pick", root).onchange = (e) => { location.hash = `#/change/${e.target.value}`; };

  const phone = window.matchMedia("(max-width: 760px)").matches;
  const cm = window.CodeMirror($(".cm", root), {
    value: store.get(draftKey, p.start),
    mode: "javascript",
    lineNumbers: true,
    lineWrapping: true,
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
  // Hanging indent: wrapped parts start two columns past the line's own indent.
  cm.on("renderLine", (c, line, elt) => {
    const off = (window.CodeMirror.countColumn(line.text, null, c.getOption("tabSize")) + 2) * c.defaultCharWidth();
    elt.style.textIndent = -off + "px";
    elt.style.paddingLeft = 4 + off + "px";
  });
  root._afterMount = () => { cm.refresh(); document.fonts && document.fonts.ready.then(() => cm.refresh()); };

  $('[data-act="reset"]', root).onclick = () => { cm.setValue(p.start); cm.focus(); };
  const showReference = () => {
    const slot = $(".reference-slot", root);
    if (slot.firstChild) { slot.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const sec = h(`<div class="reference"><h2>Reference solution</h2><p>${esc(p.explanation)}</p></div>`);
    const code = renderCode(p.reference, "js", "hit");
    code.style.setProperty("--fs", phone ? "12.5px" : "17px");
    sec.append(code);
    slot.append(sec);
    const b = $('[data-act="ref"]', root);
    b.disabled = true;
    b.textContent = "Shown below";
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
    results.innerHTML = `<div class="diag"><p><span class="k n">checking:</span> <span data-status>running tests</span></p><div class="progress"><span></span></div></div>`;
    const bar = $(".progress span", results);
    const st = $("[data-status]", results);
    const tick = (ev) => {
      if (ev.type !== "size") return;
      done++;
      bar.style.width = Math.min(100, (done / total) * 100) + "%";
      st.textContent = `measuring at n = ${ev.n.toLocaleString()}`;
    };
    const job = (code) => ({
      code, fnName: p.fn, refCode: stripMarkers(p.reference), tests: p.tests,
      genSrc: p.gen.toString(), sizes: p.sizes, compare: p.compare, budgetMs: 8000,
    });
    if (!baselines.has(p.id)) {
      st.textContent = "measuring the starting code";
      baselines.set(p.id, summarise(await runInWorker(job(p.start), tick, 20000)));
    }
    const mine = summarise(await runInWorker(job(cm.getValue()), tick, 15000));
    running = false;
    runBtn.disabled = false;
    showResults(mine, baselines.get(p.id));
  }
  runBtn.onclick = run;

  function showResults(r, base) {
    const passed = r.tests.filter((t) => t.pass).length;
    const testsOk = r.tests.length > 0 && passed === r.tests.length;
    const compileErr = r.error && r.error.stage === "compile";
    const wrongAt = r.sizes.find((s) => !s.correct);
    const measured = r.sizes.length >= 3;
    const correct = testsOk && !wrongAt && !r.error && !r.timedOut;
    const out = [];
    const E = (t) => `<p><span class="k e">error:</span> ${t}</p>`;
    const OK = (t) => `<p><span class="k ok">ok:</span> ${t}</p>`;
    const N = (t) => `<p class="sub"><span class="n">= note:</span> ${t}</p>`;
    const H = (t) => `<p class="sub"><span class="n">= help:</span> ${t}</p>`;
    if (compileErr) {
      out.push(E("the code does not compile"), N(`<code>${esc(r.error.message)}</code>`));
    } else {
      out.push(testsOk ? OK(`${passed} of ${r.tests.length} tests pass`) : E(`${r.tests.length - passed} of ${r.tests.length} tests fail`));
      const fails = r.tests.filter((t) => !t.pass);
      if (fails.length) out.push(`<ul class="tests">${fails.map((t) => `<li class="fail"><code>${esc(p.fn)}(${esc(t.input.slice(1, -1))})</code> expected <code>${esc(t.expected)}</code>, got <code class="got">${esc(t.got)}</code></li>`).join("")}</ul>`);
      if (testsOk) {
        if (wrongAt) out.push(E(`large inputs differ from the reference`), N(`at n = ${wrongAt.n.toLocaleString()} you returned <code>${esc(wrongAt.got)}</code>, expected <code>${esc(wrongAt.expected)}</code>`));
        else if (r.timedOut) out.push(E("stopped after 15 s"), N(`${r.lastN ? `the last finished size was n = ${r.lastN.toLocaleString()}. ` : ""}The code is too slow or never ends.`));
        else if (r.error) out.push(E(esc(r.error.message)));
        else out.push(OK("large inputs match the reference"));
      }
    }
    const goals = { time: true, space: true };
    if (testsOk && measured) {
      for (const k of ["time", "space"]) {
        const got = r[k];
        const target = p.target[k];
        if (target) {
          const ok = rank(got) <= rank(target);
          goals[k] = ok;
          if (ok) out.push(OK(`${k} is ${cxHtml(got)}, target ${cxHtml(target)} met`));
          else out.push(E(`${k} is ${cxHtml(got)}, target ${cxHtml(target)}`), H(k === "time" ? "look for a loop, or a call like includes or indexOf, that runs once per element" : "look for arrays, strings or sets that grow with n, and for deep recursion"));
        } else {
          const worse = rank(got) > rank(p.from[k]);
          out.push(`<p><span class="k n">note:</span> ${k} is ${cxHtml(got)}, no target${worse ? `. It was ${cxHtml(p.from[k])}: you traded ${k} for speed, which is often the point` : ""}</p>`);
        }
      }
      if (r.wall && r.wall !== r.time && Math.abs(rank(r.wall) - rank(r.time)) >= 2) {
        out.push(`<p><span class="k n">note:</span> wall clock looks like ${cxHtml(r.wall)}. Browser timing is noisy; the verdict uses counted operations.</p>`);
      }
    } else if (testsOk && r.timedOut) goals.time = false;
    const success = correct && measured && goals.time && goals.space;
    out.push(success ? `<p><span class="k h">help:</span> target met. The reference is below. Pick another problem, or go back to the <a href="#/">ladder</a>.</p>` : "");
    const sizes = r.sizes;
    results.innerHTML = `<div class="diag">${out.join("")}
      ${sizes.length ? `<div class="growth">${chart(sizes, base && base.sizes)}
        <table class="growth-table"><thead><tr><th>n</th><th>ops</th><th>allocs</th><th>depth</th><th>ms</th></tr></thead>
        <tbody>${sizes.map((s) => `<tr class="${s.correct ? "" : "bad"}"><td>${s.n.toLocaleString()}</td><td>${s.ops.toLocaleString()}</td><td>${s.allocs.toLocaleString()}</td><td>${s.maxDepth}</td><td>${s.ms < 0.1 ? "<0.1" : s.ms.toFixed(1)}</td></tr>`).join("")}</tbody></table>
        <p class="sub"><span class="n">= note:</span> solid line is your code, dashed is the starting code, ${esc(label(p.from.time))}. Log scale.</p>
      </div>` : ""}
    </div>`;
    if (success) showReference();
    else results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  root._onKey = () => {};
  return root;
}

// ---------- routing ----------
let current = null;
function mount(node) {
  $("#main").replaceChildren(node);
  current = node;
  node._afterMount && node._afterMount();
}

function route() {
  const m = location.hash.match(/^#\/(guess|change)?\/?([\w-]*)/) || [];
  const [, mode, id] = m;
  if (mode === "change") {
    let p = problems.change.find((x) => x.id === id);
    if (!p) {
      p = problems.change[0];
      history.replaceState(null, "", location.pathname + location.search + `#/change/${p.id}`);
    }
    mount(renderChange(p));
    document.title = `${p.title} · change drill · Complexity Trainer`;
    return;
  }
  if (mode === "guess" && guessById.has(id)) {
    climb.rung = rungOf(id);
    climb.id = id;
    climb.last[climb.rung] = id;
    saveClimb();
  }
  if (!guessById.has(climb.id) || rungOf(climb.id) !== climb.rung) climb.id = pickOnRung(climb.rung);
  const p = guessById.get(climb.id);
  mount(renderLadder(p, climb.rung));
  document.title = `${p.title} · rung ${climb.rung + 1}/${RUNGS} · Complexity Trainer`;
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest(".CodeMirror, input, select, textarea")) return;
  current && current._onKey && current._onKey(e);
});
window.addEventListener("hashchange", route);

loadProblems().then(route).catch((err) => {
  $("#main").innerHTML = `<div class="stage"><div class="diag"><p><span class="k e">error:</span> problems failed to load: ${esc(err.message)}</p><p class="sub"><span class="n">= help:</span> serve this folder over HTTP (see README) instead of opening the file directly.</p></div></div>`;
});
