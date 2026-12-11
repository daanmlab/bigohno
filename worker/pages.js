// Server-rendered pages in the trainer's world: the public result page and short message pages.
// They load the site stylesheet, so tokens and type match the app.
import { TOP, OPENER, OPENER_CODE } from "./results.js";
import { avatarAt } from "./avatar.js";

const SITE = "https://bigohno.dev";
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The Grey Syntax Rule: keywords dim, strings take the warm tint, everything else stays ink.
const KW = /\b(function|return|if|else|for|while|const|let|var|of|in|new)\b/;
function highlight(line) {
  return line.split(/("[^"]*"|'[^']*'|\b(?:function|return|if|else|for|while|const|let|var|of|in|new)\b)/).map((part) => {
    if (!part) return "";
    if (/^["']/.test(part)) return `<span class="tok-string">${esc(part)}</span>`;
    if (KW.test(part) && part.match(KW)[0] === part) return `<span class="tok-keyword">${esc(part)}</span>`;
    return esc(part);
  }).join("");
}
const codeRows = (src) => src.split("\n").map((l, i) =>
  `<div class="row" style="--ind:${l.match(/^ */)[0].length}"><span class="no">${i + 1}</span><span class="src">${highlight(l) || " "}</span></div>`).join("");

// Plain words for screen readers; the screen shows only the bar.
const heightWords = (h) => (h >= TOP ? "cleared the hardest problem" : h === 0 ? "at the start" : h >= TOP - 2 ? "near the top" : "partway up");

export function verdictCopy(row) {
  const who = `@${row.login}`;
  if (row.opener === "hit") return { key: "ok:", cls: "ok", line: `${who} named both costs of this one.`, title: `${who} named the cost of a function most people miss` };
  if (row.opener === "miss") return { key: "error:", cls: "e", line: `${who} missed this one.`, title: `${who} missed this one. Most people do.` };
  return { key: "note:", cls: "n", line: `${who} has not answered this one yet.`, title: `${who} is climbing the Complexity Trainer ladder` };
}

function shell({ title, head = "", status = "", body, extraClass = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="theme-color" content="#0b0c0f">
${head}
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>
<body class="has-acct ${extraClass}">
  <header class="status">
    <a class="brand" href="/"><b>complexity</b> <span>trainer</span></a>
    <div class="status-end">${status}</div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="account" id="account" aria-label="Account"></footer>
  <script type="module">
    // Optional modules load with import(): a blocked file leaves the page working.
    const relay = import("/lib/relay.js").catch(() => null);
    const track = (...a) => relay.then((m) => m && m.track(...a)).catch(() => {});
    relay.then((m) => m && m.pageview()).catch(() => {});
    import("/lib/account.js").then(async ({ fetchMe, renderAccount }) => {
      const me = await fetchMe();
      renderAccount(document.getElementById("account"), me);
      relay.then((m) => m && m.identify(me)).catch(() => {});
    }).catch(() => {});
    document.querySelector("[data-share]")?.addEventListener("click", () => track("share_clicked", { kind: "result", path: location.pathname }));
  </script>
</body>
</html>
`;
}

export function resultPage(row, { own }) {
  const v = verdictCopy(row);
  const url = `${SITE}/u/${row.login}`;
  const image = `${url}/og.png?v=${row.updated_at}`;
  const description = `${OPENER.title}: can you name its time and space cost?`;
  const alt = `@${row.login}'s result on Complexity Trainer: the recursive sum function in white monospace, the verdict, and a bar for how far up the ladder they got.`;
  const pct = Math.round((Math.min(row.height, TOP) / TOP) * 100);
  const head = [
    `<meta name="description" content="${esc(description)}">`,
    // Result pages hold one verdict and a bar: shareable, but too thin for a search index.
    `<meta name="robots" content="noindex, follow">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="profile">`,
    `<meta property="og:site_name" content="Complexity Trainer">`,
    `<meta property="og:title" content="${esc(v.title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    `<meta property="profile:username" content="${esc(row.login)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(v.title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    `<meta name="twitter:image:alt" content="${esc(alt)}">`,
  ].map((l) => "  " + l).join("\n");

  const shareText = row.opener === "hit" ? "I named the cost of a function most people miss." : row.opener === "miss" ? "Most people miss this one. I did too." : "Can you name the cost of this function?";
  const body = `    <div class="screen result-screen">
      <section class="stage" aria-labelledby="who">
        <div class="stage-inner">
          <div class="who">
            <img src="${esc(avatarAt(row.avatar_url, 96) || "/assets/favicon.svg")}" width="40" height="40" alt="" loading="eager">
            <h1 id="who"><b>@${esc(row.login)}</b> · ${esc(OPENER.title)} · <i>${esc(OPENER.difficulty)}</i></h1>
          </div>
          <div class="code result-code">${codeRows(OPENER_CODE)}</div>
          <div class="diag">
            <p><span class="k ${v.cls}">${v.key}</span> ${esc(v.line)}</p>
            ${row.opener ? `<p class="sub"><span class="n">= note:</span> most people miss it.</p>` : ""}
            <p class="climb"><span class="lbl">ladder</span> <span class="bar" role="progressbar" aria-label="How far up the ladder" aria-valuemin="0" aria-valuemax="${TOP}" aria-valuenow="${row.height}" aria-valuetext="${heightWords(row.height)}"><span style="width:${pct}%"></span></span></p>
          </div>
        </div>
      </section>
      <aside class="rail" aria-label="Actions">
        <a class="btn" href="/p/${OPENER.id}/">Try this one</a>
        <div class="share">
          <button type="button" class="btn quiet" data-share data-url="${esc(url)}?ref=share" data-text="${esc(shareText)}">${own ? "Share your result" : "Copy link"}</button>
          <p class="hint" aria-live="polite"></p>
        </div>
      </aside>
    </div>
    <script>
      document.querySelector("[data-share]").onclick = async (e) => {
        const b = e.currentTarget, note = b.nextElementSibling, url = b.dataset.url, text = b.dataset.text;
        if (matchMedia("(pointer: coarse)").matches && navigator.share) {
          try { await navigator.share({ title: "Complexity Trainer", text, url }); return; } catch (err) { if (err.name === "AbortError") return; }
        }
        try { await navigator.clipboard.writeText(url); note.textContent = "Link copied."; } catch { note.textContent = url; }
      };
    </script>`;
  return shell({ title: `@${row.login} · Complexity Trainer`, head, body });
}

export function messagePage(status, heading, detail, headers = {}) {
  const body = `    <div class="screen message-screen">
      <section class="stage">
        <div class="stage-inner diag">
          <p><span class="k ${status >= 500 ? "n" : "e"}">${status >= 500 ? "note:" : "error:"}</span> ${esc(heading)}</p>
          ${detail ? `<p class="sub"><span class="n">= help:</span> ${esc(detail)} <a href="/">Open the trainer</a>.</p>` : ""}
        </div>
      </section>
    </div>`;
  return new Response(shell({ title: `${heading} · Complexity Trainer`, head: `  <meta name="robots" content="noindex">`, body }), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...headers },
  });
}
