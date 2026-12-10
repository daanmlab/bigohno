---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: Complexity Trainer app (index.html)

Scope: the whole single-page app: welcome, Guess mode, Change mode. Visitor mode: Operate.
Audience and job: one developer practising Big-O alone in short laptop sessions. Read a function, name its cost, learn why line by line; rewrite a function to a target cost and have it measured.
Constraints: static, no build step; keep all 19 Guess and 9 Change problems, the editor, tests and growth chart working.
Unresolved: none. Run was unattended (dispatched worker); the assigned direction was taken without a decision page.

## Direction contract

THESIS: Practice is a deck of flashcards. Each problem is one ruled index card; the code is written on its blue rules, and the answer is graded onto the same card. Refuses the category default: a dark IDE clone with a neon accent, and its opposite, the cream editorial page.

OWN-WORLD: Cobalt card-box rail (oklch ~40% 0.14 258) holding white ruled cards with pale-blue line rules and one red header rule. Difficulty uses divider-tab stock colours: mint (easy), apricot (medium), pink (hard). Medium is apricot, not canary, because canary collided with the highlighter. Violet ink writes every annotation (a teacher's marking pen; blue would merge with the cobalt primary, red and green are taken by grading). Highlighter yellow is reserved for the current selection and nothing else. Grading: green ink for right, red pen strokes that cancel wrong marks without hiding them. Archivo (with its narrow width for labels), JetBrains Mono for code.

STORY: The visitor picks a card from the box, reads the code on the rules, highlights one time and one space answer, and checks. The card is graded in place: brackets and notes are written beside each line. In Change mode the starting cost is cancelled in red pen and the target written beside it; the rewrite is measured and the result filed on cards beside the editor.

FIRST VIEWPORT: Left, the cobalt rail: brand, Guess/Change tabs, problem list grouped under coloured divider tabs with counts. Right, one large index card: title on the red rule, difficulty tab at the card's top edge, n definition, then the code on 28px rules with gutter and line numbers. Under the card, the Time and Space answer rows and the primary Check button. On phones the rail becomes a top bar with a select.

FORM: index-card flashcards (Leitner box); position 4 of 7 on the ordered list; seed:2f2f994d45fb8628.
Raises: from the jet-age ticket wallet, nothing disappears, it cancels: wrong picks and the replaced cost stay visible under a drawn red-pen stroke. From the orienteering map, one ink reserved for the active leg: highlighter yellow marks only the current selection. From the Crouwel grid specimen, a visible construction grid: every code line, note and bracket snaps to the card's ruled pitch.
Signature interaction: grading in place. On Check, the notes and cost brackets write onto the card row by row in violet ink, and the chosen chips get a green tick or a red cancel stroke.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
