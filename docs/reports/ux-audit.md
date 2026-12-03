# UX audit of example.html and the developer onboarding

Date: 2026-12-01. Lenses: the Nielsen heuristics (ux-audit), the craft review
(web-app-designer), motion and feedback (web-game-designer) and the flow
critique (ux-expert). Fable and codex astra validated a first draft. The last
section records how this report resolves each of their points. This report
proposes fixes. It changes no code.

Labels: UX1 to UX26 are findings of this audit. D1 to D4 are decisions for the
owner. These labels are different from the U labels of the plan.

## UX Audit: Ledger, the invoicing page in example.html

### Context

- Target: `example.html` (the "Ledger" invoicing page), the kit components that
  it uses, and the developer path through `README.md`, `bin/cli.mjs`,
  `bin/check.mjs` and `ai/alloy-css/`.
- Primary user and task: a freelancer who checks unpaid invoices and reminds
  clients, often on a phone. Second user: a developer who adds the kit to a
  server-rendered app, often with an AI tool.
- Evidence inspected: the running page in Chromium through Playwright, served
  by `python3 -m http.server 8765`. Widths 1280px and 375px. At 375px the
  context had `hasTouch` and `isMobile`, so `(pointer: coarse)` matched. Light,
  dark (`dist/themes/dark.css`) and forced colours. Keyboard Tab, Esc and arrow
  keys. Source of the SCSS, the docs and the CLI.
  `node bin/cli.mjs check example.html` (exit 0). The web-app-designer
  disclosure checker on a copy of example.html. `npm pack --dry-run`.
- Screenshots: [`demos/ux-audit/`](https://github.com/srdjan/semantic/tree/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit).
- Limits: no Firefox or WebKit run, no real phone, no screen reader, no users
  and no analytics. Each score and severity is an expert assessment, not a
  measured user outcome. One evaluator set the score, so the score is not a
  release gate. The Android back gesture and the iOS keyboard were not tested.

### Summary

- Overall score: 72/100 (expert assessment, table below).
- Findings: 0 severity 4, 3 severity 3, 7 severity 2, 14 severity 1,
  2 severity 0.
- Top three: UX2 (a phone user cannot act on one invoice), UX3 (the bulk bar
  appears far above the viewport on a phone), UX4 (the rename to "semantic" is
  partial).

| Heuristic | Score | Main evidence |
| --- | --- | --- |
| H1 Visibility of system status | 6/10 | UX1, UX3, UX5, UX21 |
| H2 Match with the real world | 8/10 | Plain domain words; UX6 |
| H3 User control and freedom | 7/10 | UX7, UX10 |
| H4 Consistency and standards | 7/10 | UX4, UX8, UX9 |
| H5 Error prevention | 7/10 | Native `required`; Save draft skips validation; UX20, UX23 |
| H6 Recognition over recall | 8/10 | Counts on tabs; UX10, UX21 |
| H7 Flexibility and efficiency | 6/10 | UX2 |
| H8 Aesthetic and minimalist design | 8/10 | Clear focal point; UX9 |
| H9 Error recovery | 8/10 | The browser marks and focuses the invalid field |
| H10 Help and documentation | 7/10 | Full README and reference; UX2 docs, UX4, UX18 |

The page is strong on the platform: native elements, Esc and focus return on
the dialog, the drawer and the menus, and a stacked table that keeps the same
data. The score drops on H1 and H7, because the phone path loses the row
actions and the status feedback.

### Findings

#### UX1. A second Remind tap hides the "Reminder sent" toast

- Where: every opener of `#sent`. These are the bulk Remind (line 620), the row
  Remind icons (lines 688, 704, 736, 752), the Overdue Remind buttons (lines
  812, 822, 832) and "Remind all 3" (line 840).
- Heuristic: H1. Severity 2: the reminder goes out, but the confirmation
  disappears when the user reminds a second client.
- Observed: three clicks on one Remind gave open, closed, open. Fable repeated
  this, and with `popovertargetaction="show"` got open, open, open.
- Cause (confirmed by the source): a `popovertarget` button without
  `popovertargetaction` toggles the popover. The reference shows the correct
  markup (`ai/alloy-css/reference.md` line 485). The example does not follow
  it, and the checker does not catch it.
- Limit of the fix: "show" on an open popover does nothing. A second Remind
  then gives no new visual or spoken signal. Without a script, the static page
  cannot do better. A real app answers each Remind with a new page.
- Fix: add `popovertargetaction="show"` to the 9 openers. Add a checker rule:
  a button whose `popovertarget` names a `popover="manual"` element with
  `role="status"` or `role="alert"` must carry `popovertargetaction="show"` or
  `"hide"`. The rule checks the value, not only the presence.
- Effort: S.

| Before | After |
| --- | --- |
| `<button type="button" data-size="sm" popovertarget="sent">Remind</button>` | `<button type="button" data-size="sm" popovertarget="sent" popovertargetaction="show">Remind</button>` |

#### UX2. A phone user cannot act on one invoice, and the skill teaches this

- Where: the action cells of the All table (`td data-hide="stacked"`, 8 rows),
  the Remind cells of the Overdue table (lines 811, 821, 831), and the table
  examples in `ai/alloy-css/reference.md` (lines 519 and 532).
- Heuristic: H7, with H3 and H10. Severity 3: the core task on a phone has no
  direct path, and an AI tool that reads the skill copies the defect.
- Observed at 375px: no row action shows (Fable and this audit both measured
  0). On the Overdue tab, only "Remind all 3" remains.
- Expected: the stacked card keeps the actions of the row. The web-app-designer
  rule is "a different shape of the same data, never a second interaction
  model".
- Fix, measured in the browser at 375px with touch:
  - Overdue table: remove `data-hide="stacked"` from the 3 Remind cells. The
    Remind button (77 by 40px) stays on the top line of each card
    ([`demos/ux-audit/m-proto-overdue.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-proto-overdue.png)).
  - All table: replace `data-hide="stacked"` with `data-label="Actions"` on the
    8 action cells. The card gets an "Actions" line with the 40 by 40px icons
    ([`demos/ux-audit/m-proto.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-proto.png)). When the cells keep no attribute, the
    number wraps to "INV-" and "0148" ([`demos/ux-audit/m-proto-topline.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-proto-topline.png)).
  - Remove `data-hide="stacked"` from the two Actions header cells (lines 640
    and 800). Otherwise the shown action cells have no column header for a
    screen reader.
  - At 1280px Fable found every cell box and `::before` value the same before
    and after the change.
  - Docs: correct the two examples in `reference.md`. Add a checker rule: a
    `td[data-hide="stacked"]` that holds a `button` or an `a` is a problem.
- Effort: S.

| Before | After |
| --- | --- |
| `<td role="cell" data-hide="stacked"><span class="cluster">…Edit, Download…</span></td>` | `<td role="cell" data-label="Actions"><span class="cluster">…Edit, Download…</span></td>` |
| `<td role="cell" data-hide="stacked"><button type="button" data-size="sm" popovertarget="sent">Remind</button></td>` | `<td role="cell"><button type="button" data-size="sm" popovertarget="sent" popovertargetaction="show">Remind</button></td>` |

#### UX3. On a phone the bulk bar appears far above the viewport

- Where: `section.toggle`, the `div[role="status"]` that holds
  `[data-page-bulk]` (lines 597-624).
- Heuristic: H1. Severity 3: the tick seems to do nothing. Today the bulk bar
  is the only phone path to remind one invoice (UX2).
- Observed at 375px: after a tick on row 7, the bar top was at -705px in one
  run and at -813px in Fable's run. The value depends on the scroll position.
  The rows do not move, because scroll anchoring holds them.
- Expected: the bar is in view when the selection changes.
- Fix: decision D3. Measured results of the three options:
  - Option A (recommended): keep the order, and stick the bar under the header.
    Measured with a tick on row 7: the row stayed at the same position at
    375px and at 1280px. The bar sat directly under the sticky header and got
    the hits ([`demos/ux-audit/m-proto-under-header.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-proto-under-header.png)). The header is 65px
    tall at both widths, because it keeps 40px controls on a touch screen
    (`_button.scss` lines 181-186).
  - Option B: move the bar after the table, sticky at the foot of the
    viewport. It works at 375px. At 1280px a tick moved row 3 up by 64px under
    the pointer: the toolbar above the table hides when a row is ticked. CSS
    cannot change the DOM order for one width only.
  - Option C: stick the bar at the top over the header. No row moved, but the
    bar is as wide as the card, so the header shows at its edge
    ([`demos/ux-audit/m-proto-cab.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-proto-cab.png)).
  - The bar is 104px tall at 375px after `document.fonts.ready`, as in
    Fable's run. An earlier run of this audit measured 156px before the icon
    font loaded (see UX26).
- Effort: S.

| Before | After (D3 option A) |
| --- | --- |
| `<div role="status">` | `<div role="status" data-page-bulk-bar>` |
| No page rule | `/* The measured header height. */ [data-page-bulk-bar] { position: sticky; inset-block-start: 65px; z-index: 1; }` |

#### UX4. The rename to "semantic" is partial

- Where: the docs, the CLI, the checker, the dist files, `package.json` and
  `package-lock.json`.
- Heuristic: H4, with H10. Severity 3 before the package is published: each
  name is a public API, and a rename after publication breaks users.
- Observed:
  - Lines that contain "alloy": README 16, SKILL.md 5, reference.md 6,
    migration.md 7, cli.mjs 5, check.mjs 7, example.html 5.
  - The public names are `dist/alloy.css`, the layers `alloy.*`, the container
    name `alloy-table`, the bin `alloy-check`, the skill folder `alloy-css` and
    the page title "Alloy CSS example". `npx semantic check` prints its errors
    with the prefix `alloy-check:`.
  - `package.json` `homepage`, `repository` and `author` point at the upstream
    project.
  - The docs say "2.0". `package.json` says `0.1.0`. `package-lock.json` says
    `2.0.0`.
  - `package.json` `files` lists `docs`. `npm pack --dry-run` lists 59 files
    (192.5 kB packed), with `docs/plan.md` (185 kB) and every report.
  - `npx semantic skill` asks npm for a package named `semantic`. The README
    gives the local command only after the `npx` commands (line 236). If npm
    already has a package with that name, `npx` runs that package. This was not
    checked. To check it, run `npm view semantic`.
- Expected: one product name, one version, one repository, and a package that
  holds only what a user needs.
- Fix: decision D1.
- Effort: M.

#### UX5. The kit gives no pattern for the result of a form that a server receives

- Where: `dialog#new-invoice`, the submit button `value="send"`, and
  `reference.md`.
- Heuristic: H1, with H10. Severity 2: a developer gets no guidance for the
  result of a send, and the demo shows no result.
- Observed: the dialog closes with `returnValue` "send". Nothing else changes.
  Focus returns to the opener.
- Cause: the static page uses `form method="dialog"`, which sends nothing. A
  real app posts to the server. The kit documents no result pattern, and a
  popover cannot open on page load without a script.
- Fix: document a result pattern in `reference.md`. After the redirect, the
  server puts the result in the page `title`, which a screen reader reads on
  each navigation. It also renders a callout first in `main`. Text that is
  present at load is not a status change, so the callout needs no
  `role="status"`. In example.html, add a comment at the form that names this
  pattern.
- Effort: S.

```html
<title>INV-0150 sent | Invoices | Ledger</title>
…
<div class="callout" data-tone="success">
  <i class="material-icons" aria-hidden="true">check_circle</i>
  <p><b>INV-0150 is sent</b> to Okafor Legal.</p>
</div>
```

#### UX6. Edit opens "New invoice INV-0150"

- Where: the row Edit buttons (lines 656, 672) and "Finish INV-0149" (line
  903), all with `commandfor="new-invoice"`.
- Heuristic: H2, with H4. Severity 2: the user edits a draft and sees a form
  for a different invoice.
- Observed: the three controls open the dialog with the title "New invoice
  INV-0150". In one run, the dialog kept text from an earlier cancelled entry.
  Fable did not repeat that run.
- Fix: one static dialog cannot serve several invoices. In a server app, an
  edit is a page of its own. Change the three controls to links to the invoice,
  as the invoice numbers on the same rows already are. Keep the dialog for
  "New invoice" only.
- Effort: S.

#### UX7. The phone search opens on Tab and does not close on Esc

- Where: the header `search` (lines 478-496), `scss/components/_search.scss`.
- Heuristic: H3. Severity 2.
- Observed below 769px:
  - Tab alone opens the full-screen search (Fable measured this on the third
    Tab).
  - Esc does not close it (two tests).
  - Tab leaves the search and closes it, so a keyboard user is not trapped.
  - The 40 by 40px "Close search" chevron closes it, and focus then lands on
    `body`.
  - On desktop, Esc does not hide the recent searches.
- Cause (confirmed by the source): the overlay follows focus
  (`data-show="focus"`, `tabindex="-1"`). Esc does not move focus.
- Probable: the Android back gesture leaves the page instead of closing the
  search. A desktop user at high zoom probably gets the full-screen search on
  Tab. Both need a check.
- Fix: decision D4.
- Effort: M.

#### UX8. "Review them" takes no focus and renames the Overdue tab

- Where: the overdue callout, `<label for="tab-overdue" data-variant="secondary">`
  (lines 583-584), and the Overdue radio (line 591).
- Heuristic: H4, with keyboard and screen reader access. Severity 2.
- Observed: the label takes no focus (`tabIndex` -1). The Overdue radio has two
  labels, so its accessible name is "Review them Overdue 3" (Fable, ARIA
  snapshot). The keyboard path is Tab to the tab row and Right arrow.
- Fix: delete the label from the callout. The Overdue tab is directly below
  the callout, so a tap on the tab is the same one action. A link is not a fix
  in the static page, because no server can answer `?status=overdue`.
- Effort: S.

#### UX10. The chosen tab is lost on reload in Chromium, and no link opens it

- Where: `.tabs` (radio tabs), `scss/components/_tabs.scss`.
- Heuristic: H3, with H6. Severity 2: a shared link always shows "All".
- Observed in Chromium: after a reload the checked radio is "All". Arrow keys
  work. Firefox can restore form state on reload, so the result there can
  differ (not tested).
- Cause: the kit rule "Tabs are radio buttons" (SKILL.md rule 7). The state
  lives in the form control, not in the URL. The web-app-designer rule is "put
  what the reader is looking at in the URL".
- Fix: decision D2.
- Effort: M.

#### UX23. The Rate field rejects cents

- Where: `dialog#new-invoice`, `<input id="rate" type="number" min="0">`
  (line 1040).
- Heuristic: H5. Severity 2: a valid rate such as 95.50 blocks the form.
- Observed: with the value 95.5, `validity.stepMismatch` is true and
  `checkValidity()` is false. The field has `inputmode="decimal"` but no
  `step`, so the step is 1. The Hours field has `step="0.5"`.
- Fix: add `step="0.01"`.
- Effort: S.

#### UX9. In the dark themes the current drawer item is a near-white block

- Where: `scss/components/_drawer.scss` lines 105-111.
- Heuristic: H8, with H4. Severity 1: a look defect on every dark page with the
  drawer. The contrast of the text stays high.
- Observed: the item is rgb(79, 37, 177) text on rgb(248, 245, 255), on an
  aside of rgb(64, 64, 69) ([`demos/ux-audit/d-dark.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/d-dark.png)).
- Cause (confirmed by a grep): these two declarations are the only uses of a
  light or dark palette token without its `--tint-*` or `--ink-*` theme
  fallback. Both themes define the fallbacks (`dist/themes/dark.css` lines 25
  and 127).
- Effort: S.

| Before | After |
| --- | --- |
| `color: var(--color-primary-dark-1);` | `color: var(--ink-primary-dark-1, var(--color-primary-dark-1));` |
| `background-color: var(--color-primary-light-1);` | `background-color: var(--tint-primary-light-1, var(--color-primary-light-1));` |

#### UX11. The row checkbox label is 20px wide on a touch screen

- Where: `td > label` in the All table.
- Heuristic: H7. Severity 1.
- Observed: on a coarse pointer the label is 20 by 44px (Fable measured). The
  kit gives it the 44px height (`_check.scss` lines 133-137). Only the width
  is below the 44px bar of the web-app-designer review.
- Fix: under `(pointer: coarse)`, give `td > label` inline padding, and measure
  the result against the next target.
- Effort: S.

#### UX12. Two transitions ignore reduced motion

- Where: `scss/components/_check.scss` lines 96 and 107 (the switch track and
  knob, 0.3s) and `scss/components/_float-label.scss` line 31 (0.15s).
- Heuristic: H8. Severity 1.
- Observed: neither rule has a `prefers-reduced-motion` guard. The popover,
  dialog, toast, drawer, skeleton and details rules all have one.
- Fix: add the two guards. The knob animates `inset-inline-start` and the
  label animates `inset-block-start`, `font-size` and `line-height`. A
  `translate` knob works in LTR, in RTL and with `--switch-edge` (Fable
  measured), but its gain is not measured, so this report does not ask for it.
- Effort: S.

```scss
// _check.scss
@media (prefers-reduced-motion: reduce) {
  #{$switch},
  #{$switch}::before {
    transition: none;
  }
}

// _float-label.scss
@media (prefers-reduced-motion: reduce) {
  .float-label > label {
    transition: none;
  }
}
```

#### UX13. The toast text is singular, and the toast covers the activity panel

- Where: `#sent` (lines 1079-1085).
- Heuristic: H1. Severity 1.
- Observed: "Remind all 3" and the bulk Remind show "Reminder sent". The
  manual toast stays until the user closes it, over the Recent activity panel.
- Fix: use a text without a count, for example "Sent. You'll hear when it's
  opened." A manual toast cannot close itself without a script, so keep the
  close button.
- Effort: S.

#### UX14. The dialog puts first focus on the Close button

- Where: `dialog#new-invoice` (Close at line 993, Client at line 1002).
- Heuristic: H7. Severity 1: one extra Tab before the first field.
- Fix: add `autofocus` to the Client `select`.
- Effort: S.

#### UX16. In forced colours the primary button looks like the others

- Where: "New invoice" against "Export" ([`demos/ux-audit/d-forced.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/d-forced.png)).
- Heuristic: H4. Severity 1: the main action loses its emphasis for Windows
  high-contrast users. Fable did not repeat this check.
- Fix: open. A 2px border adds 2px of height, because the padding assumes a
  1px border (`_button.scss` line 51). A fix that keeps the height needs a
  prototype in forced colours.
- Effort: S to M.

#### UX18. The CLI gives no "unknown command" message

- Where: `bin/cli.mjs` lines 35-43.
- Heuristic: H9. Severity 1: `node bin/cli.mjs skil` prints the usage with
  exit 1, but not the reason.
- Fix: when a command is present, print `Unknown command: <name>` and the usage
  to stderr.
- Effort: S.

#### UX19. The note at the foot of the sidebar is clipped at the top of the page

- Where: the desktop sidebar, the demo banner (lines 442-445).
- Heuristic: H8. Severity 1, demo only: the banner pushes the sticky sidebar
  down. The aside spans 32px to 832px in an 800px viewport (Fable measured).
- Fix: delete the note if it repeats other content. Otherwise put the banner
  inside the shell header.
- Effort: S.

#### UX20. "Send invoice" is unclear when "Email it to the client now" is off

- Where: the dialog footer and the switch (lines 1061-1069).
- Heuristic: H5. Severity 1.
- Fix: rename the submit button "Create invoice". The switch then carries the
  email choice alone. A label that changes with the switch would put "Save
  invoice" next to "Save draft".
- Effort: S.

#### UX21. The bulk bar shows no count

- Where: `[data-page-bulk] > b` says "Selected invoices".
- Heuristic: H1. Severity 1.
- Observed: a CSS counter test showed 0. The probable cause is the style
  containment of the table query container (`_table.scss` line 10), which
  scopes counters. To confirm, move `counter-reset` and `counter-increment`
  inside the region. A count inside the region cannot show outside it.
- Fix: no simple CSS method was found. Keep the text.
- Effort: none.

#### UX22. Secondary, ghost and danger buttons have no press state on touch

- Where: `scss/components/_button.scss`. Only the primary variant has an
  `:active` rule (line 127). The hover rules apply only to a fine pointer.
- Heuristic: H1. Severity 1.
- Observed: no author press state on a coarse pointer. The browser tap
  highlight probably gives some feedback, because the kit does not reset it.
  This needs a check on a real phone.
- Fix: if the device check shows no feedback, add `:active` rules under
  `(pointer: coarse)`. They must exclude disabled controls and keep the toast
  button look.
- Effort: S.

#### UX24. A tooltip cannot be hovered or dismissed

- Where: `scss/components/_tooltip.scss` (`pointer-events: none` at line 32,
  the hide rules at lines 62-73).
- Heuristic: H3. Severity 1. This is also a WCAG 1.4.13 issue (content on
  hover or focus): the tip disappears when the pointer moves onto it, and Esc
  does not hide it without a move of focus. Confirmed from the source only.
- Fix: a CSS tip can become hoverable. It cannot be dismissed with Esc without
  a script. Document this limit in `reference.md`, and keep the text of each
  tip in the `aria-label` as today.
- Effort: S for the docs.

#### UX25. `skill --to` without a folder copies to the default folder

- Where: `bin/cli.mjs` lines 21-24.
- Heuristic: H5. Severity 1: a typo puts the skill in a folder that the user
  did not ask for.
- Fix: when `--to` has no value, print a usage error and exit 2, as the
  checker does for a usage error. The copy over an existing skill stays: the
  CLI prints "Updated", so this is the update path.
- Effort: S.

#### UX26. The page overflows sideways while the icon font loads

- Where: every `.material-icons` element.
- Heuristic: H8. Severity 1.
- Observed (Fable): at load, the page was 379px wide in a 375px viewport. The
  ligature text "notifications_none" was 177px wide. The overflow ended when
  the font loaded. If the font is blocked, the overflow probably stays (not
  measured).
- Fix: in the kit, `.material-icons { inline-size: 1em; overflow: hidden; }`.
  This was not tested.
- Effort: S.

#### Severity 0

- UX15. In the light theme the disabled "Previous" has a faint fill,
  rgb(248, 250, 251) on white. A change would touch every disabled control
  for a small gain. No fix.
- UX17. 45 lines hold `href="#"`, and the bulk Download button has no action.
  This is normal for a static demo. The comment at lines 453-454 is about the
  sidebar only.
- The disclosure checker reports four `show-modal` triggers without
  `aria-haspopup="dialog"`. Screen reader support for that value is mixed.
- The checker reports a `details-focus-leak` at line 1045. A Chromium Tab test
  skips the `textarea` in the closed `details`, so this is a false positive.
- The drawer has no close button inside it. The backdrop and Esc close it, and
  focus returns to the Menu button.
- Cancel is hidden at xs (`data-hide="xs"`). The Close button, Esc and the
  backdrop stay.

### Strengths

- Native elements carry the behaviour. The dialog, the drawer and the menus
  close on Esc, focus returns to the opener, and the modal dialog keeps focus
  inside. The manual toast closes only with its button, by design.
- The stacked table gives the same data a phone shape. The labelled lines read
  well ([`demos/ux-audit/m-table.png`](https://github.com/srdjan/semantic/blob/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos/ux-audit/m-table.png)).
- Touch sizing is correct: on a coarse pointer the fields have 16px text, the
  controls are 48px (sm 40px), and a checkbox label is 44px tall. Hover rules
  apply only to a fine pointer.
- The desktop hierarchy is clear. "New invoice" is the one primary action, and
  the overdue callout draws attention in the danger tone. The numbers agree
  with each other (24 = 3 + 10 + 2 + 9; overdue $4,860).
- Most motion is 300ms or less and uses opacity and transform. Under reduced
  motion, most components stop their movement; some fades stay.

### Recommendations

Effort: S is less than one hour, M is about half a day. These are expert
estimates, not measurements.

| Priority | Findings | Action | Effort |
| --- | --- | --- | --- |
| 1 | UX2 | Keep the row actions in the stacked table; correct the reference examples; add the checker rule | S |
| 2 | UX3 | Stick the bulk bar under the header (D3) | S |
| 3 | UX1 | Add `popovertargetaction="show"` to the 9 openers; add the checker rule | S |
| 4 | UX8 | Delete "Review them" | S |
| 5 | UX23 | Add `step="0.01"` to Rate | S |
| 6 | UX4 | Correct the metadata, the version and the package files (D1) | M |
| 7 | UX5 | Document the result pattern after a POST | S |
| 8 | UX6 | Make Edit and Finish links | S |
| 9 | UX10 | Document link tabs (D2) | M |
| 10 | UX7 | Change the phone search (D4) | M |
| 11 | UX9, UX11, UX12, UX14, UX18, UX25, UX26 | Small fixes in one pass | S each |
| 12 | UX13, UX16, UX19, UX20, UX22, UX24 | Fixes after a visual, device or design check | S each |

## Craft review (web-app-designer)

Verdict: not approved. One blocker stops approval.

- Blocker: UX2. The phone layout drops the row actions, so it is not the same
  product.
- Should-fix: UX1, UX3, UX5, UX6, UX7, UX8, UX10, UX23.
- Notes: the other findings.

The approval bar, item by item:

| Item | Result | Evidence |
| --- | --- | --- |
| Focal point and hierarchy | Pass | One primary button, the callout, then the table |
| Typography | Pass | Page title 28px (24px up to 576px), 14px rows, 12px muted heads |
| Colour | Pass | One purple accent and the danger tone |
| Depth | Pass | Cards with borders, one shadow level |
| States | Fail | UX1, UX3, UX5 |
| Motion | Pass, with UX12 | 150ms to 300ms, mostly transform and opacity |
| Disclosure | Pass, with UX7 | Native overlays, focus return |
| Same product on a phone | Fail | UX2 |
| Platform reuse | Pass | No hand-made control |
| No generic look | Pass | A domain page, not a hero and three cards |

Checks performed: a squint test at 1280px and 375px, the dark and forced
colours themes, a keyboard pass, a hit-area census at 375px with touch, and
the disclosure checker.

## Motion and feedback (web-game-designer lens)

The kit uses four durations: 150ms (popover, field, float label), 200ms
(dialog, toast, details), 250ms (drawer) and 300ms (switch). It uses `ease`
and `ease-out`. The set is small and coherent, so the kit needs no motion
tokens now. Add tokens only when a theme must change the motion.

The two gaps are UX12 (no reduced-motion guard) and UX22 (no author press
state on touch). The toast gives the main reward of the page: "You'll hear
when it's opened" promises a later notification. UX1 breaks that reward.

## Flow critique (ux-expert)

### Flow A: remind one overdue client on a phone

#### Overview

- Total user actions today: 5, plus 2 dead ends where the user looks and finds
  nothing.
- Friction hotspots: step 3 (no row Remind) and step 6 (the bar is far above
  the viewport).
- Retention gap: the user reminds all three clients, or gives up.
- Verdict: the most frequent phone task needs a detour through the All tab.

#### Step-by-step analysis

| Step | Action | Friction | Type | Drop-off risk | Problem | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Read the callout "3 invoices are overdue" | low | cognitive | low | None | None |
| 2 | Tap "Review them" | low | mechanical | low | No keyboard focus; renames the tab (UX8) | Tap the Overdue tab |
| 3 | Look for Remind on a card | high | cognitive | high | No row action (UX2) | UX2 |
| 4 | Tap the All tab | medium | mechanical | medium | A detour | UX2 removes it |
| 5 | Find the row and tick it | medium | mechanical | medium | A 20px-wide label (UX11) | UX11 |
| 6 | See no change | high | cognitive | high | The bar is far above the viewport (UX3) | D3 |
| 7 | Scroll up | medium | mechanical | medium | Lost place | D3 |
| 8 | Tap Remind | low | mechanical | low | A second Remind hides the toast (UX1) | UX1 |

#### Streamlined flow

Before: tap "Review them", tap All, tick the row, scroll up, tap Remind. That
is 5 actions and 2 dead ends. After UX2 and UX8: tap the Overdue tab, tap
Remind on the card. That is 2 actions and no dead end.

### Flow B: create and send an invoice

Before: open the dialog, Tab from Close to Client, fill the fields, tap Send.
The dialog closes with no result, and a rate with cents blocks the form. After
UX14, UX23 and UX5: focus starts on Client, cents pass, and the next page
names the sent invoice. The step count drops by one keystroke. The main gain is
certainty: the user knows that the invoice went out.

### Flow C: a developer adds the kit with an AI tool

Before: 6 steps. Read the README, clone, find `dist/alloy.css` (a second name),
run `npx semantic skill` (it fails while the package is unpublished, or runs
another package), find the local command on line 236, and see "Alloy CSS" in
the CLI output. After D1 and a moved note: 5 steps with no failed command.

## Decisions

D1. Product name before publication (UX4).

- A: rename every public name: `dist/semantic.css`, the layers `semantic.*`,
  the container `semantic-table`, the bin `semantic-check` and the skill
  folder. Choose this only after `npm view semantic` shows that the name is
  free. A clone user must then change the file and layer names.
- B (recommended now): correct the product text, `homepage`, `repository`,
  `author`, the version in both files, the `files` list and the CLI messages.
  Move the local command before the `npx` commands in the README. Keep the
  technical names (`alloy.css`, `alloy.*`, `alloy-table`, `alloy-css`) until
  the npm check settles A.
- C: defer to the publication work.

D2. Tabs for a server-rendered page (UX10).

- A: keep radio tabs only, and document that no link opens a tab.
- B (recommended): document link tabs for a server page in `reference.md`:
  links with `aria-current="page"` in the existing `.tabs` row, with no new
  class. The server renders only the current list. The static example keeps
  its radio tabs, because it has no server.
- C: replace radio tabs with link tabs.

D3. Place of the bulk bar on a phone (UX3).

- A (recommended): keep the order, and stick the bar under the 65px header.
  Measured: no row moves at either width.
- B: move the bar after the table, sticky at the foot. Measured: at 1280px a
  tick moves the rows up 64px under the pointer.
- C: stick the bar at the top over the header. Measured: no row moves, but the
  header shows at the edge of the bar.

D4. The phone search (UX7).

- A (recommended): make the phone search a popover that a search button
  opens, as the drawer does for the navigation. Esc closes it natively, focus
  returns to the button, and Tab no longer opens it. Build a prototype before
  the kit change.
- B: remove the full-screen mode, and keep the inline search. This is the
  smallest change, but Esc still does not hide the recent searches.
- C: keep the search, and document that Esc does not close it.

## Validation by Fable and codex astra

Fable read the source and ran Chromium at 375px and 1280px. Astra read the
source and ran the CLI. Its sandbox blocked a browser. Each point and its
resolution:

| Point | From | Resolution |
| --- | --- | --- |
| `show` on an open toast gives no new signal | both | Accepted; UX1 states the limit |
| The UX1 checker rule must check the value | astra | Accepted |
| UX1 severity 3 to 2 | both | Accepted: the reminder still goes out |
| UX2 Actions headers need `data-hide` removed | astra | Accepted |
| `reference.md` lines 519 and 532 teach the UX2 defect | Fable | Accepted; added to UX2 with a checker rule |
| UX3 severity 3 to 2 | both | Rejected: today the bar is the only phone path to remind one invoice |
| D3 option B | both | Rejected after measurement: at 1280px a tick moves the rows 64px |
| UX3 position -705px against -813px | Fable | Accepted: the value depends on the scroll position |
| UX4 counts are lines, not occurrences | Fable | Accepted |
| UX4 lockfile `2.0.0`; `files` ships `docs/` | astra, Fable | Accepted; confirmed with `npm pack --dry-run` |
| D1 option A is premature | both | Accepted; B is now the recommendation |
| UX5 is a demo limit, not a failed send | astra | Accepted; UX5 is now a docs gap, severity kept at 2 |
| UX5 result in the `title`, no `role="status"` | Fable | Accepted |
| UX6 one dialog cannot serve several invoices | astra | Accepted; the fix is now links |
| UX7 "traps a keyboard user" is wrong | both | Accepted; Tab leaves the search |
| Tab alone opens the full-screen search | Fable | Accepted; added to UX7 |
| D4 option B, inline search | astra | Kept as option B; A stays recommended because it also fixes the Tab problem |
| The Overdue radio is named "Review them Overdue 3" | both | Accepted; merged into UX8 |
| A query link cannot filter a static page | astra | Accepted; UX8 fix is a deletion, D2 B is docs only |
| Link tabs must add no class | Fable | Accepted |
| UX9 severity 2 to 1 | both | Accepted: a look defect with high text contrast |
| UX10 reload result can differ in Firefox | both | Accepted; UX10 now names Chromium |
| UX11 label is 44px tall | both | Accepted; only the width is short |
| UX12 drop the `translate` rewrite | both | Accepted; guards only |
| UX13 text without a count | astra | Accepted |
| UX15 drop the fix | both | Accepted; now severity 0 |
| UX16 a 2px border changes the height | astra | Accepted; the fix is open |
| UX17 the comment is about the sidebar only | astra | Accepted; now severity 0 |
| UX19 delete the note | astra | Accepted as the first option |
| UX20 "Create invoice" | astra | Accepted |
| UX21 "impossible without a script" is too broad | astra | Accepted; reworded |
| UX22 danger buttons also lack `:active` | astra | Accepted |
| Strengths: toast and Esc, the 40px heading, fades under reduced motion | astra | Accepted; corrected |
| The checker is not called `kit check` | Fable | Accepted |
| The score is not a gate | Fable | Accepted; stated in the limits |
| Rate field rejects cents | astra | Accepted after measurement; UX23 |
| Tooltips fail WCAG 1.4.13 | astra | Accepted from source; UX24 |
| `skill --to` without a value; copy over files | astra | Partly: UX25 covers the missing value; the copy is the update path |
| Icon text overflows while the font loads | Fable | Accepted; UX26 |
