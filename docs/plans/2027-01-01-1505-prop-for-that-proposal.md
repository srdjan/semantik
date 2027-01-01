# Ideas from prop-for-that

**Status:** on 2027-01-01 the owner chose 1(a) and 2(a). P1 and P3 are committed and not released. P2 waits for a page
where the row is cut. P4 and P5 are not selected. [Results](#results) has the measurements.

[prop-for-that](https://prop-for-that.netlify.app/) is a script of Adam Argyle. It writes values that only a script knows
into custom properties, for example the characters left in a field. This list comes from version 0.7.12
([source](https://github.com/argyleink/prop-for-that)), its guides and its demos.

## Answer

The kit must not depend on the library, because semantik works with scripts off. Five of its ideas fit the kit: three as
plain CSS, one as a recipe and one as a file for agents. All five are additive. No project has asked for one of them.

| Rank | Item | From | New names | Test in Chromium 159, Firefox 159, WebKit 27.2 |
|---|---|---|---|---|
| 1 | P1: count completed fields | `form-state` | none | Correct in the three |
| 2 | P2: show that a row of tabs continues | `truncated`, `scrollable` | none | Correct in the three |
| 3 | P3: a short file for agents | `llms.txt` | one file | Not a browser feature |
| 4 | P4: a recipe for a page with a script | `field`, `online` | none | Correct in the three |
| 5 | P5: the reason that a field is invalid | `field` | 2 values | Correct in the three |

### P1: count completed fields

`.tally` counts checked boxes now. With one more rule, `--tally` also counts a required text field, `select` or `textarea`
when it is valid. A form can then show "3 of 5 complete". The server writes the 5.

```html
<form class="tally" style="--tallies: done">
  <input required style="--tally: done" aria-label="Name">
  <p>Complete: <output style="--tally: done"></output> of 5</p>
</form>
```

Limit: the count is visual, as the tally is now. `--tally` on such a field has no effect today.

### P2: show that a row of tabs continues

A row of tabs scrolls without a scrollbar, so nothing shows that more tabs follow. A scroll-driven animation can fade the
side that has more, and it does nothing when all tabs fit. It needs Chrome 115, Firefox 159 or Safari 26. An older
browser shows the row as now.

Limits: in `example.html` at 375px no row is cut, so this repository has no page with the problem. The fade can also
cover a part of the focus ring at the edge. This needs a test.

### P3: a short file for agents

The library ships `llms.txt`, a reference of 241 lines in one file. The reference of semantik has about 2,000 lines.
A short file in the package can list each class, attribute and value with one sample. The build can write it from the
vocabulary of the checker, so it cannot become old. This is close to an open idea of the
[feature proposal](2026-12-27-1900-modern-css-feature-proposal.md#smaller-changes-with-support-from-both-rankings-not-prototyped):
the vocabulary as JSON.

### P4: a recipe for a page with a script

CSS cannot count the characters of a field or know that the device is offline. A page that already has scripts can add
the library. Its attributes pass the checker. With the kit, and with the content policy `default-src 'self'` plus `data:`
for images, the characters left and an offline notice worked without an error. The reference can get one section for it.

Limit: with scripts off, the page must still say the limit in words, for example "At most 140 characters".

### P5: the reason that a field is invalid

`data-show="invalid"` shows one message for all reasons. Two more values can separate an empty field and a number outside
its limits: `missing` and `out-of-range`. CSS has selectors for both.

Limits: CSS sees that a text field is empty only if it has a `placeholder`. CSS cannot separate "too short" from "wrong
format". The part reads the state of its `form` or `fieldset`, not of one field.

## The kit has it already

| Library | semantik |
|---|---|
| `field-state`: changed, touched | `data-show="changed"`, `"unchanged"` and `"invalid"` |
| `form-state`: all valid | `data-show="complete"` and `"incomplete"` |
| `clock` | `data-show="late"` and `"early"` with `--late` |
| `size` | Container queries |
| `data-props-to`: a value on a parent | `:has()` sets a private property on the parent |
| Scrollbar width | `scrollbar-gutter: stable` while a dialog is open |

## Not ready

- **The value of a range input without a script.** A view timeline on the thumb can read it. Chromium gives the exact
  value. Firefox gives 65 for 50 and 184 for 200. WebKit gives nothing. With a script, the recipe of P4 can show it.
- **Initials in place of a missing picture.** An `.avatar` with a broken `img` shows a broken picture sign in Chromium and
  WebKit, and the `alt` text at the top in Firefox. CSS has no selector for a broken picture. The server can leave out the `img`.

## Not adopted

- **The library as a part of the kit:** it needs a script.
- **Pointer, battery, processor load, frame rate, place, motion, browser name, scroll speed, random values, and colours from pictures
  and video:** they decorate a page or adapt it to a device. The pages of this kit show forms, tables and records.
- **Registered properties:** a registered colour keeps the scheme of the root, so the parts in the other theme break. The
  [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md#f4-theme-islands) recorded this.

## Evidence and limits

The probes are local in `reports/prop-for-that/`, because Git ignores that folder. They ran on scratch pages with `dist/alloy.css`
of `3775159`. The sizes in bytes, older browsers and a screen reader were not tested.

## Results

| Item | Commit | Size | Checks |
|---|---|---|---|
| P1 | `f144403` | 5 bytes with Brotli | Browser matrix: 5,778 passed, 24 skipped. Composition check: 4,897 pages, no failure |
| P3 | `a8db506` | `llms.txt`: 4,069 words, 35 kB | `npm test`: 289 passed. The files in `dist/` do not change, so no browser matrix |

- **P1** counts a text field, a `select` and a `textarea`. A field without `required` and a disabled field do not count.
- **P3** takes the names from the checker, and the first paragraph and the first sample of each section from the reference.
  The reference has about 11,500 words. After a change of the reference, the build must run, or `npm test` fails.
- **P3** has no open step. The reminder of `semantik skill` now names `llms.txt`. It names no file when `npx` runs the
  kit from its cache, because that path does not last.

## Decisions for the owner

1. **Items to build:** (a) P1 and P3 (recommended), (b) all five, (c) another selection, (d) none.
2. **P2:** (a) wait for a page where the row is cut (recommended), (b) build it now.
