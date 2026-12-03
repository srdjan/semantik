# Plan: fixes from the UX audit

Source: `docs/reports/ux-audit.md` (commit 46a8fca). The owner approved the
recommended options of D1 to D5 on 2026-12-01:

- D1 B: correct the product text, the metadata, the version, the lockfile, the
  `files` list and the CLI messages. Keep the technical names `alloy.css`,
  `alloy.*`, `alloy-table`, `alloy-css` and the bin `alloy-check`.
- D2 B: style and document link tabs in the existing `.tabs` row, with no new
  class. The example keeps its radio tabs.
- D3 A: stick the bulk bar under the 65px header.
- D4 A: build a prototype of a search popover. The kit change waits for the
  result of the prototype.
- D5 A: apply UX1, UX2, UX5, UX6, UX8, UX9, UX12, UX14, UX18, UX23 and UX25.

## Rules for each unit

- Before each bug fix, write a test that fails because of the bug. Run it and
  see the failure. Then fix, and see the test pass.
- Test through the public surface: the CLI, the checker output, or the page in
  Playwright. Assert literal expected values.
- Each fix gets its own commit on main, with explicit paths in `git add`. End
  the message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  Never push. Never branch.
- Before each commit, run `npm test` and each touched e2e spec in all six
  Playwright projects.
- A deliberate change that a census test reports gets a recorded reason in
  `test/fixtures/locators.json` (`changes`, `skip` or `geometrySkip`), with
  the UX label. Do not delete a check to make it pass.
- After a change to `scss/`, run `npm run build` and commit `dist/` with the
  source.

## Units

The units run one after another in the main working tree, because the tests
of one unit read files of another (`dist/alloy.css`, `bin/check.mjs`).

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U1 Checker and CLI | Sonnet | `bin/check.mjs`, `bin/cli.mjs`, `test/check.test.mjs`, a new `test/cli.test.mjs`, `ai/alloy-css/reference.md` (the two UX2 examples only) | `npm test` passes; the two new rules report on the old example markup | 60 |
| U2 Kit styles | Sonnet | `scss/components/_drawer.scss`, `_check.scss`, `_float-label.scss`, `_tabs.scss`, `dist/`, e2e specs and fixtures | `npm test` and the touched e2e specs pass in six projects | 60 |
| U3 Docs and metadata | Sonnet | `README.md`, `docs/migration.md`, `ai/alloy-css/SKILL.md`, `ai/alloy-css/reference.md`, `package.json`, `package-lock.json` | `npm test` passes; `npm pack --dry-run` lists no file under `docs/` except `docs/migration.md` | 50 |
| U4 Example page | Sonnet | `example.html`, `test/e2e/example.spec.mjs`, census support per D6 | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html` pass | 70 |
| U5 Search prototype | Sonnet | `demos/search-popover/` only (gitignored) | Measured results at 375px and 1280px, reported to Opus | 40 |
| U6 Search popover | Sonnet | `scss/components/_popover.scss`, `dist/`, `example.html`, e2e specs | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html` pass | 60 |

U4 starts with the frozen census copy (decision D6). U5 writes no tracked
file.

### U1 Checker and CLI

- UX1 rule: a `button` or `input` whose plain `popovertarget` value names an
  element in the same file with `popover="manual"` and `role="status"` or
  `role="alert"` must have `popovertargetaction` with the value `show` or
  `hide`. A button inside the popover that it names is exempt.
- UX2 rule: a `td` with `data-hide="stacked"` that holds a `button` or an `a`
  is a problem. Correct the two examples in `reference.md` (near lines 519 and
  532) so that the docs test passes.
- UX18: `cli.mjs` with an unknown command prints `Unknown command: <name>` and
  the usage to stderr, exit code 2. No command prints the usage to stdout, exit
  code 0, as now.
- UX25: `skill --to` without a folder prints a usage error to stderr, exit
  code 2, and copies nothing.
- D1 B in the CLI: the skill message says "the semantic skill". The checker
  usage and error prefix say `semantic check`. A 1.x hint says `semantic:` in
  place of `2.0:`.

### U2 Kit styles

- UX9: `_drawer.scss` lines 109-110 use `--ink-primary-dark-1` and
  `--tint-primary-light-1` with the palette tokens as fallbacks.
- UX12: `prefers-reduced-motion: reduce` turns off the switch track and knob
  transitions and the float label transition.
- D2 B: an `a` in a `nav` row of `.tabs` has the tab look, and
  `a[aria-current="page"]` has the chosen-tab look, also in forced colours.
  Radio tabs do not change.

### U3 Docs and metadata

- `package.json`: `homepage` and `repository` point at
  `github.com/srdjan/semantic`; `author` is the owner; `files` lists
  `docs/migration.md` in place of `docs`.
- `package-lock.json`: version `0.1.0`.
- Product text says "semantic", not "2.0" or "Alloy CSS 2.0". "1.x" becomes
  "Alloy CSS 1.x" where the text needs the full name. The credit to Alloy CSS
  1.3.0 stays.
- README: the local command comes before the first `npx` command.
- `reference.md`: the UX5 result pattern after a POST (the page `title` and a
  callout without `role="status"`); D2 link tabs.

### U4 Example page

UX1 (`popovertargetaction="show"` on the 9 openers), UX2, UX3 (D3 A), UX5 (a
comment at the form), UX6 (Edit and Finish become links), UX8 (delete the
"Review them" label), UX14 (`autofocus` on Client), UX23 (`step="0.01"` on
Rate), and D1 B in the title, the description and the comments.

## Decision D6: the census page

With UX2 and UX8 applied, 37 of the 80 geometry census entries failed
(measured in Chromium). The owner chose option A on 2026-12-01. U4 first
copies `example.html` as it is at commit 46a8fca to
`test/fixtures/2x/example.html`. The geometry and style censuses then read
that frozen copy. `example.spec.mjs` and the new behaviour tests read the root
page. The frozen copy changes only when a kit change needs it.

Baseline before the fixes: `npm run test:e2e` passed 2,595 tests in 3.2
minutes.

## Decisions D7 and D8: the search popover (UX7)

The U5 prototype ([`demos/search-popover/results.md`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/search-popover/results.md)) fixed the three phone
defects in Chromium, Firefox and WebKit. The owner chose on 2026-12-01:

- D7 A: exclude `search` from `$panel` in `scss/components/_popover.scss`.
  Without this change the kit hides the closed popover with
  `display: none !important`, and the desktop search disappears.
- D8 A: no `autofocus` on the input. With it, each desktop page load opens
  the recent searches. A phone user taps twice: once to open, once to type.

### U6 Search popover

After U4. First the kit change with its test, then `example.html`: an opener
button before the search, `search` with `popover`, a close button inside it
with `popovertargetaction="hide"`, and the page CSS of the prototype. The
header `button[data-show="focus"]` goes. Not measured: the dark theme, real
iOS Safari, screen reader output. In WebKit focus goes to `body` after a
close. `overlays.spec.mjs` records the same WebKit behaviour for the dialog:
the bundled WebKit does not focus a button on a click.

The prototype hides the opener and the close button with `data-hide="md-up"`.
That value hides at 993px and wider, but the search is inline from 769px. U6
hides both buttons with a page rule at 769px and wider, and tests 800px.

## Decisions D9 to D12

The owner chose on 2026-12-01:

- D9 A: the README links `docs/reports/verification.md` by its repository
  URL, because the package does not ship `docs/reports/`.
- D10 A: at 576px and below, the bulk bar count row has the height of the
  toolbar filter field: 32px with a mouse, 40px on a touch screen. A tick then
  does not move the rows in WebKit, which has no scroll anchoring.
- D11 A: the reference teaches the popover search pattern.
- D12 A: the kit styles the popover search in `.shell > header`, so a page
  needs only markup.

## U8 Search popover in the kit

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U8 Search popover in the kit | Sonnet | `scss/components/_search.scss`, `scss/components/_popover.scss` (comment), `dist/`, a new fixture `test/fixtures/2x/search-popover.html`, `test/e2e/disclosure.spec.mjs`, `example.html`, `test/e2e/example.spec.mjs`, `ai/alloy-css/reference.md` | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html` pass | 60 |

U6 shipped a defect. After a scroll, the Search button opens the search at
the top of the document, out of view: at 375px after a 2000px scroll the box
is [0,-2000,375,812], in all three engines. The kit rule
`search { position: relative }` overrides the UA `position: fixed` of a
popover, and the top layer turns `relative` into `absolute`. The kit rule
of U8 sets `position: fixed` below 769px.

The kit finds the opener as the button directly before the search, and the
close button as the first button inside the search. The focus pattern
(`button[data-show="focus"]` and `search tabindex="-1"`) stays for existing
pages. The frozen census copy `test/fixtures/2x/example.html` does not change.

## U9 Hide the page behind the open search

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U9 Hide the page behind the open search | Sonnet | `scss/components/_search.scss`, `dist/`, `test/fixtures/2x/search-popover.html`, `test/e2e/disclosure.spec.mjs`, `ai/alloy-css/reference.md` | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html test/fixtures/2x/search-popover.html` pass | 40 |

A proxy check of screen reader output found a defect of U8. The proxy is the
Playwright accessibility snapshot, the native Chromium accessibility tree and
the Tab order, measured in [`demos/a11y/`](https://github.com/srdjan/semantic/tree/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/a11y). Below 769px the open search covers
the screen, but Tab leaves it. In Chromium and Firefox, Tab after the last
recent search goes to the header buttons behind the search. In WebKit, Tab
after the field goes to the fields in `main`. The search stays open, so the
focused control is not visible: a probable WCAG 2.4.11 failure. The Chromium
accessibility tree also keeps `main` while the search is open.

U9 hides, while the search is open, the other children of `.shell` and the
other children of the header. The opener stays, so Esc returns the focus to
it. A prototype that also hid the opener left the focus on `body` after the
open and after Esc, in all three engines.

A rule that hid `.shell` itself and showed the search again also worked in
Chromium. It was rejected: the visible search then has a hidden ancestor, and
the Firefox and WebKit accessibility trees for that case are not measured.

Remaining after U9: in Chromium each Tab cycle stops once on the opener,
which the search covers. Not measured: the native accessibility trees of
Firefox and WebKit, and real VoiceOver output.

## U10 Hide the recent searches from 769px

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U10 Hide the recent searches from 769px | Sonnet | `scss/components/_search.scss`, `dist/`, `test/e2e/disclosure.spec.mjs`, `test/e2e/example.spec.mjs`, `ai/alloy-css/reference.md` | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html` pass | 30 |

This unit closes the last part of UX7. From 769px the header search is an
inline field. Focus in the field shows the panel of recent searches over the
page, and Esc does not hide the panel. This is a probable WCAG 1.4.13 failure.

The owner chose D13 B on 2026-12-01: from 769px the kit hides the panel in the
header search, for the popover pattern and for the focus pattern. The kit adds
the panel to the `display: none !important` list in `alloy.utilities`.

The rejected option A made the search a popover at every width, with
`autofocus`. A prototype in [`demos/d13/`](https://github.com/srdjan/semantic/tree/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/d13) was measured in Chromium, Firefox
and WebKit at 1280px. Esc then closed the search and returned the focus to
the opener. But Tab left the centered panel, the search stayed open, and the
panel covered the focused `Filter` field. The U9 rule at every width stopped
this, but the whole page behind the panel went blank. Option A also reversed
D8 A and the inline desktop search of D12 A.

Remaining: a `data-show="focus"` panel in a `search` outside the shell header
still shows over the page, and Esc does not hide it.
The base panel rule (`position: absolute`, 4px below the field) now has no
test, because only a `search` outside the shell header uses it.

## U11 Show a focus panel outside the header in the flow

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U11 Show a focus panel outside the header in the flow | Sonnet | `scss/components/_search.scss`, `dist/`, `test/fixtures/2x/disclosure.html`, `test/e2e/disclosure.spec.mjs`, `ai/alloy-css/reference.md` | `npm test`, `npm run test:e2e` and `node bin/cli.mjs check example.html test/fixtures/2x/disclosure.html` pass | 30 |

This unit closes the gap that U10 left. A page can put a `data-show="focus"`
panel in a `search` outside the shell header. The kit showed that panel over
the page at every width, and Esc could not hide it: a probable WCAG 1.4.13
failure. No page in this repository did this.

The owner chose D14 A on 2026-12-01: the kit deletes the rule that puts the
panel over the page, so the panel shows in the flow and covers no content.
Below 769px the header panel took its padding from that rule. The header rule
now sets the padding itself, so the phone layout does not change. A test locks
the phone padding at the value measured before the change.

The deleted rule also drew a surface on the hidden header panel. So the parity
census entry `show-on-parent-focus` in `test/fixtures/locators.json` failed on
21 properties. Opus measured the new values in Chromium, Firefox and WebKit, at
375px, 768px and 1280px, in the three themes. The values do not change with the
engine or the width. The entry lists them as change 22 in section 9 of
`docs/plan.md`: transparent background, no border, no radius and no padding.
The border colours equal the text colour of each theme.
