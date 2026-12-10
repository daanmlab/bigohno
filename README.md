# Complexity Trainer

A small static site for practising Big-O time and space complexity.

- **Ladder** (the default): the first visit opens on one hard function, with no ladder on
  screen. Right or wrong, the ladder then starts from the beginning. Each right answer
  brings a harder problem and each miss an easier one. After every answer, carets under the code and a note per line
  show why, with the correct growth curve drawn against the one you picked.
- **Rewrite drill** (code name `change`, route `#/change`): rewrite a function to hit a target complexity. The site runs your code
  against test cases, compares it with a reference on large inputs, and measures how it grows.

The trainer itself runs in the browser and needs no account. On bigohno.dev a Cloudflare Worker adds one
optional feature: sign in with GitHub to share a result page at `/u/<login>`.

## Run it

The page loads problem files as ES modules, so it needs an HTTP server. Opening
`index.html` from disk does not work.

1. `cd` into this folder.
2. Run `python3 -m http.server 8765` (or `npx serve -l 8765`).
3. Open <http://localhost:8765>.

A plain static server serves `/` and `/p/<id>/` only. A reload on `/rewrite/<id>` needs the Worker's
fallback, and sign-in needs the Worker too. For the full site, run
`node scripts/build-dist.mjs && npx -y wrangler@4 dev` and open <http://localhost:8787>.

To share it from a machine without a public address, put a tunnel in front of the server, for
example `ssh -R 80:localhost:8765 nokey@localhost.run` or `cloudflared tunnel --url http://localhost:8765`.

## Hosting

- Live at <https://bigohno.dev>. `www.bigohno.dev` answers with a 301 to the same path on `bigohno.dev`.
- Host: a Cloudflare Worker named `bigohno` with static assets. `wrangler.jsonc` holds its config.
  Both domains are custom domains of the Worker, so Cloudflare manages their DNS records and certificates.
- Domain: `bigohno.dev`, registered at Cloudflare Registrar on the owner's Cloudflare account.
  Its DNS zone is on the same account.
- The ngrok URL is only a local preview of this machine. Do not share it.

`worker/index.js` runs first on every request:

- `www` goes to the apex domain with a 301.
- `/auth/login`, `/auth/callback`, `/auth/logout`: sign in with GitHub (see below).
- `/api/me` and `/api/progress`: the signed-in user's result.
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

#### Owner setup (once)

`SESSION_SECRET` is already set. Sign-in answers 503 "Sign-in is not set up yet" until these steps are done.

1. Open <https://github.com/settings/applications/new> (Settings, Developer settings, OAuth Apps, New OAuth App).
2. Application name: `Complexity Trainer`.
3. Homepage URL: `https://bigohno.dev`.
4. Authorization callback URL: `https://bigohno.dev/auth/callback`.
5. Leave "Enable Device Flow" off. Select **Register application**.
6. Copy the **Client ID**. Select **Generate a new client secret** and copy the secret.
7. In this folder, run each command and paste the value when it asks:

   ```sh
   npx -y wrangler@4 secret put GITHUB_CLIENT_ID
   npx -y wrangler@4 secret put GITHUB_CLIENT_SECRET
   ```

8. Open <https://bigohno.dev>, answer the first function and select **Sign in with GitHub to share**.

To rotate the session key (this signs everyone out): `openssl rand -base64 48 | tr -d '\n' | npx -y wrangler@4 secret put SESSION_SECRET`.
After a schema change in `migrations/`: `npx -y wrangler@4 d1 migrations apply bigohno --remote`.

`scripts/build-dist.mjs` copies only the public files into `dist/`: `index.html`, `app.js`,
`styles.css`, `lib/`, `problems/`, `vendor/`, `assets/` and `p/`. Notes, concepts, scripts, the Worker,
`PRODUCT.md`, `DESIGN.md` and agent folders stay out. Run `npm install` once first: the Worker bundles `@resvg/resvg-wasm`. Build and redeploy in one command:

```sh
node scripts/share-pages.mjs && node scripts/build-dist.mjs && npx -y wrangler@4 deploy
```

Add a new public file or folder to the `PUBLIC` list in `scripts/build-dist.mjs`, or the deploy leaves it out.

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

1. Copy a file in `problems/guess/` or `problems/change/` and edit it.
2. Add its id to `problems/index.js`. A guess problem also goes on one rung of `ladder` in
   the same file (rung 1 is the easiest, rung 7 the hardest).
3. Run `node scripts/check-problems.mjs`. It checks the annotations, runs every change-mode
   start and reference, and fails if the measured classes differ from the declared ones.

Class ids: `1`, `logn`, `sqrtn`, `n`, `nlogn`, `n2`, `n3`, `2n`, `n2n`.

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
- `problems/`: 19 guess problems and 9 change problems.
- `scripts/build-dist.mjs`: copies the public files into `dist/` for the deploy.
- `worker/`, `wrangler.jsonc`: the `bigohno` Worker: routing, GitHub sign-in (`auth.js`, `session.js`),
  results in D1 (`results.js`, `migrations/`), the result page (`pages.js`) and its og image (`og.js`).
- `scripts/test-worker.mjs`: the Worker test with a mock GitHub.
- `vendor/`: CodeMirror 5 and acorn, vendored so the site works offline.
- `docs/screenshots/`: screenshots of both modes: desktop, dark mode and mobile.
- `DESIGN.md`: the visual system (ruled index cards in a cobalt card box).
- `PRODUCT.md`: product notes for the impeccable design skill (`.claude/skills/impeccable`).
