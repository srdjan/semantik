# Review fixes and design tokens plan

The owner accepted all 20 issues of the repository review of 2026-12-26 and added one part: design
tokens in clear groups, so that a developer can adapt the kit. Status: complete on local main, not
released. The work record at the end gives the result of each unit.

## Goal and limits

A page that passes the checker works on a phone and with scripts off. A developer changes the look
through tokens, not through page CSS. The vocabulary stays at 16 classes and 12 data attributes. The
checker keeps no dependency. A new checker rule must not report correct markup: when the file cannot
show the answer, the rule is silent. Do not regenerate a 1.x fixture.

## Track A: checker

Owner: `sonnet-implementer` in a worktree. The turn budgets are not measured. Each unit is one commit.
The files are `bin/check.mjs`, `test/check.test.mjs` and the named documents.

| Unit | Behavior | Acceptance |
|---|---|---|
| A1. Server tags | `<% %>`, `<? ?>`, `{{ }}` and `{% %}` are one opaque token between attributes and inside quoted and unquoted values. A dynamic `role` or `popovertargetaction` is accepted. If a server tag stands between attributes, a rule about a missing attribute is silent. A class value with a server tag stays skipped. README says so. | `<button <% if a.size > 0 %>disabled<% end %> data-variant="primry">` exits 1. `<a class="<%= x ? "on" : "off" %> made-up" data-size="huge">` reports only `data-size`. `<button data-tooltip="Edit" <%= attrs %>>` exits 0. An unclosed tag and JSX give the same result as before. |
| A2. Stacked tables | (a) A `td` or `th` with `data-hide="stacked"` holds no `select`, `textarea` or `input` that is not `type="hidden"`. (b) The cell of `details[data-fold]` has no `data-label`. (c) The parent of `table[data-stack]` has `role="region"` and `tabindex`. Rule (c) is silent without a parent in the file, in a template root, for a component parent and for a parent with server attributes. | Each broken pattern exits 1. A partial that holds only the table exits 0. `example.html` exits 0. At 768px a closed row of the documented fold example shows its order number. |
| A3. Hosts | A class that the CSS limits to an element reports on another element, as an attribute value does. | `<div class="choices">` prints `.choices  is not used on <div>`. `div.choices` in `--css` or in a page `style` makes it pass. A component tag passes. |
| A4. Busy region | The rule for `data-skeleton` without `inert` includes the busy element itself. | `<section aria-busy="true" data-skeleton="whole">` exits 1. |
| A5. Missing targets | On a complete static page, a `popovertarget` or `commandfor` that names no id in its scope reports. A complete static page is an `.html` or `.htm` file with an `html` element and no server tag. | A complete page exits 1. A fragment and a page with a server tag exit 0. |
| A6. Blade | In a `.php` file, `@word` with optional spaces and balanced parentheses is an opaque server tag between attributes. A class value with `@` before a letter is dynamic. | `<p class="card @if ($x > 1) on @else off @endif">` reports nothing. `<span @class(['a' => $b]) data-tone="bogus">` reports the tone. |
| A7. Reminder | `semantic skill` writes a command that works from where the CLI runs: `npx @srdjan/semantic check` inside `node_modules`, and `node <relative path>/bin/cli.mjs check` in a clone. It replaces its own earlier text. It keeps an unfamiliar file. | The command in the file runs from the project folder. A second run says that nothing changed. |

A2 also corrects the `table-stack-sm` hint and the two fold examples (`docs/reference.md` and
`docs/migration.md`). It deletes the sentence "Without the region, the table keeps its columns.", the
Sass rule for a fold without a region, and its browser test.

## Track B: styles, example and guides

Owner: `sonnet-implementer` in a second worktree. Each unit is one commit with its `dist` output.

| Unit | Behavior | Acceptance |
|---|---|---|
| B1. Contrast | A new token `--color-border-invalid` is `--color-red-1` in light and `--ink-red-1` in the dark extras. One rule replaces the four invalid rules of `_field.scss`. The mark of a picked, filled box reads `--color-on-primary`. | Rendered error edges and check marks reach 3:1 in the three themes, also with the brand of the reference. Only the parity record `field-invalid` changes. |
| B2. Invalid choices | `aria-invalid="true"` or `:user-invalid` on a checkbox or switch, and on a `role="radiogroup"` for radios and `.choices`, draws the invalid edge. An error note after such a label or group has the size and gap of a note after a field. | In three themes an invalid control has another edge than a valid one, at 3:1 or more, and keeps its focus ring. |
| B3. Table footer and row header | `tfoot` has the text size of `tbody`. When the table stacks, a `tfoot` row is a card and a `th scope="row"` stands on the top line. | At 768px the footer row is as wide as a body row, 12px below it. At 769px the columns line up. |
| B4. Native controls | `accent-color` follows the brand. README names the inputs that the browser draws. | A range input has the brand accent in each theme. |
| B5. Dialog form | The reference example has `method="post"` and an `action`. The text says how the server returns errors: a normal form page with the values and linked notes. It also says to show one toast at a time. | The document tests pass. |
| B6. Example | The bulk bar of `example.html` has no Remind action, because a paid invoice can be selected. | A selection offers Download only. |
| B7. Geometry | The suite has no comparison of an empty box. | Each geometry case compares one value or more. |
| B8. Design notes | `DESIGN.md` says that both workflows are commented out, and which local checks replace them. | The text agrees with the files. |

## Track C: after A and B

C1 deletes the older header search (focus, with `button[data-show="focus"]` before the search): the CSS,
the checker rule, the fixture `shell-body.html`, its tests and the paragraphs in the guides. The popover
search stays. C2 makes text and control sizes follow the browser font size (`rem`), with the same
rendering at 16px. The 1.x comparison (issue 20) stays, because it is the visual regression net.

## Track T: design tokens

At `34e954b`, components hold 21 control heights, 22 font weights, 30 durations, 14 corner radii and
14 font sizes as plain values. A developer cannot change these without page CSS.

The main session took these defaults, and the owner approved them on 2026-12-26:

- **T-D1. Form.** Documented tokens, and optional preset files that a page links as a theme. No new
  class or attribute. The alternatives are tokens only, or an attribute for a part of a page.
- **T-D2. Depth.** Tokens name roles that components share. A component variant gets no token of its
  own. The hooks that exist, such as `--field-bg`, stay and get documentation.
- **T-D3. Extra hues.** Violet, amber, magenta, cyan and orange move to an optional file. Brand, neutral,
  red, green and blue stay, because the kit reads them.

| Group | Tokens that exist | New tokens |
|---|---|---|
| Color | `--color-bg-*`, `--color-border-*`, `--color-text-*`, `--brand-*`, tones, link, focus ring | `--color-border-invalid` (B1), `--color-overlay` |
| Type | `--font-family-*`, `--font-size-*`, `--line-height-*` | `--font-weight-regular`, `-medium`, `-semibold`, `-bold` |
| Space | `--space-0` to `--space-8` | None |
| Shape | `--radius-*`, `--control-radius`, `--button-radius` | `--surface-radius` (12px), `--item-radius` (8px), `--border-width` |
| Control size | None | `--control-height-sm`, `--control-height`, `--control-height-lg`, `--control-touch`, `--icon-size-1` to `--icon-size-4` |
| Elevation | `--shadow-1` to `--shadow-4` | None |
| Motion | None | `--duration-1` to `--duration-4` |

| Unit | Behavior | Acceptance |
|---|---|---|
| T1. Palette file | `dist/themes/palette.css` holds the five extra hues. Their `--tint-*` and `--ink-*` tokens use `light-dark()`, which the browser floor has, so one file serves light and dark. Each dark theme file holds its own values, not `_variable.scss`. | With the file, the token census finds every 1.x value. Without it, no page of the kit changes. |
| T2. Role tokens | Components read the new type, shape, elevation and motion tokens. | Parity, geometry and all specs pass unchanged. |
| T3. Control sizes | A control reads its height token. With a coarse pointer it adds `--control-touch`, except in the shell header. This replaces the two coarse-pointer blocks of the button and the field. | The control heights of each spec pass unchanged with a mouse and with touch. |
| C2. Font size of the browser | Type, line height, control height and icon size use `rem`. | At 16px nothing changes. At a browser font size of 32px, text and controls are twice as tall and no text is cut on `example.html`. |
| T4. Presets and guide | `dist/themes/compact.css` and `dist/themes/round.css` set tokens only. The reference lists the tokens by group. | A browser test sets each documented token and sees a change on a named element. The overflow check of `example.html` passes with each preset. |

Order after tracks A and B: C1, T1, T2, T3, C2, T4.

## Verification

Run `npm test` before each commit. For a style unit, run the related specs, and run the full matrix after
the merge of each track. The main session reviews each diff, runs the checks and moves the commits to
local main.

## Work record

The baseline at `34e954b` is 163 Node tests and 3,330 browser cases, all passed.

| Unit | Commit | Result or change from the plan |
|---|---|---|
| A1 | `738a9e9`, `e310873` | As planned. |
| A2 | `e0d446b` | As planned. |
| A3 | `9963129` | As planned. |
| A4 | `886249a` | As planned. |
| A5 | `1cb3e8b` | As planned. |
| A6 | `ffd4b65` | As planned. No real Blade file was available, so the rule rests on samples. |
| A7 | `a26e362` | As planned. |
| Checker mutations | `1851d7f` | The first run left 34 of 1,607 changes undetected. After new cases, 9 of 1,335 stay in `bin/check.mjs`. None of the 9 changes a report that a user can expect. |
| B1 | `5ed7815` | As planned. The parity record has change 28. |
| B2 | `c26f10c` | Disabled controls keep their look. In forced colours the ring takes the text colour. |
| B3 | `37f481d` | A closed fold now also hides a `th` with `data-label`. |
| B4 | `d9ad1a4` | As planned. |
| B5 | `0f87d17` | As planned. |
| B6 | `98af6c3` | As planned. A test for the absent button was left out, because it states no contract. |
| B7 | `1f9eef5` | 480 cases became 474. |
| B8 | `906b28c`, `06d166f` | As planned. |
| C1 | `6a65577` | The close button also left the frozen example page. No measured box changed. |
| C2 | `9bf7448` | The 1.x token census has no length value, so its probe stays the same. A stat card is not narrower than its value. |
| T1 | `e62a145` | The commit message names 12,411 and 11,752 bytes for the old files. The measured values are 12,416 and 11,794 bytes. |
| T2 | `1074a96` | As planned. |
| T3 | `9932623` | As planned. The private property is `--touch`. |
| T4 | `3a8f1ec` | Headings and table heads now read `--font-weight-bold`. The guide test checks each custom property that a guide names. |

The minified kit with gzip is 11,368 bytes, and it was 11,843 bytes at `34e954b`. A dark theme file is
7,034 bytes, and it was 12,375 bytes.

Results at `3a8f1ec`: `npm test` passed 179 tests. The full browser matrix passed 3,894 cases in
5.5 minutes, in three engines, with and without JavaScript. `node bin/cli.mjs check example.html` exited 0.

Known limits:

- At a browser font size of 200% and a width of 375px, long values in a stacked table can overlap, and
  a long stat value can go under the next card. At 150% no page has this problem.
- The overflow test finds text outside its box and sideways scroll. It does not find text that a box
  with hidden overflow cuts. A separate measurement found no cut text in six pages at 100% to 200%.
- In the light theme the shadow of a dialog is a little lighter than the veil behind it, as in 1.x.
- The rule for a missing target cannot see an id that a script adds.

After the matrix run the owner approved one more change: the dark themes have black shadow tokens. The
overlay spec reads the pixels beside a dialog, a menu and a toast in both dark themes. A dark theme file
is then 7,224 bytes. `npm test` passed, and the overlays, tokens, contrast, foundations and parity specs
passed 1,848 cases.
