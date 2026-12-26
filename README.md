# bigohno

Train your eye for time and space complexity. Live at <https://bigohno.dev>.

bigohno shows you a function and asks for its Big-O time and space. Every answer shows why:
carets under the code, a note per line, and the correct growth curve against the one you picked.
Problems come in JavaScript, Python and C.

- **Ladder** (the default): the first visit opens on one hard function, with no ladder on
  screen. Right or wrong, the ladder then starts from the beginning. Each right answer
  brings a harder problem and each miss an easier one.
- **Rewrite drill** (code name `change`, route `/rewrite`): rewrite a function to hit a target complexity.
  The site runs your code against test cases, compares it with a reference on large inputs, and measures how it grows.
- **Daily** (`/daily`): one function per day, the same for everyone. The shared result hides the answer.
  The Worker counts answers and misses per day, and the result screen shows them.
- **Theory** (`/theory`): a reference page for each complexity class and the common traps.

The trainer runs in the browser and needs no account. A Cloudflare Worker adds one
optional feature: sign in with GitHub to share a result page at `/u/<login>`.

Made by Daan Balm (<https://daanbalm.com>). Released under the MIT license (see `LICENSE`). Issues and pull requests are welcome, new problems especially.

## Run it locally

The page loads problem files as ES modules, so it needs an HTTP server. Opening
`index.html` from disk does not work.

1. Clone the repository and `cd` into it.
2. Run `python3 -m http.server 8765` (or `npx serve -l 8765`).
3. Open <http://localhost:8765>.

A plain static server serves `/` and `/p/<id>/` only. A reload on `/rewrite/<id>` needs the Worker's
fallback, and sign-in needs the Worker too. For the full site:

1. Run `npm install` once. The Worker bundles `@resvg/resvg-wasm`.
2. Run `node scripts/build-dist.mjs && npx -y wrangler@4 dev`.
3. Open <http://localhost:8787>.

Local sign-in needs a `.dev.vars` file with `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `SESSION_SECRET`
from your own GitHub OAuth app (callback `http://localhost:8787/auth/callback`). `.dev.vars` is git-ignored. Never commit it.

Checks: `npm test` runs `scripts/check-problems.mjs` and `scripts/test-worker.mjs`.

Search: `scripts/build-dist.mjs` writes `robots.txt` and `sitemap.xml`. `docs/seo.md` holds the page titles, the audit, and the Search Console steps.

## Hosting

- Live at <https://bigohno.dev>. `www.bigohno.dev` answers with a 301 to the same path on `bigohno.dev`.
- Host: a Cloudflare Worker named `bigohno` with static assets. `wrangler.jsonc` holds its config.
  Both domains are custom domains of the Worker, so Cloudflare manages their DNS records and certificates.
- Domain: `bigohno.dev`, registered at Cloudflare Registrar on the owner's Cloudflare account.
  Its DNS zone is on the same account.

`worker/index.js` runs first on every request:

- `www` goes to the apex domain with a 301.
- `/auth/login`, `/auth/callback`, `/auth/logout`: sign in with GitHub (see below).
- `/api/me` and `/api/progress`: the signed-in user's result.
- `/api/daily`: the daily counts (see "Daily counts" below).
- `/u/<login>` and `/u/<login>/og.png`: the public result page and its preview image.
- Everything else comes from the static assets in `dist/`. `/rewrite` and `/rewrite/<id>` fall back to
  `index.html`, because the app routes them in the browser. Any other missing path gets a 404 page.

### Sign in with GitHub to share

- The trainer works the same without sign-in. The sign-in link shows only where the Worker answers `/api/me`.
- GitHub OAuth asks for no scopes, so it reads only the public profile. The access token is used once
  and is not stored.
- The session is a signed, HttpOnly, Secure, SameSite=Lax cookie (`sess`, 30 days). The OAuth `state`
  rides in a second signed cookie (`oauth`, 10 minutes) and must match on the callback.
- D1 database `bigohno` (binding `DB`, schema in `migrations/`) keeps one row per GitHub user:
  id, login, avatar URL, the opener result (`hit` or `miss`), the ladder height (0 to 7) and the update time.
- The client sends its progress at sign-in and after each answer. The server accepts only an opener
  result of `hit` or `miss` and an integer height from 0 to 7. The first opener result stays; the height only goes up.
- `/u/<login>` shows the avatar, the opener function, hit or miss, and the height as a bar. Its og image is
  rendered in the Worker (SVG to PNG with `@resvg/resvg-wasm` and two static Geist Mono weights in
  `worker/fonts/`) and cached at the edge per update.
- Test: `node scripts/build-dist.mjs && node scripts/test-worker.mjs`. It runs `wrangler dev` with a mock GitHub
  and a throwaway local D1, and walks sign-in, the progress API, the result page and the og image.

### Daily counts

- D1 table `daily_counts` (`migrations/0002_daily_counts.sql`): one row per daily number with
  `attempts` and `misses`. It holds no user data, no IP address and no login.
- `GET /api/daily?no=<n>` reads a day. `POST /api/daily` with `{ no, id, missed }` adds one answer.
  The server accepts only a day number within one day of UTC today and the id of that day's problem.
- Three checks stop a script from inflating the counts. No account and no captcha.
  1. Token: `GET /daily` sets a signed `dtok` cookie (HttpOnly, path `/api/daily`, 2 days). It holds a
     random id and the issue time. A post needs a valid token at least 2 seconds old, else 403.
  2. Network: one counted answer per network per day. D1 table `daily_seen`
     (`migrations/0003_daily_seen.sql`) keeps an HMAC of the day number and the IPv4 address or IPv6 /64,
     keyed with `SESSION_SECRET`. It keeps no IP. Rows older than two days are deleted.
  3. Browser: a `daily=<n>` cookie (HttpOnly, path `/api/daily`, 2 days) stops a second report from the same browser.
- A post that is not counted answers the counts with `counted: false`.
- Limits: people behind one shared address (an office, a school, a carrier NAT) count as one answer.
  A script with many IPv4 addresses or many IPv6 /64 blocks can still add one answer per address.
- Test: `scripts/test-worker.mjs` walks the API against a throwaway local D1.

## Deploy

The site deploys as one Cloudflare Worker with static assets, a D1 database and three secrets.
To run your own copy, change the `routes` and `database_id` in `wrangler.jsonc` to your own.

Secrets live in Cloudflare only, set with `npx -y wrangler@4 secret put <NAME>`. None of them is in this repository.

| Secret | What it is |
|---|---|
| `GITHUB_CLIENT_ID` | Client ID of the GitHub OAuth app. |
| `GITHUB_CLIENT_SECRET` | Client secret of the GitHub OAuth app. |
| `SESSION_SECRET` | Random key that signs the session cookies. |

Sign-in answers 503 "Sign-in is not set up yet" until all three are set.

1. Create the D1 database: `npx -y wrangler@4 d1 create bigohno`. Put its id in `wrangler.jsonc`.
2. Apply the schema: `npx -y wrangler@4 d1 migrations apply bigohno --remote`.
3. Set the session key: `openssl rand -base64 48 | tr -d '\n' | npx -y wrangler@4 secret put SESSION_SECRET`.
4. Open <https://github.com/settings/applications/new> (Settings, Developer settings, OAuth Apps, New OAuth App).
5. Homepage URL: your site. Authorization callback URL: `<your site>/auth/callback`. Leave "Enable Device Flow" off.
6. Copy the **Client ID**. Select **Generate a new client secret** and copy the secret.
7. Run each command and paste the value when it asks:

   ```sh
   npx -y wrangler@4 secret put GITHUB_CLIENT_ID
   npx -y wrangler@4 secret put GITHUB_CLIENT_SECRET
   ```

8. Build and deploy (see below).

Rotating `SESSION_SECRET` signs everyone out. After a schema change in `migrations/`, apply the migrations again (step 2).

`scripts/build-dist.mjs` copies only the public files into `dist/`: `index.html`, `app.js`,
`styles.css`, `lib/`, `problems/`, `vendor/`, `assets/` and `p/`. Notes, concepts, scripts, the Worker,
`PRODUCT.md`, `DESIGN.md` and agent folders stay out. Run `npm install` once first. Build and redeploy in one command:

```sh
node scripts/share-pages.mjs && node scripts/build-dist.mjs && npx -y wrangler@4 deploy
```

Add a new public file or folder to the `PUBLIC` list in `scripts/build-dist.mjs`, or the deploy leaves it out.

## Analytics

bigohno.dev sends product analytics to PostHog (EU cloud). `lib/relay.js` holds the setup.
Local copies and other hosts send nothing.

- The pages never depend on it. They load `lib/relay.js` with `import()` after the first render.
  If a content blocker drops the file, events go nowhere and the page works the same.
  Do not give an optional module a static import, and keep words such as "analytics" out of its path.
- PostHog loads first-party through the Worker: `/relay/static/*` goes to `eu-assets.i.posthog.com`,
  and the rest of `/relay/*` goes to `eu.i.posthog.com` (`worker/relay.js`).

- No cookies and no local storage for PostHog: persistence is `memory`, so no consent banner.
  Each page load is a new anonymous visitor.
- IP addresses: turn on "Discard client IP data" in the PostHog project settings. The client cannot do it.
- Autocapture and one `$pageview` per route, with the clean path.
- Session replays mask every input except the rewrite drill's code editor. Replays need "Record user sessions" on in the project.
- Events: `problem_shown`, `first_pick`, `answer_checked`, `opener_result`, `ladder_reset`,
  `rewrite_submitted`, `rewrite_result`, `language_changed`, `theory_section_viewed`,
  `share_clicked`, `sign_in_clicked`, `signed_in`.
- Answers carry the problem, the picks, whether they were right, and the time taken.
- After GitHub sign-in, the visitor is identified by GitHub login, with the avatar URL.
- Share links carry `?ref=share`.

## Routes

Clean paths with the History API. Back, forward and reload work on each one.

- `/`: the opener on a first visit, the ladder after it.
- `/p/<id>/`: one problem on its own, with no ladder. A returning visitor's climb does not move.
- `/rewrite/<id>`: the rewrite drill. `/rewrite` opens the first problem.
- `/u/<login>`: a shared result (rendered by the Worker).

Old hash links (`#/ladder`, `#/guess/<id>`, `#/change/<id>`) move to their clean path on load.

## Link previews

`scripts/share-pages.mjs` holds `SITE_URL`, the one place for the public address. It writes the
`og:` and `twitter:` tags in `index.html` and one copy of the app page per ladder problem at
`p/<id>/index.html`, with that problem's title and preview tags. The app opens `/p/<id>/` as that problem
on its own. The share action after a solo hit or a clear of the hardest problem uses them. Result pages at
`/u/<login>` carry their own tags and image (see Hosting).

1. Change `SITE_URL` when the public address changes. It is `https://bigohno.dev/` now.
2. Run `node scripts/share-pages.mjs`.
3. To redraw the 1200x630 card, edit `scripts/og-card.html` and run
   `CHROME=/path/to/chromium node scripts/og-image.mjs` (needs `playwright-core`).

## How the rewrite drill measures complexity

User code runs in a Web Worker. A test that does not return within 5 seconds counts as
endless, and the whole check stops after 15 seconds. Cancel check stops it at once.

1. Tests: the function runs on the problem's fixed test cases.
2. Large inputs: the problem's `gen(n)` builds inputs at several sizes. Your output must match
   the reference solution at every size.
3. Growth: `lib/engine.js` rewrites your code with acorn. Every loop pass and function call
   counts as one operation. Built-ins that hide a loop (`includes`, `indexOf`, `slice`,
   `sort`, `split`, ...) add their real cost. Array literals, `push`, new object keys and
   `Set`/`Map` entries count as allocations. Recursion depth counts as space.
4. `lib/complexity.js` fits the counts against O(1), O(log n), O(√n), O(n), O(n log n), O(n²),
   O(n³), O(2ⁿ) and O(n·2ⁿ), and picks the curve that keeps `count / f(n)` flattest.

The time verdict uses counted operations, which are exact. Wall-clock time is shown too, but a
browser is too noisy to use it for the verdict. Space is an estimate: it counts total
allocations, not peak live memory, and it does not see string concatenation with `+`.
Rewrites run in JavaScript only.

## Add a problem

Problems are plain ES modules in `problems/`: `problems/guess/` for the ladder, `problems/change/` for the rewrite drill,
`problems/daily/` for the daily function.
`problems/index.js` lists them and sets the ladder.


1. Copy a file in `problems/guess/` or `problems/change/` and edit it.
2. Add its id to `problems/index.js`. A guess problem also goes on one rung of `ladder` in
   the same file (rung 1 is the easiest, rung 7 the hardest).
3. Run `node scripts/check-problems.mjs`. It checks the annotations, runs every change-mode
   start and reference, and fails if the measured classes differ from the declared ones.
4. Run `node scripts/share-pages.mjs` to write the problem's `p/<id>/` page, and open a pull request.

Class ids: `1`, `logn`, `sqrtn`, `n`, `nlogn`, `n2`, `n3`, `2n`, `n2n`.

### Daily problems

A daily problem has the guess fields plus `fn`, `tests`, `gen` and `sizes` (as in change mode).
Append its id to the end of `daily` in `problems/index.js`; an edit in the middle moves every later day.
`scripts/check-problems.mjs` runs the JS tests and measures the growth against `time` and `space`
(`measure: "time"` skips space where the engine counts total allocations, not peak memory).
It runs the same tests in Python and compiles the C version with `cc -fsyntax-only`.
Daily problems get no `/p/<id>/` page, so their answers are not indexed.

### Annotations

Code in `code.js`, `code.python`, `code.c` and `reference` carries notes after `@@`:

```
for (const x of nums) {   @@ [n] Runs once per element.
  total += x;             @@ Constant work per pass. ]
}
```

- Text after `@@` is the note shown next to that line after the answer.
- `[label]` at the start of a note opens a loop bracket with multiplier `label`.
- Each `]` at the end of a note closes one bracket after that line. A note must not otherwise
  end with `]`.

A guess problem needs all three: `code.js`, `code.python` and `code.c`. The C version passes
the length in and spells out what a JS built-in hides: a copy is `malloc` plus `memcpy`, a
search is a loop. When `summary` names a JS built-in, `langSummary.c` gives the C wording.

### Change-mode fields

| Field | Meaning |
|---|---|
| `fn` | Function name the user must keep. |
| `from`, `target` | `{ time, space }` class ids. A target may name only one of them. |
| `start` | Code shown in the editor. |
| `reference` | Annotated solution, revealed after a pass or on request. |
| `tests` | `[{ args: [...], expected }]`. |
| `gen` | `(n, rand) => args`. `rand(k)` is a seeded integer in `[0, k)`. Build the worst case. |
| `sizes` | Input sizes to measure. The start code must finish at the largest one. |
| `compare` | Optional. `"unordered"` ignores array order. |

## Files

- `index.html`, `styles.css`, `app.js`: the site.
- `lib/engine.js`, `lib/worker.js`: instrumentation and the measurement run.
- `lib/complexity.js`: classes, the curve fit and the annotation parser.
- `problems/`: 19 guess problems, 9 change problems and 55 daily problems.
- `scripts/build-dist.mjs`: copies the public files into `dist/` for the deploy.
- `worker/`, `wrangler.jsonc`: the `bigohno` Worker: routing, GitHub sign-in (`auth.js`, `session.js`),
  results in D1 (`results.js`, `migrations/`), the result page (`pages.js`) and its og image (`og.js`).
- `scripts/test-worker.mjs`: the Worker test with a mock GitHub.
- `vendor/`: CodeMirror 5 and acorn, vendored so the site works offline.
- `docs/screenshots/`: screenshots of both modes: desktop, dark mode and mobile.
- `DESIGN.md`: the visual system (ruled index cards in a cobalt card box).
- `PRODUCT.md`: product notes for the impeccable design skill.
- `.claude/skills/impeccable`, `.claude/agents/`: the third-party impeccable design skill (Apache 2.0, see its `SKILL.md`), vendored for the agents that built the design.
- `docs/ux-findings.md`: findings from a cold-visitor UX test.
