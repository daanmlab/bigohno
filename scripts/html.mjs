// Shared HTML helpers for the pages the build writes: /theory, /p/<id>/ and the prerendered home.
// The markup matches what app.js draws, so styles.css styles it the same way.
import { parseAnnotated, caretsFor, isCostly, CLASSES, byId, curvePoints } from "../lib/complexity.js";

export const SITE = "https://bigohno.dev/";
// The author, for the JSON-LD on every page.
export const AUTHOR = { "@type": "Person", name: "Daan Balm", url: "https://daanbalm.com" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The languages, in toggle order: [id, label, short label].
export const LANGS = [["js", "JavaScript", "JS"], ["python", "Python", "Py"], ["c", "C", "C"]];

// The Grey Syntax Rule: keywords dim, strings take the warm tint, comments quiet, the rest ink.
const WORDS = {
  js: "function|return|if|else|for|while|const|let|var|of|in|new",
  python: "def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|lambda|del",
  c: "int|long|char|double|float|void|bool|size_t|const|unsigned|return|if|else|for|while|sizeof|true|false",
};
const COMMENT = { js: "//.*$", python: "#.*$", c: "//.*$" };
const TOKEN = Object.fromEntries(Object.keys(WORDS).map((l) => [l, new RegExp(`(${COMMENT[l]}|"[^"]*"|'[^']*'|\\b(?:${WORDS[l]})\\b)`)]));
export function highlight(line, lang) {
  return line.split(TOKEN[lang]).map((part, i) => {
    if (!part) return "";
    if (i % 2 === 0) return esc(part);
    if (/^(\/\/|#)/.test(part)) return `<span class="tok-comment">${esc(part)}</span>`;
    if (/^["']/.test(part)) return `<span class="tok-string">${esc(part)}</span>`;
    return `<span class="tok-keyword">${esc(part)}</span>`;
  }).join("");
}

// A problem's code as app.js renders it. reveal: false for the plain code; true adds the carets
// and the note under each annotated line, the way the app shows them after a right answer.
export function problemCode(src, lang, reveal = false, attrs = "") {
  const { lines, brackets } = parseAnnotated(src);
  const mult = Object.fromEntries(brackets.map((b) => [b.from, b.label]));
  const out = [];
  lines.forEach((l, i) => {
    const ind = l.code.match(/^ */)[0].length;
    const trailing = !l.code.trim() && i === lines.length - 1;
    if (!trailing) out.push(`<div class="row" style="--ind:${ind}"><span class="no" aria-hidden="true">${i + 1}</span><span class="src">${highlight(l.code, lang) || " "}</span></div>`);
    else if (!reveal) return;
    if (reveal && l.note) {
      const tone = isCostly(l.note, !!mult[i]) ? "cost" : "ctx";
      const m = mult[i] ? `<span class="mult">×${esc(mult[i])}</span>` : "";
      if (l.code.trim()) out.push(`<div class="row mark ${tone}" style="--ind:${ind}" aria-hidden="true"><span class="no"></span><span class="src">${caretsFor(l.code, tone === "cost" ? "^" : "-")}</span></div>`);
      out.push(`<div class="lab ${tone}" style="--ind:${ind}"><span></span><p>${m}${esc(l.note)}</p></div>`);
    }
  });
  return `<div class="code"${attrs}>${out.join("")}</div>`;
}

// One anchor per class on /theory, for example O(n log n) at /theory#o-n-log-n.
export const ANCHOR = { "1": "o-1", logn: "o-log-n", sqrtn: "o-sqrt-n", n: "o-n", nlogn: "o-n-log-n", n2: "o-n2", n3: "o-n3", "2n": "o-2-n", n2n: "o-n-2-n" };
export const label = (id) => byId[id].label;

// The ladder screen before an answer, as app.js mounts it: the title, the code, and the rail.
// app.js replaces it on start. It is the page's content without JavaScript, and its first paint.
export function problemScreen(p) {
  const choice = (c) => `<button type="button" class="choice" aria-pressed="false" data-id="${c.id}" aria-label="${esc(c.label)}"><svg class="curve" viewBox="0 0 60 16" preserveAspectRatio="none" aria-hidden="true"><path d="${curvePoints(c.id, 60, 15, null)}"/></svg><span class="full">${c.html}</span><span class="short">${c.html.replace(/^O\((.*)\)$/, "$1")}</span></button>`;
  const group = (q) => `<div class="group"><h2 id="q-${q}"><span>${q}</span></h2><div class="choices" role="group" aria-labelledby="q-${q}">${CLASSES.map(choice).join("")}</div></div>`;
  return `<div class="screen solo pre">
      <section class="stage" aria-labelledby="problem-title">
        <div class="stage-inner">
          <div class="title-row"><h1 class="title" id="problem-title"><b>${esc(p.title)}</b> · ${esc(p.difficulty)} · <i>${esc(p.n)}</i></h1></div>
          <div class="code-slot">${problemCode(p.code.js, "js")}</div>
        </div>
      </section>
      <aside class="rail" aria-label="Your answer">
        <div class="verdict-slot"></div>
        ${group("time")}
        ${group("space")}
        <p class="graded"></p>
        <button class="btn" type="button" disabled>Check <span class="kbd">enter</span></button>
        <p class="hint">pick one time and one space class</p>
        <p class="hint kbd-hint">keys: 1–9 pick, arrows move, enter checks</p>
        <noscript><p class="hint">Checking an answer needs JavaScript. <a href="/theory">The theory page</a> works without it.</p></noscript>
      </aside>
    </div>`;
}

// A JSON-LD block. "</" is escaped so no string can close the script element.
export const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/<\//g, "<\\/")}</script>`;
