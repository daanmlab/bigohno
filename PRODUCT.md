# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's written brief. The owner was not reachable for an interview.
> Every fact below comes from that brief; items marked (inferred) are assumptions.

## Platform

web

## Stack

delegated: static HTML/CSS/JS with no build step and no backend. The brief asked for
"static site or minimal stack, no backend unless needed". User code runs in the browser.

## Users

One person: the repo owner, a developer who practises Big-O analysis alone.
They struggle to see time and space complexity when they read code.
They use it on a laptop in short practice sessions (inferred).

## Product Purpose

Train the eye to read complexity from code. Two drills:

- Guess the complexity: read a function, pick its time and space complexity, then read a
  line-by-line explanation.
- Change the complexity: rewrite a function to hit a target complexity. The site checks
  correctness against test inputs and estimates growth by running the code at several sizes.

Success: the owner reads a loop nest and names its cost without help.

## Positioning

The explanation is tied to the lines of the code, not to a paragraph next to it.
The rewrite drill measures the user's own code instead of trusting a self-report.

## Capabilities and Constraints

- Problems are data files, so more can be added without code changes.
- At least 20 curated problems across easy, medium and hard.
- Languages: JavaScript and Python to read. Rewrites run in JavaScript (inferred: Python
  execution would need a large in-browser runtime).
- Growth measurement in a browser is noisy; the estimate counts operations where it can.

## Evidence on Hand

No content exists yet. All problems are authored for this project.

## Product Principles

- The code is the main object on screen. Everything else annotates it.
- Show why, line by line, after every answer.
- Measure; do not guess.
- Fast loop: answer, learn, next.
