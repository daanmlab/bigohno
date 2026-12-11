# Cold-visitor UX test: merged findings (4 agy testers)

Number = how many of 4 testers hit it.

## Blockers for a social link
1. (4/4) ngrok free warning page before the site; LinkedIn's preview bot gets the ngrok error page. Fix: real domain + static host (see domain item).
2. (2/4) No link preview: no og:/twitter: tags or image, every problem shares the same URL, no share button after clearing the top rung.

## Design-intent questions (owner decides)
3. (4/4) Cold start on rung 7/7 with no context reads as broken or hostile. Option: keep it, add one line ("Start at the top. Miss, and climb back from 1.").
4. (1/4) A half-miss (time right, space wrong) also resets to rung 1. Feels punishing to juniors.

## Bugs and polish (clear fixes)
5. (3/4) After Check, feedback (charts, help:, note:) is clipped below the fold in an inner scroll box; not keyboard-scrollable; phone bottom bar covers it.
6. (2/4) Enter on a focused choice is swallowed / deselects; no arrow or 1-9 keys; focus drops to body after advancing; double-Enter skips the feedback.
7. (3/4) Change drill editor traps Tab (no Escape out).
8. (2/4) Infinite loop shows "error: 0 of 0 tests fail" after ~6 s; no cancel. Should say timed out.
9. (1/4) iOS: tapped choice turns black-on-black (sticky :hover).
10. (1/4) 200% zoom: code squeezed into a 50 px slit (100vh lock).
11. (2/4) Slow 3G: 6 s blank; CodeMirror loads blocking in head on every page; ~40 requests.
12. (1/4) Landscape phone: top answer row unreachable.
13. (3/4) Change drill silently drops Python and hides the switch; "change drill" label unclear.
14. (2/4) Passing rewrite auto-scrolls past the win.
15. (2/4) Small tap targets (JS/Py 32x25), ladder link hidden at 360-375 px, overlapping chart labels, stray blank line in Python rung 7, no h1/skip link, transitions ignore reduced motion.

## What landed well
Inline compiler-style carets and the growth curves were the share hook for all 4; algorithm answers held up under expert scrutiny; the live op counter correctly caught new Set(nums) as O(n).

