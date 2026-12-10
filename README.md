# Complexity Trainer

A small static site for practising Big-O time and space complexity.

- **Ladder** (the default): the first visit opens on one hard function, with no ladder on
  screen. Right or wrong, the ladder then starts from the beginning. Each right answer
  brings a harder problem and each miss an easier one. After every answer, carets under the code and a note per line
  show why, with the correct growth curve drawn against the one you picked.
- **Rewrite drill** (code name `change`, route `#/change`): rewrite a function to hit a target complexity. The site runs your code
  against test cases, compares it with a reference on large inputs, and measures how it grows.

There is no backend. Local use needs no build step; the deploy copies the public files into `dist/`.

## Run it

The page loads problem files as ES modules, so it needs an HTTP server. Opening
`index.html` from disk does not work.

1. `cd` into this folder.
2. Run `python3 -m http.server 8765` (or `npx serve -l 8765`).
3. Open <http://localhost:8765>.

To share it from a machine without a public address, put a tunnel in front of the server, for
example `ssh -R 80:localhost:8765 nokey@localhost.run` or `cloudflared tunnel --url http://localhost:8765`.

## Hosting

- Live at <https://bigohno.dev>. `www.bigohno.dev` answers with a 301 to the same path on `bigohno.dev`.
- Host: a Cloudflare Worker named `bigohno` with static assets. `wrangler.jsonc` holds its config.
  Both domains are custom domains of the Worker, so Cloudflare manages their DNS records and certificates.
- Domain: `bigohno.dev`, registered at Cloudflare Registrar on the owner's Cloudflare account.
  Its DNS zone is on the same account.
- The ngrok URL is only a local preview of this machine. Do not share it.

`worker/index.js` runs first on every request. It sends `www` to the apex domain and passes all
other requests to the static assets. A path that is not in `dist/` gets a 404.

`scripts/build-dist.mjs` copies only the public files into `dist/`: `index.html`, `app.js`,
`styles.css`, `lib/`, `problems/`, `vendor/`, `assets/` and `p/`. Notes, concepts, scripts,
`PRODUCT.md`, `DESIGN.md` and agent folders stay out. Build and redeploy in one command:

```sh
node scripts/share-pages.mjs && node scripts/build-dist.mjs && npx -y wrangler@4 deploy
```

Add a new public file or folder to the `PUBLIC` list in `scripts/build-dist.mjs`, or the deploy leaves it out.

## Routes

- `#/`: the opener on a first visit, the ladder after it.
- `#/ladder`: the ladder at the saved place.
- `#/guess/<id>`: one problem on its own, with no ladder. A returning visitor's climb does not move.
- `#/change/<id>`: the rewrite drill.

## Link previews

`scripts/share-pages.mjs` holds `SITE_URL`, the one place for the public address. It writes the
`og:` and `twitter:` tags in `index.html` and one page per ladder problem at `p/<id>/index.html`.
Crawlers ignore the part after `#`, so those pages give each problem its own preview, then send
the visitor on to `#/guess/<id>`. The share action after a solo hit or a clear of the hardest problem uses them.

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

Code in `code.js`, `code.python` and `reference` carries notes after `@@`:

```
for (const x of nums) {   @@ [n] Runs once per element.
  total += x;             @@ Constant work per pass. ]
}
```

- Text after `@@` is the note shown next to that line after the answer.
- `[label]` at the start of a note opens a loop bracket with multiplier `label`.
- Each `]` at the end of a note closes one bracket after that line. A note must not otherwise
  end with `]`.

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
- `worker/index.js`, `wrangler.jsonc`: the `bigohno` Worker that serves `dist/`.
- `vendor/`: CodeMirror 5 and acorn, vendored so the site works offline.
- `docs/screenshots/`: screenshots of both modes: desktop, dark mode and mobile.
- `DESIGN.md`: the visual system (ruled index cards in a cobalt card box).
- `PRODUCT.md`: product notes for the impeccable design skill (`.claude/skills/impeccable`).
