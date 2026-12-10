# Product

<!-- impeccable:product-schema 1 -->

> First written from the owner's brief. Updated 2026-12-10 with the owner's answers to the
> redesign discovery round (Flow, Brand commitments, Anti-references).

## Platform

web

## Stack

delegated: static HTML/CSS/JS with no build step and no backend. The brief asked for
"static site or minimal stack, no backend unless needed". User code runs in the browser.

## Users

One person: the repo owner, a developer who practises Big-O analysis alone.
They struggle to see time and space complexity when they read code.
They use it on a laptop and on a phone in short practice sessions. Both must work.

## Product Purpose

Train the eye to read complexity from code.

## Flow

- The page opens straight on one function and asks its time and space complexity.
  No home page, no mode picker.
- The first function is one of the hardest problems. It is a one-time opener, shown on the
  first visit only, with no ladder on screen (owner decision, 2026-12-10).
- A wrong answer is expected ("Most people miss this one. Start from the beginning."). Right
  or wrong, the opener then starts the ladder from the beginning; a right answer also offers a share.
- Inside the ladder a right answer brings a harder problem and a miss an easier one. A
  returning visitor goes straight to the saved place. The interface never says "rung" and
  shows no level numbers: one quiet bar is the only progress indicator.
- After every answer, right or wrong, the site shows why, line by line.
- The "change the complexity" drill (rewrite a function to a target cost; the site checks
  correctness and measures growth) stays. It is a later step or a secondary path, never the
  entry.

Success: the owner reads a loop nest and names its cost without help.

## Positioning

The explanation is tied to the lines of the code, not to a paragraph next to it.
The rewrite drill measures the user's own code instead of trusting a self-report.
A miss costs a step: the user earns the hard problems back one step at a time.

## Capabilities and Constraints

- Problems are data files, so more can be added without code changes.
- At least 20 curated problems across easy, medium and hard.
- Languages: JavaScript and Python to read. Rewrites run in JavaScript (inferred: Python
  execution would need a large in-browser runtime).
- Growth measurement in a browser is noisy; the estimate counts operations where it can.

## Brand commitments

- Terminal-like feel (pinned by the owner). This is the look only: monospace rhythm, text-first
  density, a screen of characters. It is not a literal shell or REPL, and it has no fake window
  chrome, title bars, traffic lights or blinking-prompt theatre.

## Anti-references

- The previous index-card version: "too gimmicky".
- Costume, skeuomorphic metaphor and decoration of any kind.
- A cosplayed terminal: fake window chrome, CRT scanlines, glow.
- The old layout and the old DESIGN.md. The redesign is a replacement world. Keep the problem
  data and the checking logic.

## Evidence on Hand

No content exists yet. All problems are authored for this project.

## Product Principles

- The code is the main object on screen. Everything else annotates it.
- Show why, line by line, after every answer.
- Measure; do not guess.
- Fast loop: answer, learn, next.
