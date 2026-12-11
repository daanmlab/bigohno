# Search: audit, setup and Search Console steps

How bigohno.dev presents itself to search engines, what changed on 2026-12-11, and the steps
only the owner can do.

## Search Console: steps for the owner

The wrangler OAuth token has no DNS scope, so these steps happen in a browser.

### Google Search Console

Use a Domain property. It covers `bigohno.dev`, `www.bigohno.dev`, http and https in one place.

1. Open <https://search.google.com/search-console> and sign in with the Google account that should own the site.
2. Click **Add property**, choose **Domain**, and enter `bigohno.dev`.
3. Google shows a TXT record, `google-site-verification=…`. Copy it.
4. Google may offer **Verify with Cloudflare**. If it does, accept it, sign in to Cloudflare, and approve. Skip to step 7.
5. Otherwise open the Cloudflare dashboard, then **bigohno.dev**, then **DNS**, then **Records**, then **Add record**.
6. Set **Type** to `TXT`, **Name** to `@`, **Content** to the copied value, and save.
7. Back in Search Console, click **Verify**. A new TXT record can take a few minutes to show.
8. Open **Sitemaps**, enter `sitemap.xml`, and click **Submit**. The status should read "Success" with 21 discovered pages.
9. Open **URL inspection**, enter `https://bigohno.dev/`, and click **Request indexing**. Do the same for `https://bigohno.dev/theory`.

Fallback without DNS: a URL-prefix property for `https://bigohno.dev/`.

1. In **Add property**, choose **URL prefix** and enter `https://bigohno.dev/`.
2. Choose **HTML tag** and copy the `content` value of the meta tag.
3. Paste it into `GOOGLE_SITE_VERIFICATION` at the top of `scripts/share-pages.mjs`.
4. Run `node scripts/share-pages.mjs && node scripts/build-dist.mjs && npx -y wrangler@4 deploy`.
5. Click **Verify**, then do steps 8 and 9 above.

The **HTML file** method also works. Put the downloaded `google….html` file in `verify/`, build, and deploy.
`scripts/build-dist.mjs` serves every `.html`, `.xml` or `.txt` file in `verify/` at the site root.

### Bing Webmaster Tools

1. Open <https://www.bing.com/webmasters> and sign in.
2. Choose **Import from Google Search Console**, allow access, select `bigohno.dev`, and click **Import**.
   The import brings the verification and the sitemap. Do it after Google verifies.
3. Without Google: add the site by hand, choose **HTML Meta Tag**, paste the `content` value into
   `BING_SITE_VERIFICATION` in `scripts/share-pages.mjs`, build, deploy, and verify. Then submit
   `https://bigohno.dev/sitemap.xml` under **Sitemaps**.

## Pages and their search text

| Page | Title (under 60) | Indexed |
| --- | --- | --- |
| `/` | Big O Practice: Time and Space Complexity Trainer | yes |
| `/theory` | Big O Notation: Time and Space Complexity from Code | yes |
| `/p/<id>/` | `<problem>`: time and space complexity | yes, 19 pages |
| `/rewrite`, `/rewrite/<id>` | the home page; canonical to `/` | via `/` |
| `/u/<login>` | `@login · Complexity Trainer` | no: `noindex, follow` |
| 404 and message pages | the message | no: `noindex` |

The descriptions live in `scripts/share-pages.mjs` (home and problem pages) and `scripts/theory-page.mjs`.
Both scripts fail the build when a title passes 60 characters or a description passes 155.
The og: and twitter: tags keep their own, shorter share copy.

Target queries: "big o practice", "time complexity quiz", "space complexity exercises",
"big o notation practice problems", "learn time complexity".

Result pages stay out of the index. Each one holds one verdict and a bar, the same for every user,
so they are thin, near-duplicate pages. They stay shareable: og tags and the preview image are unchanged.

## What each page carries

- **Every public page**: a canonical URL to itself, `lang="en"`, one `h1`, a title and a description.
- **`/`**: the opener problem prerendered in `<main>`: its `h1`, its code, and the answer rail.
  `app.js` replaces it on start. A returning visitor and `/rewrite` hide it until then (class `pre-off`),
  so they never see the opener flash. JSON-LD: `WebSite` and `WebApplication`.
- **`/p/<id>/`**: the problem prerendered the same way, and below the app a section with the answer
  behind a `<details>` reveal: both classes, the summary, and the annotated code in JavaScript, Python and C.
  It links to the theory anchors for its classes and to the previous and next problem.
  `app.js` removes the section once it shows another problem. JSON-LD: `Quiz` with one
  multiple-choice `Question` each for time and space.
- **`/theory`**: one anchor per class (`#o-1`, `#o-log-n`, `#o-sqrt-n`, `#o-n`, `#o-n-log-n`, `#o-n2`,
  `#o-n3`, `#o-2-n`, `#o-n-2-n`), each with links to the problems of that class, and a "questions"
  section. JSON-LD: `TechArticle`, and `FAQPage` with the same questions and answers word for word.
  Per-class pages were not added: each class has a short paragraph and one example, which an anchor serves well.
- **`/robots.txt`**: allows everything except `/api/` and `/auth/`, and names the sitemap.
  Cloudflare prepends its managed content-signal comments.
- **`/sitemap.xml`**: `/`, `/theory` and the 19 problem pages. `scripts/build-dist.mjs` writes it from `problems/index.js`.
- **Cache**: fonts 1 year (immutable), `vendor/` 30 days, `og.png` and the favicon 1 day,
  robots and sitemap 1 hour. HTML, JS and CSS revalidate by ETag on every load, so a deploy shows
  at once. Cloudflare compresses text with Brotli.

`scripts/test-worker.mjs` checks robots, the sitemap, the canonical, title, description, `h1` and
JSON-LD of every sitemap page, the noindex on result and 404 pages, the prerender, and the cache headers.

## Audit, 2026-12-11

### Before

What a crawler got without JavaScript:

- `/` and `/p/<id>/`: an empty shell. `<main>` held only "loading problems…". The title was
  "Complexity Trainer"; the problem pages had their own title and description, but no code and no `h1`.
- `/theory`: full content, server-rendered. Title "Theory · Complexity Trainer".
- `/u/<login>`: full content, indexable, canonical set.
- `/robots.txt`: only Cloudflare's managed comments, no rules, no sitemap.
- `/sitemap.xml`: 404.
- No JSON-LD anywhere. Canonical and og/twitter tags were present and correct on every page.
- Static files: `Cache-Control: public, max-age=0, must-revalidate` for everything, fonts included.

Lighthouse 12, mobile, live site:

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 84 | 100 | 96 | 100 | 4.2 s | 120 ms | 0 |
| `/theory` | 98 | 100 | 96 | 100 | 1.8 s | 130 ms | 0 |

The LCP on `/` was the problem title, which painted only after `app.js`, its imports and the problem file loaded.
Best practices lost points for the 401 from `/api/me` in the console (signed-out visitors).
Lighthouse SEO scored 100 already: it checks the basics, not content or discovery.

### After

Live after deploy `cb5806ec-52d8-4aed-beca-b6b9e04335b3`. Lighthouse 12, mobile, two runs each:

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 97, 86 | 100 | 96 | 100 | 1.8 s, 4.0 s | 140 ms, 90 ms | 0 |
| `/theory` | 94, 94 | 100 | 96 | 100 | 2.9 s, 2.9 s | 130 ms | 0 |
| `/p/merge-sort/` | 97 | 100 | 96 | 100 | 1.9 s | 120 ms | 0 |

- `/`: the prerendered title now paints with the first frame. The second run measured the app's own
  title, drawn a moment later, as the LCP; Lighthouse's simulated throttling swings between the two.
- `/theory`: the LCP element and its HTML size (about 9.5 KB with Brotli) did not change. The
  measured render delay was 330 ms against 170 ms before, so treat the drop as run-to-run noise.
- Without JavaScript, every sitemap page now carries its `h1`, its content, a canonical, and JSON-LD.
- The first deploy cost `/theory` 4 accessibility points: the new "questions" link wrapped the contents
  list on phones, and the tap areas overlapped. The second commit fixed it.

## Known gaps

- PostHog loads about 280 KB of scripts after the `load` event. Lighthouse counts it as unused JavaScript.
- A signed-out visitor's `/api/me` 401 still logs a console error.
- The problem pages share one og image, the opener's.
