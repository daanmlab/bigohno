---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: Complexity Trainer app (index.html)

Scope: the whole single-page app: the ladder drill (default; a first visit opens on one hard problem as a one-time opener with no ladder on screen) and the Change drill (secondary; labelled "rewrite drill"). Visitor mode: Operate.
Audience and job: one developer practising Big-O alone, on a laptop or a 390x844 phone, in short sessions. Read a function, name its time and space cost, read the why line by line, climb back after a miss; rewrite a function to a target cost and have it measured.
Constraints: static, no build step; keep all problem files, lib/complexity.js, lib/engine.js, the worker, the editor, tests and the growth measurement. Terminal feel is pinned (look only: no window chrome, no prompt, no scanlines). Owner addition: a small growth curve inside every complexity choice, and the correct curve against the picked one in the diagnostics.
Unresolved: none. The owner chose B2 from the decision page at /concepts/.

## Direction contract

THESIS: Code owns the screen, and the answer is checked like code. The function is set at display size on near-black; a miss prints compiler-style carets straight under the costly lines, at code size, with the reason beside them. Refuses the category default: a problem-statement panel beside a small editor, tabs, and a verdict toast.

OWN-WORLD: Near-black ground (oklch ~15% 0.006 260), white ink as the only interface colour, keywords dimmed to grey instead of syntax colours. Diagnostic colours live only in diagnostics and grading: error red, note blue, help green. Geist Mono, self-hosted, for everything. Hairline 1px borders, 4px radius, no shadows, no gradients. Growth curves are thin 1.5px monochrome strokes.

STORY: The visitor lands on a hard function with no home page. They pick a time and a space class (each choice shows its curve) and check. A miss prints carets and notes under every annotated line, an error summary, the picked curve against the true one, and a help line that drops them to rung 1. A right answer prints the same notes in blue and moves them up a rung. Clearing rung 7 offers another hard problem or the Change drill.

FIRST VIEWPORT: Top status line: brand left, seven-segment ladder and "rung 7/7" right, a Change drill link and JS/Python switch. Left stage: problem title line, then the code at up to 30px, scaled to fit the stage width, wrapping with a hanging indent below a 12px floor. Right rail (320px): time choices, space choices (3-column grid, curve plus label), the white Check button. On a phone the rail becomes a bottom sheet that stays on screen: choices in a 5-column grid and a full-width Check or Continue button.

FORM: compiler diagnostics fused with one function owning the screen; IMPECCABLE'S PICK (position 1 of 7 on the ordered list), fused with the vertical-feed challenger; seed:a59e2ea88ab264de.
Signature interaction: the code itself carries the diagnostic. Carets are generated from the line's own characters (spaces kept, every other character a caret), so they wrap exactly with the line, and the note prints under them.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
