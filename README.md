# Complexity Trainer

A small static site for practising Big-O time and space complexity.

- **Ladder** (the default): the page opens on a hard function and asks its time and space
  complexity. A miss drops you to rung 1 of 7; each right answer moves you up one rung, until
  you beat a hard one again. After every answer, carets under the code and a note per line
  show why, with the correct growth curve drawn against the one you picked.
- **Change drill**: rewrite a function to hit a target complexity. The site runs your code
  against test cases, compares it with a reference on large inputs, and measures how it grows.

There is no build step and no backend.

## Run it

The page loads problem files as ES modules, so it needs an HTTP server. Opening
`index.html` from disk does not work.

1. `cd` into this folder.
2. Run `python3 -m http.server 8765` (or `npx serve -l 8765`).
3. Open <http://localhost:8765>.

To share it from a machine without a public address, put a tunnel in front of the server, for
example `ssh -R 80:localhost:8765 nokey@localhost.run` or `cloudflared tunnel --url http://localhost:8765`.

## How the change drill measures complexity

User code runs in a Web Worker, so slow or endless code is stopped after 15 seconds.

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
- `vendor/`: CodeMirror 5 and acorn, vendored so the site works offline.
- `docs/screenshots/`: screenshots of both modes: desktop, dark mode and mobile.
- `DESIGN.md`: the visual system (ruled index cards in a cobalt card box).
- `PRODUCT.md`: product notes for the impeccable design skill (`.claude/skills/impeccable`).
