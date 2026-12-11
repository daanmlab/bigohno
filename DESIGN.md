---
name: Complexity Trainer
description: One function at display size on near-black, checked like code with compiler-style carets.
colors:
  ground: "oklch(15% 0.006 260)"
  raise: "oklch(19% 0.008 260)"
  raise-2: "oklch(23% 0.01 260)"
  ink: "oklch(96% 0.004 250)"
  dim: "oklch(74% 0.01 260)"
  quiet: "oklch(64% 0.01 260)"
  rule: "oklch(31% 0.01 260)"
  rule-strong: "oklch(42% 0.01 260)"
  kw: "oklch(68% 0.012 260)"
  str: "oklch(84% 0.03 90)"
  err: "oklch(70% 0.18 27)"
  err-tint: "oklch(70% 0.18 27 / 0.12)"
  note: "oklch(77% 0.11 255)"
  help: "oklch(80% 0.14 155)"
  help-tint: "oklch(80% 0.14 155 / 0.12)"
typography:
  code-display:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1.7
  code-editor:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  diagnostic:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.7
  caret-note:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "clamp(12px, 0.52em, 15px)"
    fontWeight: 500
    lineHeight: 1.45
  title:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.2
  micro:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  hair: "1px"
  sm: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "32px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "13px 16px"
  button-primary-disabled:
    backgroundColor: "{colors.raise-2}"
    textColor: "{colors.quiet}"
    rounded: "{rounded.sm}"
    padding: "13px 16px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "13px 16px"
  choice:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 8px 6px"
    height: "52px"
  choice-hover:
    backgroundColor: "{colors.raise}"
  choice-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  choice-correct:
    backgroundColor: "{colors.help-tint}"
    textColor: "{colors.help}"
  choice-wrong:
    backgroundColor: "{colors.err-tint}"
    textColor: "{colors.err}"
  path-link:
    backgroundColor: "transparent"
    textColor: "{colors.dim}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
  path-link-current:
    backgroundColor: "{colors.raise-2}"
    textColor: "{colors.ink}"
  select:
    backgroundColor: "{colors.raise}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 34px 10px 12px"
  status-line:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.dim}"
    height: "52px"
    padding: "0 32px"
---

# Design System: Complexity Trainer

## Overview

**Creative North Star: "The Compiler's Margin"**

One function owns the screen, set at display size on a near-black ground. The answer is checked the way a compiler checks code. A miss prints carets straight under the costly characters, at code size, with the reason on the next line. A summary follows in compiler grammar: `error:`, `ok:`, `= note:`, `help:`. Nothing explains the code from a panel beside it. The explanation sits in the code.

The system is text-first and dense, a screen of characters. White ink is the only interface colour. Grey carries hierarchy. Red, blue and green appear only when the code is diagnosed or an answer is graded. Every surface is flat: hairline 1px borders, a 4px corner, no shadow. The terminal feel is the look only. There is no window chrome, no prompt, no scanline and no glow.

The world refuses the category default for coding drills: a problem panel beside a small editor, tabs, and a verdict toast.

**Key Characteristics:**
- One face, Geist Mono, at every size, ligatures off.
- Code is fitted to the stage width, up to 30px, and wraps with a hanging indent below a floor.
- Carets are made from the line's own characters, so they wrap exactly with the line.
- Diagnostic colours have one job each: red for error, blue for note, green for help and correct.
- Selection is inversion: ink ground, ground text.
- Growth curves are thin monochrome strokes inside every complexity choice.

## Colors

A monochrome blue-grey scale on near-black, with three diagnostic hues held in reserve.

### Primary
- **Terminal Ink** (`ink`): all primary text, the primary button fill, the selected choice fill, the current ladder segment, the true curve in a comparison plot, the text cursor and the focus ring. It is the only interface colour.

### Neutral
- **Near-Black Ground** (`ground`): the page, the phone bottom sheet, the editor body, and the text colour on ink fills.
- **Raise** (`raise`): hover fill for choices and path links, and the select fill.
- **Raise Two** (`raise-2`): the current path link, the pressed language segment, and the disabled primary button.
- **Dim Grey** (`dim`): secondary text: the status line, problem titles, field labels, `= note:` body text, context caret notes, plot captions.
- **Quiet Grey** (`quiet`): line numbers, comments, hints, done ladder segments, choice curves at rest, the dashed starting curve.
- **Keyword Grey** (`kw`): keywords, builtins and atoms. Syntax is shown by lightness, not by hue.
- **Hairline** (`rule`) and **Hairline Strong** (`rule-strong`): every 1px border and divider; the strong step is the hover border, scrollbar thumb and chart axis.
- **String Parchment** (`str`): string literals only. Its chroma (0.03) is low enough to read as warm grey.

### Diagnostic
- **Error Red** (`err`): `error:` keys, cost carets and notes on a miss, the wrong choice, the picked curve in a comparison plot, the failed ladder segment, failing test output, the struck starting cost in the change drill. `err-tint` (12% alpha) fills the wrong choice.
- **Note Blue** (`note`): `note:` and `= note:` keys, cost carets and notes on a right answer, context carets on a miss.
- **Help Green** (`help`): `ok:` and `help:` keys, the correct choice, the climbed ladder segment, the "hit" verdict. `help-tint` (12% alpha) fills the correct choice.

### Named Rules
**The One Ink Rule.** The interface has one colour, white ink. An active or selected control inverts to ink fill with ground text. It never takes a hue.

**The Diagnostics-Only Rule.** Red, blue and green appear only in diagnostics and grading: carets, caret notes, the summary block, graded choices, ladder results, test results and growth tables. A colour that is not reporting on code is a defect.

**The Grey Syntax Rule.** Keywords dim to grey; identifiers, operators and numbers stay ink. Strings take the one low-chroma warm tint. The code never competes with the diagnostic hues.

## Typography

**Display Font:** Geist Mono (with ui-monospace, SFMono-Regular, Menlo, monospace)
**Body Font:** Geist Mono
**Label/Mono Font:** Geist Mono

**Character:** One self-hosted variable mono face (weights 100 to 900) does everything. Hierarchy comes from size, weight and grey step, never from a second family.

### Hierarchy
- **Code Display** (400, fitted 12px to 30px, default 28px, line-height 1.7): the problem function in the ladder drill. Line numbers sit at 0.82em in a 3ch gutter.
- **Code Editor** (400, 17px, 13px on a phone, line-height 1.65): the change drill editor.
- **Body / Diagnostic** (400, 15px, 12px on a phone, line-height 1.7 in diagnostics): the summary block, the task text, targets. Diagnostic keys are 700. Measure stops at 72ch; prose blocks at 64ch.
- **Caret Note** (500, clamp(12px, 0.52em, 15px), line-height 1.45): the reason printed under a caret row. It scales with the code. A loop multiplier (`×n`) leads it in ink at 700.
- **Title** (400, 14px, 12px on a phone): the problem line, in dim with the name in ink at 600. Parts are separated by a middle dot.
- **Label** (400, 13px): status line, choice labels, verdict detail.
- **Micro** (400, 12px; 11px for chart text): field labels, plot captions, key hints, editor bar, growth table.
- **Verdict** (700, 15px): "Missed.", "Time missed." or the opener's "Most people miss this one. Start from the beginning." in red, or the hit line in green.

### Named Rules
**The One Face Rule.** Geist Mono at every size, `font-variant-ligatures: none`. A second family breaks the screen of characters.

**The Fitted Code Rule.** The function is as large as the stage width allows: capped at 30px (17px on a phone), and also capped so all rows fit the stage height. The floor is 12px on a phone and up to 20px on a desktop. Below the floor the code wraps, it never scrolls sideways. The size stays the same before and after an answer; a long diagnostic scrolls the page.

**The Hanging Indent Rule.** A wrapped code line hangs at its own indent plus 2ch. A wrapped diagnostic line hangs past its key: 8ch (7ch on a phone), and `= note:` / `= help:` sub-lines start at 10ch. Wrapped text always lines up on a character column.

## Layout

The desktop screen is a grid of two columns under a status line. The stage is fluid (`minmax(0, 1fr)`); the rail is fixed at 344px. The direction asked for a 320px rail; the build settled at 344px. The status line is 52px tall with a 1px hairline under it.

- **Page scroll:** the document scrolls, not an inner box, so Page Down, Space and arrow keys work. The status line is sticky at the top.
- **Stage:** padding 40px 48px 56px 40px, at least one screen tall. Its content centres vertically when short.
- **Rail:** padding 36px 32px 32px 0, gap 22px, sticky under the status line at one screen tall, content centred vertically with `safe center` so a short screen scrolls the rail instead of cutting off its top row.
- **More-below strip:** after an answer, while the `help:` line is out of view, a strip pins to the bottom of the stage (above the phone sheet): ground fill, 1px top hairline, "See why" in ink at 600 and a `page down` key hint. Selecting it scrolls to the summary.
- **Spacing rhythm:** 4px between chips and path links, 8px inside groups, 16px between grouped blocks, 22px to 32px between rail groups and diagnostic sections, 40px at the stage edge. Inline offsets inside code and diagnostics are in `ch`, not pixels.
- **Laptop heights** (below 760px tall): the stage and rail lose top padding and choices drop to 46px.
- **Phone** (760px wide and below): the status line drops to 46px with 16px gutters. The stage takes the rest of the screen above a bottom sheet. The sheet is the rail, sticky at the bottom of the screen, with a 1px top hairline, ground fill and safe-area padding. Choices go to a 5-column grid with short labels (`n log n`, not `O(n log n)`), at least 44px tall. After a check, the choice groups hide and the sheet holds the verdict, the graded line and one full-width button. The language switch moves from the status line to the title row.
- **Short screens** (560px tall and below: a landscape phone, 200% zoom): on a phone width the sheet flows after the code instead of sticking; on a desktop width the rail hides the choice groups after an answer.
- **Narrow phone** (380px and below): gaps tighten and ladder segments drop to 6px; every path link stays.
- **Touch targets:** path links, the brand and the language switch keep their small pills but extend their hit area to at least 44px tall with a transparent `::after`.
- **Reduced motion:** every transition and animation is off, and scrolling jumps instead of gliding.

## Elevation & Depth

The system is flat. There is no `box-shadow` anywhere. Depth is tonal: `raise` and `raise-2` sit 4 and 8 lightness points above the ground and mark hover, current and pressed states. Regions are separated by 1px hairlines, not by fills.

### Named Rules
**The No-Lift Rule.** Nothing floats. No shadow, no blur, no glow. A state change is a tonal step or an ink inversion.

## Shapes

One corner radius, 4px, on every control: buttons, choices, path links, the segmented switch, the select, the editor frame. Inner segments of the switch use 3px so they sit inside the 1px border. Ladder segments are 26 by 6px bars (9 by 5px on a phone) with a 1px corner. The focus ring is a 2px ink outline at 2px offset. Borders are always 1px; the only heavier strokes are the 2px red strike on a replaced cost and the 2px text cursor.

**The Hairline Rule.** Every border is 1px, in `rule` at rest and `rule-strong` on hover. A heavier border means the element is a state, not a container.

## Components

### Buttons
Solid, quiet, and one per decision.
- **Shape:** gently squared (4px).
- **Primary:** ink fill, ground text, 600 weight, 15px, padding 13px 16px, full rail width. A key hint (`enter`, `⌘ enter`) follows in 12px at 400 and 60% opacity.
- **Disabled:** `raise-2` fill, `quiet` text. The Check button stays disabled until both a time and a space class are picked.
- **Quiet:** transparent, 1px hairline, ink text at 400. Hover strengthens the border. Used for Reset and Reference in the change drill.
- **Phone:** the change rail lays its three buttons in one row at 2fr 1fr 1fr, 13px, key hints hidden.

### Chips (complexity choices)
A choice is a small growth chart with its label under it.
- **Style:** transparent fill, 1px hairline, 4px corner, 13px label, at least 52px tall. A 16px-tall curve sits above the label: a 1.5px `quiet` stroke with round caps, each class normalised on its own over n = 1 to 16, lifted 8% off the bottom edge so a flat class still shows.
- **Grid:** three columns with a 4px gap on desktop; five columns with a 3px gap on a phone.
- **Hover:** strong border and `raise` fill, 120ms.
- **Selected:** ink inversion, 600 weight; the curve strokes in ground.
- **Graded:** the correct class in green border, green text and `help-tint`; the wrong pick in red border, red text and `err-tint`. The curve takes the same hue. Other choices disable to `quiet` with `rule-strong` curves.
- **Group header:** a 12px dim field name ("time", "space") and nothing else. No gloss.

### Navigation (status line)
- **Style:** one 52px line, 13px dim text, 1px hairline under it. The brand is "complexity trainer" with the first word in ink at 600.
- **Path links:** dim text, 4px corner, 5px 10px padding. Hover takes `raise`; the current path takes `raise-2` and ink.
- **Language switch:** a 1px-bordered segmented control, 12px; the pressed segment takes `raise-2` and ink.
- **Ladder:** seven bars, 4px apart, with no word label and no count; its accessible name is "Progress". Bars below the current step are `quiet`, the current step is ink, steps above are `rule`. After a check, the result step shows `err` for a fall or `help` for a climb. The interface never says "rung" and never prints a level number.

### Inputs / Fields
- **Select:** `raise` fill, 1px hairline, 4px corner, padding 10px 34px 10px 12px, 14px. The chevron is drawn with two hard-stop background gradients in `dim`; there is no icon.
- **Editor:** a 1px-bordered frame with a 12px dim info bar (language, the name to keep, the current cost) above a CodeMirror body on the ground. Line numbers in `quiet`, cursor a 2px ink bar, selection a muted blue-grey, the matching bracket underlined in ink. Syntax follows the Grey Syntax Rule.

### Caret Rows (signature)
The diagnostic is drawn on the code.
- After an answer, every annotated line gets a caret row under it. The row copies the line's own characters with spaces kept and every other character replaced, so it wraps exactly where the line wraps. It is set in the code size at 700.
- A cost line (it opens a loop or states a growth term) uses `^`. A context line uses `-`.
- On a miss, cost carets and notes print in `err` and context carets in `note`. On a right answer, cost carets and notes print in `note` and context carets in `quiet`.
- The caret note prints on the next row, indented to the line's own indent.
- **Motion:** carets and notes print left to right once, a 520ms clip-path reveal on an expo-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`), staggered 70ms per note. The summary block rises 6px and fades in 420ms after them. Both are off under `prefers-reduced-motion`.

### Diagnostic Block
The verdict, in compiler grammar.
- One line per check: `error: time is O(n²), not O(n)` with the key in red at 700, or `ok: space is O(1)` with the key in green.
- `= note:` sub-lines in dim text, the key in blue at 700, starting at 10ch.
- `help:` closes the block in green and says in plain words what comes next ("the next one is harder.", "the next one is easier.", or after the opener the rule: "a right answer brings a harder one; a miss, an easier one."). It names no level and no problem.
- The change drill adds bare `note:` lines for untargeted costs, `= help:` sub-lines, and a test list in 13px dim with failing output in red.

### Comparison Plots
- Two small plots (time, space) under the `= note:` line, 216 by 80px (166 by 64px on a phone), captioned "time · n = 1 to 16" in 12px dim.
- Both curves share one scale, so a slow class flattens against a fast one. The true class is a 1.6px ink line; a wrong pick is a 1.4px red line dashed 3 3. End labels sit at the right in 11px.

### Growth Chart (change drill)
- A log-log chart of counted operations, up to 520px wide. Grid lines in `rule`, axes in `rule-strong`, 11px `quiet` labels. Your code is a 1.6px ink line with 2.4px points; the starting code is a 1.4px `quiet` line dashed 4 4.
- A growth table follows: 12px tabular figures, right-aligned, a hairline under the header, slow rows in red.
- A 2px progress bar in `rule` fills with ink while the measurement runs.

### Sharing and the Result Page
- **Sign-in link:** "Sign in with GitHub to share" is a 13px `dim` text link with a `rule-strong` underline, never a second button. It sits under the share button, or alone under the primary button after the opener or a new best. Signed in, it becomes the quiet button "Share your result".
- **Account corner:** a 34px line (32px on a phone) fixed at the bottom left of every view: the app, the result page and the message pages. It spans the stage column, or the full width on a phone, with a `ground` fill and a `rule` hairline on top. Signed out it holds "Sign in with GitHub"; signed in, an 18px avatar (4px corner, hairline) and `@login`, which link to `/u/<login>`, then "Sign out". A "source" link to the public repository and a "daanbalm.com" link to the author's site sit at the right end in every state. Text is 12px `quiet`, the login `dim`, ink on hover. The layout reserves its height, so the sheet, the "see why" strip and the last control always sit above it. It is the last stop in the tab order. One module, `lib/account.js`, renders it for the app and the Worker pages.
- **Result page** (`/u/<login>`, rendered by the Worker with this stylesheet): the same stage and rail. The title row is a 40px avatar (4px corner, hairline) and `@login · problem · difficulty`. The opener function sits at display size with no carets, so the answer stays unspoiled. The verdict prints in compiler grammar: `ok:` for a hit, `error:` for a miss, `note:` before an answer.
- **Height bar:** one 6px bar, up to 32ch, `rule` track and `ink` fill, labelled "ladder" in `dim` at the 8ch key column. No count and no level number; screen readers get words ("partway up").
- **Preview image:** 1200x630, the same composition in the same tokens: avatar and login, the function at 30px, the verdict line, the bar, and `bigohno.dev`.

## Do's and Don'ts

### Do:
- **Do** fit the function to the stage with the Fitted Code Rule: up to 30px desktop, 17px phone, wrap below the floor.
- **Do** build caret rows from the line's own characters, `^` for cost and `-` for context, at code size.
- **Do** report results in the compiler grammar: `error:`, `ok:`, `= note:`, `help:`, with hanging indents in `ch`.
- **Do** show a selected or active state as ink inversion (`ink` fill, `ground` text).
- **Do** draw every curve as a thin round-capped stroke (1.4px to 1.6px), monochrome unless it is graded.
- **Do** keep the phone rail on screen as a bottom sheet with one full-width primary action.
- **Do** use 1px hairlines and the 4px corner for every control and frame.

### Don't:
- **Don't** use red, blue or green outside diagnostics and grading.
- **Don't** give keywords or identifiers a hue; only strings take the low-chroma warm tint.
- **Don't** add a second typeface or turn on ligatures.
- **Don't** add `box-shadow`, blur or glow, or fill a surface with a gradient.
- **Don't** put the explanation in a panel beside the code, or report a verdict in a toast.
- **Don't** add window chrome, title bars, traffic lights, a blinking prompt or scanlines. The terminal feel is the look only.
- **Don't** scroll code sideways; wrap it with a hanging indent.
