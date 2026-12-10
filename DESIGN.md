---
name: Complexity Trainer
description: Big-O practice on ruled index cards, graded in place in violet pen.
colors:
  desk: "oklch(92.5% 0.018 250)"
  card: "oklch(99.4% 0.003 250)"
  card-back: "oklch(96.6% 0.01 250)"
  ink: "oklch(22% 0.03 258)"
  ink-2: "oklch(40% 0.03 258)"
  ink-3: "oklch(51% 0.025 258)"
  rule: "oklch(86% 0.045 240)"
  rule-soft: "oklch(91% 0.03 240)"
  edge: "oklch(84% 0.02 252)"
  header-rule: "oklch(62% 0.19 22)"
  box: "oklch(39% 0.135 256)"
  box-deep: "oklch(33% 0.12 257)"
  box-hover: "oklch(46% 0.13 256)"
  box-ink: "oklch(97% 0.01 250)"
  box-ink-2: "oklch(84% 0.045 252)"
  primary: "oklch(43% 0.15 256)"
  primary-ink: "oklch(98.5% 0.005 250)"
  pen: "oklch(47% 0.2 302)"
  pen-wash: "oklch(95% 0.03 302)"
  highlighter: "oklch(92% 0.16 100)"
  highlighter-edge: "oklch(80% 0.15 95)"
  highlighter-ink: "oklch(25% 0.04 90)"
  good: "oklch(48% 0.13 152)"
  good-wash: "oklch(94.5% 0.05 152)"
  bad: "oklch(54% 0.2 25)"
  bad-wash: "oklch(95% 0.03 25)"
  tab-easy: "oklch(87% 0.1 165)"
  tab-medium: "oklch(84% 0.1 62)"
  tab-hard: "oklch(84% 0.1 2)"
  tab-ink: "oklch(26% 0.04 258)"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 84"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 86"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.15
    fontVariation: "'wdth' 88"
  panel-title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.3
    fontVariation: "'wdth' 88"
  body-lg:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: "28px"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 80"
  annotation:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: "28px"
  code:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "28px"
    fontFeature: "'liga' 0, 'calt' 0"
rounded:
  hairline: "2px"
  card: "4px"
  tab: "6px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  pitch: "28px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "40px"
  button-default:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "40px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "40px"
  choice:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0 12px"
    height: "38px"
  choice-selected:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.highlighter-ink}"
  choice-correct:
    backgroundColor: "{colors.good-wash}"
    textColor: "{colors.good}"
  choice-wrong:
    backgroundColor: "{colors.bad-wash}"
    textColor: "{colors.bad}"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
  card-tab-easy:
    backgroundColor: "{colors.tab-easy}"
    textColor: "{colors.tab-ink}"
    typography: "{typography.label}"
    height: "22px"
    padding: "0 14px"
  card-tab-medium:
    backgroundColor: "{colors.tab-medium}"
    textColor: "{colors.tab-ink}"
  card-tab-hard:
    backgroundColor: "{colors.tab-hard}"
    textColor: "{colors.tab-ink}"
  rail-item:
    backgroundColor: "{colors.box}"
    textColor: "{colors.box-ink}"
    padding: "6px 8px"
  rail-item-current:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.highlighter-ink}"
    rounded: "{rounded.hairline}"
  mode-tab-current:
    backgroundColor: "{colors.box-ink}"
    textColor: "{colors.box-deep}"
    rounded: "{rounded.card}"
---

# Design System: Complexity Trainer

## Overview

**Creative North Star: "The Leitner Box"**

Practice is a deck of flashcards. Each problem is one white index card with pale-blue rules and one red header rule. The cards stand in a cobalt card box, which is the left rail. Code is written on the rules. The answer is graded onto the same card in violet pen.

The system is light and dense, like a desk under good light. The card is the only raised object. Everything else is flat: the desk, the rail, the answer controls. Colour carries meaning, not decoration. Each ink has one job, and no ink does two.

Nothing disappears on this desk. A wrong pick or a replaced cost stays visible under a drawn red-pen stroke. The world rejects two category defaults: the dark IDE clone with a neon accent, and the cream editorial page.

**Key Characteristics:**
- White ruled cards on a pale blue-grey desk, held by a cobalt rail.
- One 28px ruled pitch for code, notes, task text and brackets.
- One red rule under every card head.
- Violet pen for annotations, highlighter yellow for the current selection, green and red for grading.
- Divider-tab stock (mint, apricot, pink) for difficulty.
- Archivo with its narrow widths for headings and labels. JetBrains Mono for code.

## Colors

The palette is stationery: card stock, blue rules, a cobalt box, and four inks with fixed jobs. All values are OKLCH and live as custom properties on `:root`. Dark mode redefines every token under `prefers-color-scheme: dark`. The dark desk is near-black navy, the card is dark slate, and each ink lightens to keep its role.

### Primary
- **Card-Box Cobalt** (`box`): the rail background. Its deeper step (`box-deep`) is the mode-switch well and the rail footer line. Its lighter step (`box-hover`) is the rail hover state.
- **Cobalt Ink** (`primary`): the primary button, the focus ring, the editor cursor, the "yours" growth line, the progress bar and the deck "start" link. It is a little lighter and more saturated than the box so a button reads against the desk.

### Secondary
- **Teacher's Violet** (`pen`): every annotation. Line notes, loop brackets, bracket multipliers, the target cost in Change mode, the matching bracket in the editor, and sample notes on the welcome cards. Its wash (`pen-wash`) marks the hovered row across gutter, code and note.
- **Highlighter Yellow** (`highlighter`): the current selection only. The selected answer chip, the current rail item, the mobile problem select, text selection and editor selection.

### Tertiary
- **Grading Green** (`good`, `good-wash`): a right answer, a passed check, a passed test, a met target.
- **Red Pen** (`bad`, `bad-wash`): a wrong answer, a failed check, the cancel stroke.
- **Divider-Tab Stock** (`tab-easy` mint, `tab-medium` apricot, `tab-hard` pink, with `tab-ink`): difficulty tabs on cards and on rail groups. Mint also fills the solved tick in the rail.

### Neutral
- **Desk** (`desk`): the page behind the cards.
- **Card Stock** (`card`): the card face, buttons, chips. **Card Back** (`card-back`) is the second card in the stack and the segmented-control well.
- **Ink ramp** (`ink`, `ink-2`, `ink-3`): body text, secondary text, line numbers and hints.
- **Blue Rule** (`rule`, `rule-soft`): the ruled lines, list dividers, chart grid, progress track.
- **Edge** (`edge`): control borders.
- **Header Rule** (`header-rule`): the one red line under each card head.

### Named Rules
**The One Highlighter Rule.** Highlighter yellow marks the current selection and nothing else. A status, a warning or an emphasis never uses it.

**The Violet Pen Rule.** Violet is the marking pen. It writes annotations on the card and never paints UI chrome. Blue cannot do this job, because blue is the cobalt primary.

**The Grading Ink Rule.** Green and red mean right and wrong. They never decorate, and difficulty never uses them.

## Typography

**Display Font:** Archivo (with system-ui, sans-serif)
**Body Font:** Archivo (with system-ui, sans-serif)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo, monospace)

**Character:** Archivo is a variable grotesque with a width axis. Headings set it narrow (80% to 88%) so titles sit compact on the card. Labels set it narrowest. JetBrains Mono writes the code, with ligatures off so each operator reads as typed.

### Hierarchy
- **Display** (700, 40px, 1.06, width 84%): the welcome headline only. 31px on phones.
- **Headline** (700, 30px, 1.1, width 86%): the problem title on the red rule. 25px on phones.
- **Title** (700, 22px to 26px, width 86% to 88%): reference card heads and welcome deck card heads. The verdict head is 19px at width 90%.
- **Panel title** (700, 15px, width 88%): heads of result panels and the answer row labels.
- **Body large** (500, 17px, 28px line): the Change task text, set on the ruled pitch. Max 70ch.
- **Body** (400, 15px, 1.5): default text. Verdict and reference prose run 15px to 15.5px at 1.55, max 72ch.
- **Label** (700, 12px, 0.05em, uppercase, width 80%): divider-tab text on cards and rail groups, and the Time/Space label before a target.
- **Annotation** (italic 500, 14.5px, 28px line): violet line notes. Bracket multipliers are italic 600 at 15px.
- **Code** (400, 14px, 28px line, ligatures off): code on the card and in the editor. Line numbers are 12px in `ink-3`, tabular.

### Named Rules
**The Italic Variable Rule.** Complexity classes set the variable in italic (O(*n* log *n*)). Superscripts sit at 0.68em so they never break the line pitch.

## Layout

The shell is a two-column grid. A 264px sticky rail holds brand, the Guess/Change mode switch and the problem list. The main column has 40px padding and a 1200px max width.

The card is the unit of layout. Code renders on a grid of four columns: bracket gutter, line numbers (2.6em), code (max-content) and notes (min 20ch). Every row is one 28px pitch. The Change workbench puts the editor card (1.15fr) beside a column of result cards (0.85fr, min 300px), 24px apart.

The answer area sits under the card, 28px down. Each answer row has a 112px label column, and actions and verdict align to that column at 126px.

Spacing steps are 6px (chip gaps), 12px, 16px, 24px (card inner padding), 28px (the pitch and section gaps) and 40px (page padding).

Breakpoints:
- At 1060px the workbench stacks into one column.
- At 760px the rail becomes a top bar with a highlighter-yellow select. Notes wrap under their code line. The Check button bar docks to the bottom of the screen. Card padding drops to 16px.

### Named Rules
**The Ruled Pitch Rule.** Every code line, note, bracket and task line snaps to the 28px pitch, with a 1px blue rule at the bottom of each row. New card content that holds lines sits on the same rules.

## Elevation & Depth

Depth is a hybrid. The card is the only lifted object. It carries one soft, cobalt-tinted shadow. The first card on a page has a second card behind it, offset 7px down and right and turned 0.5deg, so the problem reads as the top card of a stack. Controls are flat with a 1px contact shadow at most.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 1px 1px oklch(30% 0.05 258 / 0.08), 0 12px 28px -14px oklch(30% 0.08 258 / 0.32)`): every card and the stacked card behind it.
- **Contact** (`box-shadow: 0 1px 2px oklch(30% 0.05 258 / 0.18)`): the pressed segment and the current mode tab.
- **Docked bar** (`box-shadow: 0 -1px 0 edge, 0 -10px 24px -12px oklch(30% 0.08 258 / 0.3)`): the phone action bar only.

### Named Rules
**The One Raised Object Rule.** Only cards lift. The desk, the rail, chips and buttons stay flat.

## Shapes

Corners are small and sharp, like cut card stock. Cards, buttons and chips use 4px. Tabs and segmented wells use 6px, with only the top corners rounded on divider tabs. The current rail item and progress bar use 2px. Loop brackets are drawn as a 2px violet line open on the right, with 7px rounded corners.

### Named Rules
**The Red Header Rule.** Every card head ends in a single 2px red rule. Problem cards, the editor bar, result panels and the welcome deck cards all carry it.

**The Cancel, Don't Erase Rule.** A wrong choice or a replaced cost gets one drawn 2px red stroke at -4deg, across 62% of the height. Never use `text-decoration: line-through`, and never hide the cancelled value.

## Components

### Buttons
Plain and firm, like a stamp on a desk.
- **Shape:** gently squared (4px), 40px tall, 16px side padding, 600 weight at 14.5px.
- **Primary:** cobalt with near-white text. Hover mixes 14% ink into the cobalt.
- **Default:** card stock with an edge border. Hover darkens the border to `ink-3`.
- **Quiet:** no border, `ink-2` text. Hover lifts the text to `ink`.
- **Press:** all buttons move 1px down on active. Disabled is 50% opacity.
- **Keyboard hint:** an outlined mono key cap (11px, 3px radius, 65% opacity) inside the button.

### Answer Chips
The complexity classes are a row of cards to pick from.
- **Rest:** card stock, edge border, 38px tall, min 66px wide, 500 weight at 15.5px.
- **Selected:** highlighter yellow fill, highlighter edge, 700 weight.
- **Correct:** green wash, 2px green border, green text, and a 16px green tick disc at the top-right corner.
- **Wrong:** red wash, red border, red text, and the red-pen cancel stroke.
- **After grading:** unpicked chips go transparent and `ink-3`.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** card stock.
- **Shadow Strategy:** card lift (see Elevation & Depth).
- **Head:** 22px 24px 12px padding, ending in the red header rule.
- **Difficulty tab:** a 22px divider tab that stands on the top edge, 28px from the right. Mint, apricot or pink, with narrow uppercase label text.

### Inputs / Fields
- **Segmented control:** an edge-bordered card-back well (6px radius, 2px padding). The pressed segment is card stock with a contact shadow and 600 weight. It switches the code language.
- **Editor:** CodeMirror on the card, with the 28px rules behind the lines. Cursor is 2px cobalt. Selection is highlighter yellow at 70%.
- **Focus:** a 2px cobalt outline with 2px offset on every focusable element.

### Navigation
- **Rail:** cobalt background, near-white text. Items are 14px rows with a 1px faint divider and a 14px status ring. Hover uses `box-hover`.
- **Current item:** highlighter yellow, dark ink, 600 weight.
- **Solved item:** the ring fills mint with a tick, and the title dims to `box-ink-2`.
- **Groups:** each difficulty group opens with a divider tab and a tabular count.
- **Mode switch:** two tabs in a `box-deep` well. The current tab is near-white with cobalt text.
- **Phone:** the rail becomes a top bar. The list becomes a highlighter-yellow select.

### Verdict
The grade written under the answers. A card-stock box with a 2px border in green or red, a 19px head in the same ink with an icon, and 15.5px prose in `ink-2`.

### Grading In Place (signature)
On Check, the card marks itself. Violet notes write in row by row with a left-to-right clip reveal (560ms, 70ms stagger). Loop brackets draw down (520ms, 140ms per depth), then their multipliers fade in. Motion uses `cubic-bezier(0.16, 1, 0.3, 1)`. Reduced motion collapses all durations to 1ms.

### Result Panels and Growth Chart
Change mode files results on cards beside the editor. Each panel has a 15px head on the red rule and an `ink-3` aside. Checks and tests are lists divided by blue rules, with green or red icons. The growth chart draws your code as a 2.5px cobalt line and the starting code as a 1.5px dashed `ink-3` line, on blue-rule gridlines.

## Do's and Don'ts

### Do:
- **Do** set every line of code, notes and task text on the 28px ruled pitch.
- **Do** end every card head with the 2px red header rule.
- **Do** write annotations in violet pen (`pen`), italic Archivo.
- **Do** keep highlighter yellow for the current selection only.
- **Do** cancel wrong or replaced values with the drawn red stroke and leave them readable.
- **Do** mark difficulty with mint, apricot and pink divider-tab stock.
- **Do** set complexity variables in italic and keep superscripts at 0.68em.
- **Do** redefine every new colour token for dark mode.

### Don't:
- **Don't** build a dark IDE clone with a neon accent, or a cream editorial page.
- **Don't** use highlighter yellow for status, warnings or emphasis.
- **Don't** use blue for annotations; blue is the cobalt primary.
- **Don't** use green or red for anything except grading.
- **Don't** strike values with `text-decoration: line-through`.
- **Don't** lift anything except cards.
- **Don't** turn on code ligatures.
