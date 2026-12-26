import { guess as guessIds, change as changeIds, ladder as ladderIds, daily as dailyIds, DAILY_START } from "./problems/index.js";
import { CLASSES, byId, html as cxHtml, classify, rank, parseAnnotated, stripMarkers, N1, fOf, LIFT, curvePoints, caretsFor, isCostly } from "./lib/complexity.js";

// ---------- optional modules ----------
// Nothing optional is a static import: a content blocker that drops one file must not stop the
// app from rendering. Product events and the account corner load with import() and fail silently.
// Calls made before lib/relay.js arrives wait in a queue. If it never arrives, they go nowhere.
let relay = null;
const relayQueue = [];
const relayCall = (name, ...args) => {
  if (relay) { try { relay[name](...args); } catch { /* events never break the page */ } }
  else if (relayQueue.length < 200) relayQueue.push([name, args]);
};
const track = (...a) => relayCall("track", ...a);
const pageview = () => relayCall("pageview");
const identify = (me) => relayCall("identify", me);
function loadRelay() {
  import("./lib/relay.js").then((m) => {
    relay = m;
    relayQueue.splice(0).forEach(([name, args]) => relayCall(name, ...args));
  }).catch(() => { relayQueue.length = 0; });
}

// Milliseconds since start, counting only time the tab was visible. The think time is app logic,
// so it lives here and not in lib/relay.js.
function activeClock() {
  const start = performance.now();
  let active = 0;
  let since = document.visibilityState === "visible" ? start : null;
  const onVis = () => {
    const now = performance.now();
    if (document.visibilityState === "visible") since = now;
    else if (since != null) { active += now - since; since = null; }
  };
  document.addEventListener("visibilitychange", onVis);
  return {
    total: () => Math.round(performance.now() - start),
    active: () => Math.round(active + (since != null ? performance.now() - since : 0)),
    stop: () => document.removeEventListener("visibilitychange", onVis),
  };
}

// The account module: without it the viewer is signed out and the corner stays empty.
const accountModule = import("./lib/account.js").catch(() => null);
const fetchMe = () => accountModule.then((m) => (m ? m.fetchMe() : { available: false, login: null })).catch(() => ({ available: false, login: null }));
const renderAccount = (...a) => accountModule.then((m) => { try { m && m.renderAccount(...a); } catch { /* corner stays empty */ } });

// ---------- data ----------
// Problems load on demand: the ladder needs one file to paint, the rest load when the browser is idle.
const problems = { change: [] };
const guessById = new Map();
const RUNGS = ladderIds.length;
const loaded = new Map();
function loadOne(dir, id) {
  const key = dir + "/" + id;
  if (!loaded.has(key)) {
    loaded.set(key, import(`./problems/${dir}/${id}.js`).then((m) => {
      if (dir === "guess") guessById.set(id, m.default);
      return m.default;
    }));
  }
  return loaded.get(key);
}
const loadAll = (dir, ids) => Promise.all(ids.map((id) => loadOne(dir, id)));
const whenIdle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));

// CodeMirror loads after the first paint. The ladder shows plain code at once and dims the
// keywords when the highlighter arrives; the rewrite drill waits for the editor.
const script = (src) => new Promise((ok, fail) => {
  const s = document.createElement("script");
  s.src = src;
  s.onload = ok;
  s.onerror = () => fail(new Error(`${src} failed to load`));
  document.head.append(s);
});
let codeMirror = null;
function loadCodeMirror() {
  if (!codeMirror) {
    const cm = "vendor/codemirror/";
    codeMirror = script(cm + "codemirror.min.js").then(() => Promise.all(["javascript", "python", "runmode"].map((f) => script(cm + f + ".min.js"))));
  }
  return codeMirror;
}
// The languages of the guess problems. A mode with a file loads only when that language shows.
const LANGS = [
  { id: "js", label: "JS", short: "JS", mode: "javascript" },
  { id: "python", label: "Python", short: "Py", mode: "python" },
  { id: "c", label: "C", short: "C", mode: "text/x-csrc", file: "clike" },
];
const langOf = (id) => LANGS.find((l) => l.id === id) || LANGS[0];
const langSeg = (cls, key) => `<div class="seg${cls}" role="group" aria-label="Language">${LANGS.map((l) => `<button type="button" data-lang="${l.id}">${l[key]}</button>`).join("")}</div>`;
const modeFiles = new Map();
function loadMode(lang) {
  const { file } = langOf(lang);
  return loadCodeMirror().then(() => {
    if (!file) return;
    if (!modeFiles.has(file)) modeFiles.set(file, script(`vendor/codemirror/${file}.min.js`));
    return modeFiles.get(file);
  });
}
const modeReady = (lang) => !!(window.CodeMirror && window.CodeMirror.runMode && (!langOf(lang).file || window.CodeMirror.mimeModes[langOf(lang).mode]));
// The rewrite drill's editor add-ons and stylesheet load only when the drill opens.
let editorAssets = null;
function loadEditorAssets() {
  if (editorAssets) return editorAssets;
  const css = new Promise((ok) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "vendor/codemirror/codemirror.min.css";
    l.onload = l.onerror = ok;
    document.head.prepend(l);
  });
  editorAssets = Promise.all([css, loadCodeMirror().then(() => Promise.all([script("vendor/codemirror/matchbrackets.min.js"), script("vendor/codemirror/closebrackets.min.js")]))]);
  return editorAssets;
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

// Ladder state: the rung (0-based), the problem on screen, the last problem used per rung, and
// whether this viewer has answered the opener. A first visit opens on one hard function with no
// ladder on screen; the ladder then starts at rung 1. A saved climb from before the opener counts
// as opened.
const OPENER = ladderIds[RUNGS - 1][0];
const saved = store.get("climb", null);
const climb = Object.assign({ rung: 0, id: ladderIds[0][0], last: {}, opened: false }, saved, saved && saved.opened === undefined ? { opened: true } : {});
// openerResult: "hit" or "miss" for the first answer to the opener. best: how far up the ladder
// this viewer got (the highest step reached, or RUNGS after clearing the hardest problem).
if (climb.best == null) climb.best = climb.rung;
const saveClimb = () => store.set("climb", climb);

// ---------- account (optional) ----------
// On bigohno.dev the Worker answers /api/me. A signed-in viewer's progress goes to their public
// result page at /u/<login>. A plain static server has no /api: the sign-in action stays hidden.
// The account corner at the bottom left shows the same state on every view.
const account = { available: false, login: null };
const accountReady = fetchMe().then((me) => {
  Object.assign(account, me);
  identify(me);
  const el = $("#account");
  renderAccount(el, me, signInHref()).then(() => {
    // The sign-in link carries the progress at the moment of the click.
    const link = el && el.querySelector(".acct-in");
    if (link) link.addEventListener("click", () => { link.href = signInHref(); });
    if (!me.available) fitters.forEach((f) => f());
  });
});
const progress = () => ({ opener: climb.openerResult || null, height: climb.best || 0 });
function pushProgress() {
  if (!account.login) return;
  fetch("/api/progress", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(progress()) }).catch(() => {});
}
accountReady.then(pushProgress);
function pickOnRung(rung, avoid) {
  const pool = ladderIds[rung];
  const prev = climb.last[rung];
  let i = (pool.indexOf(prev) + 1) % pool.length;
  if (pool[i] === avoid && pool.length > 1) i = (i + 1) % pool.length;
  climb.last[rung] = pool[i];
  return pool[i];
}

// ---------- daily function ----------
// One problem per local calendar day, the same for every visitor. The answer stays for the day,
// so a reload shows the result again and the share line stays the same.
const dayNumber = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
const DAILY_DAY0 = Date.parse(DAILY_START + "T00:00:00Z") / 864e5;
const dailyNo = () => Math.max(1, dayNumber(new Date()) - DAILY_DAY0 + 1);
const dailyId = (no) => dailyIds[(no - 1) % dailyIds.length];
const untilTomorrow = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n; };
const hoursMinutes = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`; };
const seconds = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))}s` : `${Math.floor(ms / 60000)}m ${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")}s`);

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
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollBehavior = () => (reducedMotion() ? "auto" : "smooth");
const isPhone = () => window.matchMedia("(max-width: 760px)").matches;
// The account corner is fixed over the bottom of the screen; the code fits above it.
const acctHeight = () => document.getElementById("account")?.offsetHeight || 0;

// ---------- growth curves ----------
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
  if (!modeReady(lang)) return code.split("\n").map(esc);
  const lines = [[]];
  window.CodeMirror.runMode(code, langOf(lang).mode, (text, style) => {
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
function renderCode(src, lang, reveal) {
  const { lines, brackets } = parseAnnotated(src);
  const hl = highlightLines(lines.map((l) => l.code).join("\n"), lang);
  const mult = Object.fromEntries(brackets.map((b) => [b.from, b.label]));
  const el = h(`<div class="code${reveal === "miss" ? " miss" : ""}"></div>`);
  let k = 0;
  lines.forEach((l, i) => {
    const ind = l.code.match(/^ */)[0].length;
    // A note on an empty last line (Python has no closing brace) is about the whole function:
    // print it under the last line instead of a numbered blank row.
    const trailing = !l.code.trim() && i === lines.length - 1;
    if (!trailing) el.append(h(`<div class="row" style="--ind:${ind}"><span class="no">${i + 1}</span><span class="src">${hl[i] || " "}</span></div>`));
    else if (!reveal) return;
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
// The document scrolls, so the height comes from the viewport less the status line and, on a
// phone, the bottom sheet (measured before the answer, so the size does not change after it).
function fitCode(codeEl, reserve = 0) {
  if (!codeEl) return;
  if (!chRatio) measureCh();
  const phone = isPhone();
  const avail = codeEl.parentElement.clientWidth;
  const cols = +codeEl.dataset.cols + 3.5;
  let fs = avail / (cols * chRatio);
  const rows = +codeEl.dataset.rows;
  const height = window.innerHeight - $(".status").offsetHeight - acctHeight() - reserve - 150;
  if (height > 120) fs = Math.min(fs, height / (rows * 1.7));
  // Same size before and after an answer; the stage scrolls when the diagnostic is long.
  fs = Math.max(phone ? 12 : Math.min(20, avail / (cols * chRatio)), Math.min(phone ? 17 : 30, fs));
  codeEl.style.setProperty("--fs", fs.toFixed(1) + "px");
}
let fitters = [];
window.addEventListener("resize", () => fitters.forEach((f) => f()));

// ---------- status line ----------
function renderStatus({ path, rung, mark, lang, onLang, note }) {
  document.querySelectorAll(".paths a").forEach((a) => {
    if (a.dataset.path === path) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const end = $("#status-end");
  const focusedLang = end.contains(document.activeElement) ? document.activeElement.dataset.lang : null;
  end.innerHTML = "";
  if (note) end.append(h(`<span class="lang-note">${esc(note)}</span>`));
  if (onLang) {
    const seg = h(langSeg("", "label"));
    seg.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
      b.onclick = () => onLang(b.dataset.lang);
    });
    end.append(seg);
    if (focusedLang) seg.querySelector(`[data-lang="${focusedLang}"]`)?.focus();
  }
  if (rung != null) {
    const segs = ladderIds.map((_, i) => {
      let c = i < rung ? "done" : i === rung ? "now" : "";
      if (mark && mark.at === i) c = mark.kind;
      return `<span class="${c}"></span>`;
    }).join("");
    end.append(h(`<div class="ladder" role="img" aria-label="Progress">${segs}</div>`));
  }
}

// ---------- ladder drill ----------
// One screen serves two modes. "ladder": a problem on the current rung, with the ladder in the
// status line. "solo": one problem with no ladder on screen: the opener on a first visit, or a
// shared problem link. A solo answer never moves a returning viewer's climb.
let focusOnMount = false;
function renderLadder(p, rung, mode = "ladder") {
  // "daily" is a solo screen for the problem of the day. Its answer is saved for the day.
  const daily = mode === "daily";
  const solo = mode === "solo" || daily;
  const opener = solo && !daily && !climb.opened;
  const no = daily ? dailyNo() : null;
  const savedDay = daily ? store.get("daily", null) : null;
  const replay = savedDay && savedDay.no === no && savedDay.id === p.id ? savedDay : null;
  const t = replay ? () => {} : track;
  let lang = store.get("lang", "js");
  if (!p.code[lang]) lang = "js";
  const pick = { time: null, space: null };
  let checked = false;
  let result = null;
  let armedAt = 0;
  let railH = 0;
  let clock = null;
  let firstPicked = false;
  let attempts = 0;
  const shownProps = () => ({ problem_id: p.id, mode: opener ? "opener" : daily ? "daily" : solo ? "shared" : "ladder", language: lang, difficulty: p.difficulty, ladder_step: solo ? null : rung + 1, is_opener: opener });

  const root = h(`<div class="screen${solo ? " solo" : ""}">
    <section class="stage" aria-labelledby="problem-title">
      <div class="stage-inner">
        <div class="title-row"><h1 class="title" id="problem-title" tabindex="-1">${daily ? `<span class="daily-no">daily #${no}</span> · ` : ""}<b>${esc(p.title)}</b> · ${esc(p.difficulty)} · <i>${esc(p.n)}</i></h1>
        ${langSeg(" lang-inline", "short")}</div>
        <div class="code-slot"></div>
        <div class="diag-slot" aria-live="polite"></div>
      </div>
    </section>
    <aside class="rail" aria-label="Your answer">
      <div class="verdict-slot"></div>
      <div class="group"><h2 id="q-time"><span>time</span></h2><div class="choices" role="group" aria-labelledby="q-time" data-q="time"></div></div>
      <div class="group"><h2 id="q-space"><span>space</span></h2><div class="choices" role="group" aria-labelledby="q-space" data-q="space"></div></div>
      <p class="graded"></p>
      <button class="btn" type="button" data-act="check" disabled>Check <span class="kbd">enter</span></button>
      <p class="hint">pick one time and one space class</p>
      <p class="hint kbd-hint">keys: 1–9 pick, arrows move, enter checks</p>
    </aside>
  </div>`);

  const stage = $(".stage", root);
  const rail = $(".rail", root);
  const slot = $(".code-slot", root);
  let codeEl;
  // ---- the "more below" strip ----
  let more = null;
  let seen = null;
  function placeMore() {
    if (!more) return;
    const sh = sheetSticky() ? rail.offsetHeight : 0;
    more.style.setProperty("--sheet-h", sh + "px");
    // Tuck the strip a few pixels under the sheet so sub-pixel rounding never leaves a gap.
    more.style.setProperty("--tuck", sh ? "6px" : "0px");
    if (seen) seen.disconnect();
    const target = $(".diag .help-line", root);
    if (!target || !("IntersectionObserver" in window)) return;
    seen = new IntersectionObserver(([e]) => more.classList.toggle("gone", e.isIntersecting), { rootMargin: `0px 0px -${sh + acctHeight() + 8}px 0px` });
    seen.observe(target);
  }

  const sheetSticky = () => isPhone() && getComputedStyle(rail).position === "sticky";
  const reserve = () => {
    if (!checked) railH = sheetSticky() ? rail.offsetHeight : 0;
    return railH;
  };
  const draw = () => {
    codeEl = renderCode(p.code[lang], lang, checked ? (result.both ? "hit" : "miss") : null);
    slot.replaceChildren(codeEl);
    fit();
  };
  const fit = () => { fitCode(codeEl, reserve()); placeMore(); };
  fitters = [fit];
  // Plain code paints first; the highlighter for this language redraws it when it arrives.
  const highlight = () => {
    if (modeReady(lang)) return;
    const want = lang;
    loadMode(want).then(() => { if (current === root && lang === want) draw(); });
  };
  root._afterMount = () => {
    clock = activeClock();
    t("problem_shown", shownProps());
    measureCh(); fit();
    document.fonts && document.fonts.ready.then(() => { measureCh(); fit(); });
    highlight();
  };

  const setLang = (l) => { if (l !== lang) track("language_changed", { from: lang, to: l, where: "ladder" }); lang = l; store.set("lang", l); draw(); status(); syncInline(); highlight(); };
  const status = () => renderStatus({
    path: daily ? "daily" : solo ? null : "ladder",
    rung: solo ? null : checked ? result.next : rung,
    mark: checked && !solo ? { at: rung, kind: result.both ? "up" : "fail" } : null,
    lang,
    onLang: setLang,
  });
  const inline = $(".lang-inline", root);
  const syncInline = () => inline.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  inline.querySelectorAll("button").forEach((b) => { b.onclick = () => setLang(b.dataset.lang); });
  status();
  draw();
  syncInline();

  // ---- choosing ----
  const btn = $('[data-act="check"]', root);
  const hint = $(".hint", root);
  const boxes = { time: $('[data-q="time"]', root), space: $('[data-q="space"]', root) };
  function choose(q, b) {
    if (checked) return;
    pick[q] = b.dataset.id;
    attempts++;
    if (!firstPicked && clock) { firstPicked = true; t("first_pick", { problem_id: p.id, ms: clock.total(), axis: q }); }
    boxes[q].querySelectorAll(".choice").forEach((x) => x.setAttribute("aria-pressed", x === b));
    btn.disabled = !(pick.time && pick.space);
    hint.textContent = pick.time && pick.space ? "" : pick.time ? "now pick a space class" : pick.space ? "now pick a time class" : "pick one time and one space class";
  }
  for (const q of ["time", "space"]) {
    for (const c of CLASSES) {
      const b = h(`<button type="button" class="choice" aria-pressed="false" data-id="${c.id}" aria-label="${esc(c.label)}">${choiceCurve(c.id)}<span class="full">${c.html}</span><span class="short">${c.html.replace(/^O\((.*)\)$/, "$1")}</span></button>`);
      b.onclick = () => choose(q, b);
      boxes[q].append(b);
    }
  }
  // After a time pick by key, focus moves on to the space group so the next key answers it.
  const focusNextGroup = (q, index) => {
    if (q === "time" && !pick.space) boxes.space.children[index].focus();
  };

  // ---- checking ----
  async function check() {
    if (checked || !(pick.time && pick.space)) return;
    const ok = { time: pick.time === p.time, space: pick.space === p.space };
    const both = ok.time && ok.space;
    const top = !solo && rung === RUNGS - 1;
    // Solo: the opener starts the ladder at rung 1; a shared link returns to the saved rung.
    // Ladder: a right answer moves up one rung, a miss moves down one, never below rung 1.
    const next = solo ? (opener ? 0 : climb.rung) : both ? Math.min(rung + 1, RUNGS - 1) : Math.max(rung - 1, 0);
    result = { ok, both, next, cleared: both && top };
    checked = true;
    armedAt = performance.now() + 700;
    const activeMs = replay ? replay.ms : clock ? clock.active() : null;
    if (daily && !replay) store.set("daily", { no, id: p.id, time: pick.time, space: pick.space, ms: activeMs });
    t("answer_checked", {
      ...shownProps(),
      ms: clock ? clock.total() : null,
      active_ms: clock ? clock.active() : null,
      time_pick: pick.time, space_pick: pick.space,
      time_correct: ok.time, space_correct: ok.space, correct: both,
      attempts,
    });
    clock && clock.stop();
    if (opener) t("opener_result", { problem_id: p.id, result: both ? "hit" : "miss", language: lang });
    if (!solo && !both && next === 0) t("ladder_reset", { problem_id: p.id, from_step: rung + 1 });
    climb.opened = true;
    if (opener) climb.openerResult = both ? "hit" : "miss";
    let newBest = false;
    if (!solo || opener) {
      climb.rung = next;
      climb.id = pickOnRung(next, p.id);
      const height = result.cleared ? RUNGS : next;
      newBest = !solo && height > climb.best;
      climb.best = Math.max(climb.best, height);
    }
    saveClimb();
    pushProgress();
    // The address bar leaves the problem link once the answer is in, so a reload does not replay it.
    if (/^\/p\//.test(location.pathname)) history.replaceState(null, "", "/");
    await Promise.all([loadOne("guess", climb.id), accountReady]); // Load the next problem before the Continue button shows.

    root.classList.add("checked");
    for (const q of ["time", "space"]) {
      boxes[q].querySelectorAll(".choice").forEach((b) => {
        b.disabled = true;
        b.setAttribute("aria-pressed", "false");
        if (b.dataset.id === p[q]) b.classList.add("is-correct");
        else if (b.dataset.id === pick[q]) b.classList.add("is-wrong");
      });
    }
    if (!noMotion && !replay) stage.classList.add("revealing");
    draw();

    const line = (q) => ok[q]
      ? `<p><span class="k ok">ok:</span> ${q} is ${cxHtml(p[q])}</p>`
      : `<p><span class="k e">error:</span> ${q} is ${cxHtml(p[q])}, not ${cxHtml(pick[q])}</p>`;
    const help = daily
      ? `next daily in ${hoursMinutes(untilTomorrow())}.`
      : opener
      ? "a right answer brings a harder one; a miss, an easier one."
      : solo ? "continue where you left off."
      : result.cleared ? `that was the hardest one. Continue for another, or open the <a href="/rewrite">rewrite drill</a>.`
      : both ? "the next one is harder."
      : next === rung ? "the next one is just as easy."
      : "the next one is easier.";
    const diag = h(`<div class="diag" tabindex="-1" style="--k:${codeEl.dataset.notes}">
      ${line("time")}${line("space")}
      <p class="sub"><span class="n">= note:</span> ${esc((p.langSummary && p.langSummary[lang]) || p.summary)}</p>
      <div class="plots">${comparePlot("time", p.time, ok.time ? null : pick.time)}${comparePlot("space", p.space, ok.space ? null : pick.space)}</div>
      <p class="help-line"><span class="k h">help:</span> ${help}</p>
    </div>`);
    $(".diag-slot", root).replaceChildren(diag);

    const missed = ok.time ? "Space missed." : ok.space ? "Time missed." : "Missed.";
    const head = opener
      ? (both ? "Right. Most people miss this one." : "Most people miss this one. Start from the beginning.")
      : solo ? (both ? "Both right." : missed)
      : both ? "Both right."
      : missed;
    $(".verdict-slot", root).replaceChildren(h(`<p class="verdict ${both ? "hit" : "miss"}" role="status">${head}</p>`));
    const g = (q) => ok[q] ? `${q} <b class="ok">${esc(label(p[q]))}</b>` : `${q} <b class="e">${esc(label(pick[q]))}</b> → <b class="ok">${esc(label(p[q]))}</b>`;
    $(".graded", root).innerHTML = `${g("time")} · ${g("space")}`;
    const contLabel = daily ? "Ladder" : opener ? "Start from the beginning" : result.cleared ? "Another hard one" : !solo && !both && next < rung ? "Try an easier one" : "Next";
    const cont = h(`<a class="btn" href="/" data-act="continue">${contLabel} <span class="kbd">enter</span></a>`);
    // A keyboard Enter right after Check would skip the diagnosis; ignore it for a moment.
    cont.onclick = (e) => { e.preventDefault(); if (e.detail === 0 && performance.now() < armedAt) return; goLadder(); };
    btn.replaceWith(cont);
    $(".kbd-hint", root)?.remove();
    hint.remove();
    // Sharing: a problem link after a solo hit or a clear; a result link after the opener and
    // after a new best. A result link needs a GitHub sign-in; without one the trainer is the same.
    if (daily) cont.after(dailyShareBlock(no, ok, activeMs, dailyCounts(no, p.id, both, !replay)));
    else if (both && (solo || result.cleared)) cont.after(shareBlock(p, opener || result.cleared));
    else if (account.available && (opener || newBest)) cont.after(resultShareBlock());

    more = h(`<button type="button" class="more"><span><b>See why</b></span><span class="kbd">page down</span></button>`);
    more.onclick = () => { diag.scrollIntoView({ behavior: scrollBehavior(), block: "start" }); diag.focus({ preventScroll: true }); };
    stage.append(more);
    status();
    fit();
    cont.focus({ preventScroll: true });
  }
  btn.onclick = check;

  root._onKey = (e) => {
    const choice = e.target.closest(".choice");
    if (checked) {
      // The focused Continue link takes its own Enter; elsewhere Enter continues.
      if (e.key !== "Enter" || e.target.closest("a, button")) return;
      e.preventDefault();
      if (!e.repeat && performance.now() >= armedAt) goLadder();
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const q = choice ? choice.parentElement.dataset.q : !pick.time ? "time" : !pick.space ? "space" : "time";
      const b = boxes[q].children[+e.key - 1];
      e.preventDefault();
      choose(q, b);
      b.focus();
      focusNextGroup(q, +e.key - 1);
      return;
    }
    if (choice && e.key.startsWith("Arrow")) {
      const box = choice.parentElement;
      const all = [...box.children];
      const cols = getComputedStyle(box).gridTemplateColumns.split(" ").length;
      const i = all.indexOf(choice);
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
      const j = i + step;
      e.preventDefault();
      if (j >= 0 && j < all.length) all[j].focus();
      else if (e.key === "ArrowDown" && box.dataset.q === "time") boxes.space.children[i % cols].focus();
      else if (e.key === "ArrowUp" && box.dataset.q === "space") boxes.time.children[all.length - cols + (i % cols)].focus();
      return;
    }
    if (e.key !== "Enter" || e.repeat) return;
    if (choice && choice.getAttribute("aria-pressed") !== "true") {
      // Enter on a choice picks it, like Space; Enter on the picked choice checks.
      e.preventDefault();
      const q = choice.parentElement.dataset.q;
      choose(q, choice);
      focusNextGroup(q, [...choice.parentElement.children].indexOf(choice));
      return;
    }
    if (e.target.closest("a, button") && !choice) return;
    e.preventDefault();
    check();
  };

  // Deep link for screenshots: ?pick=n2,n2 answers on load. A daily answered earlier today replays.
  const pre = replay ? `${replay.time},${replay.space}` : params.get("pick");
  if (pre) {
    const [t, s] = pre.split(",");
    root._afterMount = ((orig) => () => {
      orig();
      $(`[data-q="time"] [data-id="${t}"]`, root)?.click();
      $(`[data-q="space"] [data-id="${s}"]`, root)?.click();
      check();
    })(root._afterMount);
  }
  return root;
}

// Share a link: the native share sheet on a touch screen, the clipboard elsewhere.
async function shareLink(note, text, url, copyText, kind) {
  track("share_clicked", { kind, path: location.pathname });
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse && navigator.share) {
    try { await navigator.share({ title: "Complexity Trainer", text, url }); return; } catch (err) { if (err.name === "AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(copyText);
    note.textContent = "Link copied.";
  } catch {
    note.textContent = url;
  }
}

// The result link: /u/<login> when signed in, otherwise a quiet sign-in that comes back to it.
const signInHref = () => {
  const q = new URLSearchParams({ h: String(progress().height) });
  if (progress().opener) q.set("o", progress().opener);
  return `/auth/login?${q}`;
};
function resultShareBlock() {
  if (!account.login) return h(`<div class="share"><a class="signin" href="${esc(signInHref())}">Sign in with GitHub to share</a></div>`);
  const url = new URL(`/u/${account.login}?ref=share`, location.origin).href;
  const box = h(`<div class="share"><button type="button" class="btn quiet" data-act="share-result">Share your result</button><p class="hint" aria-live="polite"></p></div>`);
  $("button", box).onclick = () => shareLink($(".hint", box), "My Complexity Trainer result", url, url, "result");
  return box;
}

// Share a problem by its own link. The link opens the problem on its own, with no ladder.
// A signed-in viewer shares their result page instead; it links to the same problem.
function shareBlock(p, boast) {
  if (account.login) return resultShareBlock();
  const url = new URL(`/p/${p.id}/?ref=share`, location.origin).href;
  const text = boast
    ? `Most people miss this one. ${p.title}: can you name its time and space cost?`
    : `${p.title}: can you name its time and space cost?`;
  const box = h(`<div class="share"><button type="button" class="btn quiet" data-act="share">Share this problem</button><p class="hint" aria-live="polite"></p>${account.available ? `<a class="signin" href="${esc(signInHref())}">Sign in with GitHub to share your result</a>` : ""}</div>`);
  $("button", box).onclick = () => shareLink($(".hint", box), text, url, `${text} ${url}`, "problem");
  return box;
}

// The daily result as a short text with no answer in it, so a feed does not spoil the problem.
const dailyText = (no, ok, ms) => [
  `bigohno daily #${no}${ms != null ? ` · ${seconds(ms)}` : ""}`,
  `time  ${ok.time ? "ok" : "error"}`,
  `space ${ok.space ? "ok" : "error"}`,
].join("\n");
// The day's counts from the Worker: a fresh answer adds itself, a replay only reads.
// A refused answer (an old page with an expired token) still reads the counts.
// A plain static server has no /api, so the stat line stays empty.
function dailyCounts(no, id, both, fresh) {
  const read = () => fetch(`/api/daily?no=${no}`, { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null));
  const req = fresh
    ? fetch("/api/daily", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ no, id, missed: !both }) })
        .then((r) => (r.ok ? r.json() : r.status === 403 ? read() : null))
    : read();
  return req.catch(() => null);
}
const count = (k) => k.toLocaleString("en-US");
const statText = (c) => !c || !c.attempts ? "" : c.attempts === 1 ? "first answer today" : `${count(c.misses)} of ${count(c.attempts)} missed today`;
function dailyShareBlock(no, ok, ms, counts) {
  const url = new URL("/daily?ref=share", location.origin).href;
  const text = dailyText(no, ok, ms);
  const word = (q) => `<span class="k ${ok[q] ? "ok" : "e"}">${ok[q] ? "ok" : "error"}</span>`;
  const box = h(`<div class="share">
    <pre class="daily-card" aria-label="Your daily result">${esc(text.split("\n")[0])}\ntime  ${word("time")}\nspace ${word("space")}</pre>
    <p class="daily-stat" aria-live="polite"></p>
    <button type="button" class="btn quiet" data-act="share-daily">Share result</button><p class="hint" aria-live="polite"></p></div>`);
  counts.then((c) => { $(".daily-stat", box).textContent = statText(c); });
  $("button", box).onclick = () => shareLink($(".hint", box), text, url, `${text}\n${url}`, "daily");
  return box;
}

function goLadder() {
  focusOnMount = true;
  go("/");
}

// ---------- worker runner ----------
// Tests should return at once, so a test that is silent for TEST_MS is treated as endless.
// Measuring large inputs may take longer; the whole job stops at timeoutMs.
const TEST_MS = 5000;
let cancelRun = null;
function runInWorker(job, onEvent, timeoutMs = 15000) {
  return new Promise((resolve) => {
    const w = new Worker("lib/worker.js");
    const events = [];
    let lastN = null;
    let idle = null;
    const started = performance.now();
    const finish = (extra) => {
      clearTimeout(timer); clearTimeout(idle); w.terminate(); cancelRun = null;
      resolve({ events, lastN, seconds: Math.round((performance.now() - started) / 1000), ...extra });
    };
    const timer = setTimeout(() => finish({ timedOut: true }), timeoutMs);
    const arm = () => { clearTimeout(idle); idle = setTimeout(() => finish({ timedOut: true }), TEST_MS); };
    arm();
    cancelRun = () => finish({ cancelled: true });
    w.onmessage = (e) => {
      const ev = e.data;
      events.push(ev);
      if (ev.type === "test") arm();
      if (ev.type === "size") { lastN = ev.n; clearTimeout(idle); }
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
    timedOut: !!result.timedOut,
    cancelled: !!result.cancelled,
    seconds: result.seconds,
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
  // End labels: when the two lines end close together, push the labels apart.
  const endY = (pts) => (pts.length ? Y(pts[pts.length - 1].ops) : null);
  const ys0 = endY(start || []), ys1 = endY(mine);
  const apart = ys0 != null && ys1 != null && Math.abs(ys0 - ys1) < 12 ? (ys1 <= ys0 ? 6 : -6) : 0;
  const endLabel = (pts, cls, text, dy) => {
    if (!pts.length) return "";
    const p = pts[pts.length - 1];
    return `<text class="lbl ${cls}" x="${X(p.n) + 8}" y="${Y(p.ops) + 4 + dy}">${text}</text>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Operations against input size, log scale">
    ${yt.map((v) => `<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/>
    ${uniqN.map((n) => `<text x="${X(n)}" y="${H - P.b + 16}" text-anchor="middle">${fmt(n)}</text>`).join("")}
    ${line(start || [], "start")}${line(mine, "yours")}
    ${endLabel(start || [], "start-l", "start", apart)}${endLabel(mine, "yours-l", "yours", -apart)}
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
        <h1 class="title" tabindex="-1"><b>${esc(p.title)}</b> · ${esc(p.difficulty)} · <i>${esc(p.n)}</i></h1>
        ${langOf(store.get("lang", "js")).id !== "js" ? `<p class="diag lang-diag"><span class="k n">note:</span> rewrites run in JavaScript only. The ladder keeps your ${esc(langOf(store.get("lang", "js")).label)} setting.</p>` : ""}
        <p class="task">${esc(p.task)}</p>
        <div class="targets">${targets}</div>
        <div class="editor">
          <div class="editor-bar"><span>JavaScript only · keep the name <code>${esc(p.fn)}</code><span class="esc"> · esc leaves the editor</span></span><span>now ${esc(label(p.from.time))} time, ${esc(label(p.from.space))} space</span></div>
          <div class="cm"></div>
        </div>
        <div class="results" aria-live="polite">
          <p class="empty">Check runs your function against ${p.tests.length} tests, then at ${p.sizes.length} input sizes from n = ${p.sizes[0].toLocaleString()} to ${p.sizes[p.sizes.length - 1].toLocaleString()}. Loop passes, calls and allocations are counted, and the growth curve gives the class.</p>
        </div>
        <div class="reference-slot"></div>
      </div>
    </section>
    <aside class="rail change-rail" aria-label="Rewrite drill">
      <div class="picker"><label for="change-pick">problem</label><select id="change-pick">${options}</select></div>
      <div class="actions-col">
        <button class="btn" type="button" data-act="run">Check my code <span class="kbd">⌘ enter</span></button>
        <button class="btn quiet" type="button" data-act="reset">Reset</button>
        <button class="btn quiet" type="button" data-act="ref">Reference</button>
      </div>
    </aside>
  </div>`);

  renderStatus({ path: "change", note: "JavaScript only" });
  fitters = [];
  $("#change-pick", root).onchange = (e) => go(`/rewrite/${e.target.value}`);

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
      // Tab indents inside the editor, so Escape is the way out: it moves focus to Check.
      Esc: () => runBtn.focus(),
    },
  });
  cm.on("change", () => store.set(draftKey, cm.getValue()));
  // Hanging indent: wrapped parts start two columns past the line's own indent.
  cm.on("renderLine", (c, line, elt) => {
    const off = (window.CodeMirror.countColumn(line.text, null, c.getOption("tabSize")) + 2) * c.defaultCharWidth();
    elt.style.textIndent = -off + "px";
    elt.style.paddingLeft = 4 + off + "px";
  });
  root._afterMount = () => { track("problem_shown", { problem_id: p.id, mode: "rewrite", language: "js", difficulty: p.difficulty, ladder_step: null, is_opener: false }); cm.refresh(); document.fonts && document.fonts.ready.then(() => cm.refresh()); };

  $('[data-act="reset"]', root).onclick = () => { cm.setValue(p.start); cm.focus(); };
  const showReference = (scroll = true) => {
    const slot = $(".reference-slot", root);
    if (slot.firstChild) { if (scroll) slot.scrollIntoView({ behavior: scrollBehavior(), block: "start" }); return; }
    const sec = h(`<div class="reference"><h2>Reference solution</h2><p>${esc(p.explanation)}</p></div>`);
    const code = renderCode(p.reference, "js", "hit");
    code.style.setProperty("--fs", phone ? "12.5px" : "17px");
    sec.append(code);
    slot.append(sec);
    const b = $('[data-act="ref"]', root);
    b.disabled = true;
    b.textContent = "Shown below";
    if (scroll) sec.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  };
  $('[data-act="ref"]', root).onclick = () => showReference(true);

  const results = $(".results", root);
  const runBtn = $('[data-act="run"]', root);
  let running = false;
  let runStart = 0;

  const runLabel = runBtn.innerHTML;
  async function run() {
    if (running) { cancelRun && cancelRun(); return; }
    running = true;
    runStart = performance.now();
    track("rewrite_submitted", { problem_id: p.id, code_length: cm.getValue().length });
    runBtn.innerHTML = "Cancel check";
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
      const base = summarise(await runInWorker(job(p.start), tick, 20000));
      if (base.cancelled) return stopped(base);
      baselines.set(p.id, base);
    }
    st.textContent = "running tests";
    const mine = summarise(await runInWorker(job(cm.getValue()), tick, 15000));
    stopped(mine);
  }
  function stopped(r) {
    running = false;
    runBtn.innerHTML = runLabel;
    showResults(r, baselines.get(p.id));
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
    const ran = r.tests.length;
    if (r.cancelled) {
      out.push(E("check cancelled"), N(ran ? `${ran} of ${p.tests.length} tests had run.` : "no test had finished."));
    } else if (r.timedOut && ran < p.tests.length) {
      out.push(E(`timed out on test ${ran + 1} of ${p.tests.length}`), N(`the function did not return within ${TEST_MS / 1000} s. Look for a loop whose condition never changes, or recursion with no base case.`));
    } else if (compileErr) {
      out.push(E("the code does not compile"), N(`<code>${esc(r.error.message)}</code>`));
    } else {
      out.push(testsOk ? OK(`${passed} of ${r.tests.length} tests pass`) : E(`${r.tests.length - passed} of ${r.tests.length} tests fail`));
      const fails = r.tests.filter((t) => !t.pass);
      if (fails.length) out.push(`<ul class="tests">${fails.map((t) => `<li class="fail"><code>${esc(p.fn)}(${esc(t.input.slice(1, -1))})</code> expected <code>${esc(t.expected)}</code>, got <code class="got">${esc(t.got)}</code></li>`).join("")}</ul>`);
      if (testsOk) {
        if (wrongAt) out.push(E(`large inputs differ from the reference`), N(`at n = ${wrongAt.n.toLocaleString()} you returned <code>${esc(wrongAt.got)}</code>, expected <code>${esc(wrongAt.expected)}</code>`));
        else if (r.timedOut) out.push(E(`timed out after ${r.seconds} s while measuring`), N(`${r.lastN ? `the last finished size was n = ${r.lastN.toLocaleString()}. ` : ""}The code is too slow or never ends.`));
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
    track("rewrite_result", {
      problem_id: p.id, ms: Math.round(performance.now() - runStart), passed: success,
      tests_passed: passed, tests_total: p.tests.length, measured_time: measured ? r.time : null, measured_space: measured ? r.space : null,
      timed_out: r.timedOut, cancelled: r.cancelled, compile_error: !!compileErr, code_length: cm.getValue().length,
    });
    out.push(success ? `<p><span class="k h">help:</span> target met. The reference is below. Pick another problem, or go back to the <a href="/">ladder</a>.</p>` : "");
    const sizes = r.sizes;
    results.innerHTML = `<div class="diag">${out.join("")}
      ${sizes.length ? `<div class="growth">${chart(sizes, base && base.sizes)}
        <table class="growth-table"><thead><tr><th>n</th><th>ops</th><th>allocs</th><th>depth</th><th>ms</th></tr></thead>
        <tbody>${sizes.map((s) => `<tr class="${s.correct ? "" : "bad"}"><td>${s.n.toLocaleString()}</td><td>${s.ops.toLocaleString()}</td><td>${s.allocs.toLocaleString()}</td><td>${s.maxDepth}</td><td>${s.ms < 0.1 ? "<0.1" : s.ms.toFixed(1)}</td></tr>`).join("")}</tbody></table>
        <p class="sub"><span class="n">= note:</span> solid line is your code, dashed is the starting code, ${esc(label(p.from.time))}. Log scale.</p>
      </div>` : ""}
    </div>`;
    // On a pass the reference opens below, but the view stays on the result.
    if (success) showReference(false);
    results.scrollIntoView({ behavior: scrollBehavior(), block: success ? "start" : "nearest" });
  }

  root._onKey = () => {};
  return root;
}

// ---------- routing ----------
// Clean paths with the History API. The Worker serves index.html for every app path.
// /              home: the opener on a first visit, the ladder after it
// /p/<id>/       one problem on its own (the per-problem link that sharing uses)
// /daily         the problem of the day, the same for every visitor
// /rewrite/<id>  the rewrite drill
// Old hash links (#/ladder, #/guess/<id>, #/change/<id>) move to their clean path on load.
function parsePath(pathname) {
  if (pathname === "/" || pathname === "/index.html") return { app: true, mode: null };
  if (/^\/daily\/?$/.test(pathname)) return { app: true, mode: "daily" };
  let m = pathname.match(/^\/rewrite(?:\/([\w-]+))?\/?$/);
  if (m) return { app: true, mode: "change", id: m[1] || "" };
  m = pathname.match(/^\/p\/([\w-]+)\/?$/);
  if (m) return { app: true, mode: "guess", id: m[1] };
  return { app: false };
}
function go(path) {
  focusOnMount = true;
  if (location.pathname + location.search + location.hash !== path) history.pushState(null, "", path);
  // Product events load once the first view is on screen.
route().catch(failed).finally(() => whenIdle(loadRelay));
}
function upgradeHash() {
  const m = location.hash.match(/^#\/(guess|change|ladder)?\/?([\w-]*)/);
  if (!m && location.hash !== "#") return false;
  const [, mode, id] = m || [];
  if (mode === "ladder" && !climb.opened) { climb.opened = true; saveClimb(); }
  const path = mode === "guess" && id ? `/p/${id}/` : mode === "change" ? `/rewrite${id ? "/" + id : ""}` : "/";
  history.replaceState(null, "", path + location.search);
  return true;
}
upgradeHash();
let current = null;
let routeToken = 0;
// A /p/<id>/ page carries that problem's answer below the app (see scripts/share-pages.mjs).
// It goes once the app shows any other problem or view.
function mount(node, id = null) {
  $("#main").replaceChildren(node);
  const about = $(".p-about");
  if (about && about.dataset.id !== id) about.remove();
  current = node;
  pageview();
  window.scrollTo(0, 0);
  node._afterMount && node._afterMount();
  if (focusOnMount) $("h1", node)?.focus({ preventScroll: true });
  focusOnMount = false;
}

async function route() {
  const token = ++routeToken;
  const { mode, id } = parsePath(location.pathname);
  if (mode === "change") {
    const [list] = await Promise.all([loadAll("change", changeIds), loadEditorAssets()]);
    if (token !== routeToken) return;
    problems.change = list;
    let p = list.find((x) => x.id === id);
    if (!p) {
      p = list[0];
      history.replaceState(null, "", `/rewrite/${p.id}`);
    }
    mount(renderChange(p));
    document.title = `${p.title} · rewrite drill · Complexity Trainer`;
    return;
  }
  if (mode === "daily") {
    const no = dailyNo();
    const p = await loadOne("daily", dailyId(no));
    if (token !== routeToken) return;
    mount(renderLadder(p, null, "daily"), p.id);
    document.title = `Daily #${no} · Complexity Trainer`;
    whenIdle(() => loadAll("guess", guessIds));
    return;
  }
  const soloId = mode === "guess" && guessIds.includes(id) ? id : !mode && !climb.opened ? OPENER : null;
  if (soloId) {
    const p = await loadOne("guess", soloId);
    if (token !== routeToken) return;
    mount(renderLadder(p, null, "solo"), p.id);
    document.title = `${p.title} · Complexity Trainer`;
  } else {
    if (rungOf(climb.id) !== climb.rung) climb.id = pickOnRung(climb.rung);
    const p = await loadOne("guess", climb.id);
    if (token !== routeToken) return;
    mount(renderLadder(p, climb.rung), p.id);
    document.title = `${p.title} · Complexity Trainer`;
  }
  whenIdle(() => loadAll("guess", guessIds));
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest(".CodeMirror, input, select, textarea")) return;
  current && current._onKey && current._onKey(e);
});
window.addEventListener("popstate", () => route().catch(failed));
window.addEventListener("hashchange", () => { if (upgradeHash()) // Product events load once the first view is on screen.
route().catch(failed).finally(() => whenIdle(loadRelay)); });
// Links to app paths stay in the page; /u/ and /auth/ links load from the Worker.
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href]");
  if (!a || a.target || a.origin !== location.origin || !parsePath(a.pathname).app) return;
  e.preventDefault();
  if (a.dataset.act === "continue") return; // Continue has its own handler.
  go(a.pathname);
});

function failed(err) {
  $("#main").innerHTML = `<div class="stage"><div class="diag"><p><span class="k e">error:</span> problems failed to load: ${esc(err.message)}</p><p class="sub"><span class="n">= help:</span> serve this folder over HTTP (see README) instead of opening the file directly.</p></div></div>`;
}
// The skip link moves focus without touching the hash, which the router owns.
$(".skip").onclick = (e) => {
  e.preventDefault();
  const t = $("#main h1") || $("#main");
  t.focus();
};
// Product events load once the first view is on screen.
route().catch(failed).finally(() => whenIdle(loadRelay));
