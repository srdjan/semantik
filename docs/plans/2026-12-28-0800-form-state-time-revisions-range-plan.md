# Form state, time, steps, revisions and range plan

This plan adds five capabilities. The owner asked Fable, Astra and Carbon on 2026-12-28 for more sophisticated and novel
additions. Each model designed four ideas alone, with a page that runs and a probe in Chromium 159, Firefox 159 and
WebKit 27.2. Opus ran the twelve probes again and selected these units. Status: done.

The proposals, pages and probes are local, because Git ignores `reports/`. They are in `reports/novel-capabilities/`.

| Unit | Capability | New vocabulary | Designed by | Built by |
|---|---|---|---|---|
| N1 | Form state parts | `data-show="changed"`, `"unchanged"`, `"complete"`, `"incomplete"`, `"invalid"` | all three | Astra |
| N2 | Parts by time | `data-show="late"`, `"early"`, token `--late` | Fable | Fable |
| N3 | A form in steps | none: `ol.steps` with `details` | Carbon | Carbon, after N1 |
| N4 | Revision views | class `.revisions` | Fable, Carbon | Fable |
| N5 | Record range | class `.interval`, `data-show="included"` | Astra | Astra |

A failing public test comes first. Each unit is one commit on `main`, after `npm test` and the complete Playwright
suite. The turn budget of each unit was not measured.

## Rules for all units

- `data-show` already means "this part shows in this state". A new state is a new value, not a new attribute.
- A part that hides leaves the layout, the Tab order and the accessibility tree. Page CSS without a layer, such as
  `display: flex`, does not show it again. This is the present contract of `data-show`.
- A `:has()` rule does not select elements inside its subject. It sets a private property on the subject, and the part
  reads it. `test/e2e/restyle.spec.mjs` must pass.
- A browser without a feature shows a complete page. It never shows a false warning.
- Each unit works after new HTML replaces a part of the page, at 375px, at 200% text size, in the dark themes, with
  `dir="rtl"`, in forced colours, with reduced motion and with scripts off.
- The checker accepts the markup of the reference, and reports the misuse that the unit names.

## N1: form state parts

A part inside a form shows by the state of the form. The scope of a part is the nearest `form` or `fieldset` around it, so a
section can have its own state.

| Value | The part shows while |
|---|---|
| `changed` | a control differs from the HTML that the server sent |
| `unchanged` | no control differs |
| `incomplete` | a control in the scope breaks a constraint, for example an empty `required` field |
| `complete` | no control breaks a constraint |
| `invalid` | the browser or the server marked a control: `:user-invalid` or `aria-invalid="true"` |

- `complete` and `incomplete` read `:valid` and `:invalid` of the `form` or `fieldset`. They thus include a control in another
  part of the page that names the form in its `form` attribute. This is Astra's case index, without its class.
- `changed` compares a checkbox, a radio and an option with their HTML attributes. For text it uses `:user-valid` and
  `:user-invalid`. A `select` without a `selected` option must work: the browser chooses the first option.
- Do not use `:placeholder-shown`. An empty field without a placeholder would show a change at load.
- A native `reset` button discards the changes.
- Known limits, for the reference: text counts as changed after the field loses the focus, and it stays changed when the
  person types the first value again. A rejected submit counts as a change. Chromium misses a number that changes only by the
  arrow keys. Firefox keeps an edited text on reload, and the form does not know. `changed` does not see a control outside
  the form element.
- Checker: report one of the five values outside a `form` and a `fieldset`. On a complete page, report an `output` with
  `data-show="complete"` or `"incomplete"` whose `for` names a control of another form. Without this, a forgotten
  `form` attribute shows a false "complete".

Acceptance: a person edits, resets, submits and gets errors in two forms on one page, and each part shows only in its state.

## N2: parts by time

The server knows how long a statement is true. A part with `data-show="late"` shows `--late` after the browser renders it.
A part with `data-show="early"` hides at that time. Examples: old numbers, a slow job, the end of a session.

- The method is an animation without a duration, with `visibility` and `position` in one keyframe. Firefox does not hide a
  part with `display: none` in a keyframe at load.
- Without `--late`, the time is zero: a late part shows at once. The author then sees the omission.
- It works with reduced motion, because nothing moves.
- Measure before the build: a page from the back-forward cache, and print. Write in the reference that no screen reader was
  tested, that the time starts when the browser renders the part, and that the server must enforce the real limit.

Acceptance: at load a late part is absent from the layout, the Tab order and the tree. After its time it is present and its
controls work. An early part does the opposite.

## N3: a form in steps

An `ol.steps` item can hold a `details` with a shared `name`. A link to the first field of another step opens that step,
closes this one and moves the focus. All steps are one form and one request.

- The marker of an item follows its fields: a ring with a dot while it is open, an empty ring while a constraint fails, a disc
  with a check when nothing is missing, and a mark with an exclamation sign when a control is `invalid`.
- The item is a scope for the values of N1. A part with `data-show="invalid"` in the `summary` thus says in words what
  the marker shows.
- A `summary` with a state part of N1 keeps its chevron. Only `open` and `closed` replace the chevron.
- A steps list without `details` does not change.
- Checker: report `details` steps in one list without a shared nonempty `name`, and `aria-current="step"` on an item with
  a `details`.
- The reference says which browsers open a `details` from a link. A person can always open the `summary`.

Acceptance: with the keyboard only, a person goes through three steps, submits with an empty field in the closed first step,
reads which step needs a correction, opens it by its link, corrects it and sends all fields.

## N4: revision views

The server marks the difference of two versions with `ins` and `del`. In `.revisions`, a person reads the changes, the new
version or the old version.

- The radios are in a `fieldset` in `.revisions`. `value="revised"` hides each `del` and the marks of each `ins`.
  `value="original"` does the opposite. Another value shows both.
- `ins` has an underline and `del` a line through it, so no mark depends on colour.
- A table row or a list item cannot be inside `ins` or `del`. A row whose first cell holds a `del` and no `ins` is a removed
  row. A row whose first cell holds an `ins` and no `del` is an added row. The same rule applies to a list item. The mark is
  thus in the accessibility tree, and the unit needs no `data-diff`. Hidden rows do not count for the stripes.
- In print the radios hide and the chosen view stays.
- The reference shows the radios with a `form` attribute that names another form, so that an approval form does not send
  the view.
- Checker: report a `.revisions` without both radio values, and a form control inside an `ins` or a `del` in it, because a
  hidden control still submits.

Acceptance: in each view, the visible text, the copied text and the tree hold exactly that version, with a paragraph, a
list item and a striped stacked table row.

## N5: record range

In an `ol.interval`, two radios in each row select the two ends of a range, in either order. Each row from one end to the other
shows its part with `data-show="included"`. The form sends the two ends.

- A row is included when a chosen row is before it and after it, or when it is an end. No row count is in the CSS.
- While one end is missing, no row is included.
- The reference limits it to short lists and gives the measured times for 50, 200 and 500 rows. The server must
  resolve the two ends against the same order.
- Checker: report a row without exactly two radios, two radios of a row with different values, and more than two radio names
  in the list.

Acceptance: each pair of a five-row list includes exactly the rows between its ends, also after a new row arrives.

## Not selected

| Idea | Reason |
|---|---|
| Live counts with CSS counters (Fable) | A count shows 0 outside the table region, and Chromium leaves it out of a button name. |
| Reading copy from competing clauses (Astra) | Strict markup, few applications, and the chosen control loses the visible focus. |
| Show changes only, show incomplete only (Astra) | The filter hides controls that the form still sends. N1 gives the state first. |
| Pinned table columns (Carbon) | The clipping shadow fails in WebKit on the first paint, and the author must set the width of a wide first column. |
| `data-diff` (Carbon) | A row state in a data attribute is not in the accessibility tree. `ins` and `del` are. |

## Work record

Each unit passed `npm test` and the complete Playwright suite in 6 projects, on the tree that was committed. After the N4
suite, one paragraph of the reference got new line breaks. `alloy.min.css` had 10,852 bytes with Brotli before N2.

| Unit | Commit | Complete suite | `alloy.min.css`, Brotli |
|---|---|---|---|
| N2 | `5e8d486` | 4,822 passed, 14 skipped | 10,938 bytes |
| N4 | `93d8105` | 4,912 passed, 14 skipped | 11,245 bytes |
| N5 | `85f8077` | 4,930 passed, 14 skipped | 11,364 bytes |
| N1 | `00b134a` | 4,968 passed, 18 skipped | 11,649 bytes |
| N3 | `f6a5da0` | 4,998 passed, 18 skipped | 11,787 bytes |

**N1.** Astra built it. The review found three faults. A view control in the form, for example a tab radio with
`form=""`, counted as a change. A checkbox in a form with 1,000 rows took 33 ms in Chromium and 115 ms in WebKit at
the first change, also without a state part. Five style queries served one rare case. Now a control with a `form` attribute does not count,
only a form with a part has a state, and a form that is itself a part reads its own state. With a part, the first change in
such a form still takes that time.

**N2.** Fable built it. The review found no fault. The back-forward cache was not measurable, because the test browsers
loaded the page again.

**N3.** Carbon built it. The review put the callout of the example in a `role="alert"` region, and the state words next to the
title of the step. In WebKit a link to a text field gives it the focus without a caret, until a Tab or a click.

**N4.** Fable built it. The review found three faults: `data-hide` did not hide a change, links on the tinted background had
3.75:1 in the dark themes, and the underline of a link covered the mark of an insertion. The marks are now coloured lines
without a background.

**N5.** Astra built it. The review found no fault. The times in the reference come from a shared test server.

**Cost for a page without the new parts.** `node test/performance.mjs --rows 1000` shows two rises. A fold that opens in Chromium
takes 6.4 to 7.5 ms, and 4.3 to 4.9 ms before: the stripe rule of N4 causes it. A tab switch in WebKit takes 17 to 19 ms, and 13 to
15 ms before: the row rules of N5 cause most of it. No cheaper form was found.

**Limits.** No test used a screen reader, the oldest supported browsers, real Windows high contrast or paper. No HTMX
runtime ran: the tests replace parts of the page as a swap does.
