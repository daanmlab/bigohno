// The share and search layer. It writes:
// 1. the head block of index.html, between the share:start and share:end comments: canonical,
//    og:/twitter: tags, JSON-LD, and the search console verification tags;
// 2. the prerendered first problem in index.html, between pre:start and pre:end, so / is not an
//    empty shell without JavaScript;
// 3. one copy of the app page per ladder problem at p/<id>/index.html, with its own title,
//    description, preview tags, prerendered problem, and the answer behind a reveal.
//    The app opens /p/<id>/ as that problem on its own.
// 4. daily.html, the page for /daily (a file like theory.html, so /daily needs no redirect), with its own title and preview tags. The problem
//    changes each day, so it has no prerendered problem; the app picks it on load.
// 5. theory.html, the /theory reference, through scripts/theory-page.mjs.
// build-dist.mjs writes robots.txt and sitemap.xml.
// Run after you change SITE_URL or the problem list: node scripts/share-pages.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { guess, ladder } from "../problems/index.js";
import { SITE, AUTHOR, esc, LANGS, ANCHOR, label, problemCode, problemScreen, jsonLd } from "./html.mjs";
import { CLASSES } from "../lib/complexity.js";

// The one place the public address lives: the custom domain of the bigohno Worker.
export const SITE_URL = SITE;

// Search console verification. Paste the content value of the meta tag that Google Search
// Console or Bing Webmaster Tools gives you, then rebuild and deploy. See docs/seo.md.
const GOOGLE_SITE_VERIFICATION = "";
const BING_SITE_VERIFICATION = "";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMAGE = SITE_URL + "assets/og.png";
const IMAGE_ALT = "A recursive sum function in white monospace on near-black, with red carets under the slice call and the note: slice(1) copies n−1 elements.";

function head({ social, url, ld, indent = "  " }) {
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    GOOGLE_SITE_VERIFICATION && `<meta name="google-site-verification" content="${esc(GOOGLE_SITE_VERIFICATION)}">`,
    BING_SITE_VERIFICATION && `<meta name="msvalidate.01" content="${esc(BING_SITE_VERIFICATION)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Complexity Trainer">`,
    `<meta property="og:title" content="${esc(social.title)}">`,
    `<meta property="og:description" content="${esc(social.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(IMAGE)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(IMAGE_ALT)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(social.title)}">`,
    `<meta name="twitter:description" content="${esc(social.description)}">`,
    `<meta name="twitter:image" content="${esc(IMAGE)}">`,
    `<meta name="twitter:image:alt" content="${esc(IMAGE_ALT)}">`,
    ...ld.map(jsonLd),
  ].filter(Boolean).map((l) => indent + l).join("\n");
}

// Search title and description per page: under 60 and 155 characters.
function searchText(where, title, description) {
  if (title.length > 60) throw new Error(`${where}: title is ${title.length} characters: ${title}`);
  if (description.length > 155) throw new Error(`${where}: description is ${description.length} characters: ${description}`);
  return (html) => html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
}

const SHARE = /(<!-- share:start[^>]*-->\n)[\s\S]*?(\n\s*<!-- share:end -->)/;
const PRE = /(<!-- pre:start[^>]*-->)[\s\S]*?(\n\s*<!-- pre:end -->)/;
const ABOUT = /(<!-- about:start[^>]*-->)[\s\S]*?(<!-- about:end -->)/;
const indexPath = path.join(root, "index.html");
const template = fs.readFileSync(indexPath, "utf8");
for (const [name, re] of [["share", SHARE], ["pre", PRE], ["about", ABOUT]]) {
  if (!re.test(template)) throw new Error(`index.html has no ${name}:start / ${name}:end block`);
}

const problems = await Promise.all(guess.map(async (id) => (await import(`../problems/guess/${id}.js`)).default));
const byId = Object.fromEntries(problems.map((p) => [p.id, p]));
const opener = byId[ladder[ladder.length - 1][0]];

// 1 and 2. index.html: the opener, which is what a first visit to / shows.
const homeTitle = "Big O Practice: Time and Space Complexity Trainer";
const homeDescription = "Big O practice on real code. Read a function in JavaScript, Python or C, name its time and space complexity, and see why line by line.";
const home = searchText("index.html", homeTitle, homeDescription)(template)
  .replace(SHARE, `$1${head({
    social: { title: "Complexity Trainer: read the cost off the code", description: "Name the time and space complexity of a function. A miss prints compiler-style carets under the costly lines and shows why." },
    url: SITE_URL,
    ld: [
      { "@context": "https://schema.org", "@type": "WebSite", name: "Complexity Trainer", alternateName: "bigohno", url: SITE_URL, inLanguage: "en" },
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Complexity Trainer",
        url: SITE_URL,
        description: homeDescription,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        inLanguage: "en",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: AUTHOR,
        about: [{ "@type": "Thing", name: "Big O notation" }, { "@type": "Thing", name: "Time complexity" }, { "@type": "Thing", name: "Space complexity" }],
      },
    ],
  })}$2`)
  .replace(PRE, `$1\n    ${problemScreen(opener)}$2`)
  .replace(ABOUT, "$1$2");
fs.writeFileSync(indexPath, home);

// 3. p/<id>/index.html: the app page with this problem's title, preview tags, prerendered problem,
// and below the app the answer behind a reveal. app.js removes that section once it shows another problem.
const article = (cls) => /^[aeiou]/i.test(cls) ? "An" : "A";
function about(p, i) {
  const prev = problems[i - 1], next = problems[i + 1];
  const summary = (l) => (p.langSummary && p.langSummary[l]) || p.summary;
  const same = LANGS.every(([l]) => summary(l) === p.summary);
  const nav = [
    prev && `<a href="/p/${prev.id}/" rel="prev">← ${esc(prev.title)}</a>`,
    next && `<a href="/p/${next.id}/" rel="next">${esc(next.title)} →</a>`,
  ].filter(Boolean).join("");
  return `
  <section class="p-about" data-id="${p.id}" aria-labelledby="h-answer">
    <h2 id="h-answer">answer</h2>
    <details>
      <summary>Show the time and space complexity</summary>
      <p class="p-classes">time <b>${esc(label(p.time))}</b> · space <b>${esc(label(p.space))}</b></p>
      ${same ? `<p>${esc(p.summary)}</p>` : ""}
${LANGS.filter(([l]) => p.code[l]).map(([l, name]) => [`      <h3>${name}</h3>`, same ? "" : `      <p>${esc(summary(l))}</p>`, `      ${problemCode(p.code[l], l, true)}`].filter(Boolean).join("\n")).join("\n")}
      <p>More on <a href="/theory#${ANCHOR[p.time]}">${esc(label(p.time))}</a>${p.space !== p.time ? ` and <a href="/theory#${ANCHOR[p.space]}">${esc(label(p.space))}</a>` : ""} on the <a href="/theory">theory page</a>.</p>
    </details>
    <nav class="p-nav" aria-label="More problems">${nav}</nav>
  </section>
  `;
}

fs.rmSync(path.join(root, "p"), { recursive: true, force: true });
problems.forEach((p, i) => {
  const url = `${SITE_URL}p/${p.id}/`;
  const title = `${p.title}: time and space complexity`;
  const description = `${p.title}, ${p.difficulty}, in JavaScript, Python and C. Name its Big O time and space complexity, then see the answer line by line.`;
  const question = (dim, answer) => ({
    "@type": "Question",
    eduQuestionType: "Multiple choice",
    text: `What is the ${dim} complexity of this function? ${p.n}`,
    acceptedAnswer: { "@type": "Answer", text: label(answer) },
    suggestedAnswer: CLASSES.filter((c) => c.id !== answer).map((c) => ({ "@type": "Answer", text: c.label })),
  });
  const html = searchText(`p/${p.id}`, title, description)(home)
    .replace(SHARE, `$1${head({
      social: { title: `${p.title}: can you name its time and space cost?`, description: `${article(p.difficulty)} ${p.difficulty} function. Pick the time and space class; a miss prints carets under the costly lines.` },
      url,
      ld: [{
        "@context": "https://schema.org",
        "@type": "Quiz",
        name: title,
        url,
        description,
        inLanguage: "en",
        educationalLevel: p.difficulty,
        learningResourceType: "Practice problem",
        isAccessibleForFree: true,
        about: [{ "@type": "Thing", name: "Time complexity" }, { "@type": "Thing", name: "Space complexity" }],
        hasPart: [question("time", p.time), question("space", p.space)],
        author: AUTHOR,
      }],
    })}$2`)
    .replace(PRE, `$1\n    ${problemScreen(p)}$2`)
    .replace(ABOUT, `$1${about(p, i)}$2`);
  fs.mkdirSync(path.join(root, "p", p.id), { recursive: true });
  fs.writeFileSync(path.join(root, "p", p.id, "index.html"), html);
});
// 4. daily.html. Its prerender stays hidden (see the pre-off script in index.html).
const dailyTitle = "Daily Big O function: one a day, same for everyone";
const dailyDescription = `A new function each day, the same for everyone. Name its time and space complexity and share your result without the answer.`;
fs.rmSync(path.join(root, "daily"), { recursive: true, force: true });
fs.writeFileSync(path.join(root, "daily.html"), searchText("daily", dailyTitle, dailyDescription)(home)
  .replace(SHARE, `$1${head({
    social: { title: "bigohno daily: one function a day", description: "Name the time and space complexity of today's function. Same one for everyone; the shared result hides the answer." },
    url: SITE_URL + "daily",
    ld: [],
  })}$2`)
  .replace(PRE, `$1\n    ${problemScreen(opener)}$2`));

console.log(`head block and prerender written to index.html; ${problems.length} problem pages in p/; daily.html`);
await import("./theory-page.mjs");
