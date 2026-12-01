# U10 verification report

U10 checks the 2.0 kit as a whole: the full test suite, the size of `dist/`, the style recalculation cost (plan section 13, risk 3) and a line-by-line review of the diff since the 1.x snapshot. The machine is shared, so each timing gives the load average.

## 1. Result

The full suite passes in the three engines. The 2.0 kit CSS is 35 % of the 1.x size expanded, 37 % minified and 42 % to 43 % gzipped. Style recalculation is slower: at 1,000 table rows a full restyle costs 2.4 to 2.9 times the 1.x cost, and a checkbox change in Chromium takes 55 ms against 23 ms. U11f makes the costliest selector 34 % cheaper, but each operation changes by less than 1 ms (section 4.5). Section 4.6 measures the cause of the Chromium checkbox cost. In 1.x and 2.0, one skeleton selector with `:has()` and `::placeholder` makes Chromium restyle nearly the whole document. In 2.0, two more `:has()` rules add most of the rest. U12 rewrites the skeleton selector and the icon rules (section 4.7). A Chromium checkbox change then takes 9 to 10 ms, against 23 to 26 ms in 1.x. The review found 54 issues. Section 5 lists them. None stops a page from working, but a probe page confirms 10 CSS defects in the browser engines.

## 2. Test suite

Run on 2026-12-01 at commit 99cb06e, load average 6.5 at the start and 36.4 at the end (18 CPUs).

| Check | Scope | Result |
| --- | --- | --- |
| `npm run build` | 3 entries, expanded and minified | exit 0; `git status` shows no change in `dist/` |
| `npm test` | 76 node tests: checker, vocabulary, documents | 76 pass, 0 fail, 2.7 s |
| `npm run test:e2e` | 2,361 tests in 6 projects: Chromium, Firefox and WebKit, each with JavaScript on and off | 2,361 passed, 0 failed, 0 flaky, 0 skipped, 2.5 min |

The e2e run rewrites the 9 tracked baseline and platform files in `test/fixtures/baseline/` and `test/fixtures/platform/` (finding T3). After this run, `git status` was clean, so the rewritten files are equal byte for byte.

U10 did not run `npm run test:explore` (Bombadil, about 2 min per spec) or Stryker. Their last results are in the U5 and U6 commits and in `docs/reports/mutation.md`.

## 3. Size of dist/

Measured with `wc -c` and `gzip -9` on the tracked files. The 1.x values come from the upstream `dist/` at 1152cd3. gzip level 6, the usual server default, gives 26,855 bytes for the 1.x `alloy.css` and 11,220 bytes for the 2.0 `alloy.css`.

| File | 1.x bytes | 1.x gzip -9 | 2.0 bytes | 2.0 gzip -9 |
| --- | --- | --- | --- | --- |
| `alloy.css` | 214,905 | 26,305 | 75,627 | 11,066 |
| `alloy.min.css` | 167,840 | 24,203 | 62,871 | 10,388 |
| `themes/dark.css` | 11,668 | 1,519 | 11,977 | 1,543 |
| `themes/dark.min.css` | 11,242 | 1,500 | 11,263 | 1,517 |
| `themes/midnight.css` | 11,789 | 1,541 | 12,098 | 1,567 |
| `themes/midnight.min.css` | 11,363 | 1,524 | 11,384 | 1,541 |

The themes grow by 21 to 309 bytes, because each theme now sits in `@layer alloy.tokens`.

## 4. Style recalculation (risk 3)

### 4.1 Method

The script copies each example page (1.x: `test/fixtures/1x/example.html`, 2.0: `example.html`) to a scratch folder. It adds a `<base href>` and repeats the rows of the first invoice table body until the body has N rows. The copies keep their element ids, so ids repeat. The kit CSS and the page CSS have no id selectors, so this does not change the result.

Each page opens in the Playwright engines (Chromium, Firefox and WebKit) at 1280x900 with JavaScript on. Every request that is not `file:` is blocked, as in the e2e tests. Three operations are measured:

- full: toggle a class on `html` that an added rule `.u10-all * { --u10: 1 }` uses, so every element needs a new style. The script first reads `--u10` on the last cell to confirm that the rule applies.
- check: toggle the first row checkbox, a normal user action.
- none: no change. This gives the floor.

After each operation, the script reads `getComputedStyle` on the changed element. This forces the style update. A read on another element is not sufficient: WebKit then skips the update, because the element read already has a valid style.

One sample repeats the operation for at least 40 ms and divides the time by the count. This removes the timer resolution: 0.1 ms in Chromium and 1 ms in Firefox and WebKit. Each operation has 3 warm-up samples and 30 measured samples. The tables give the median and the 90th percentile (p90). In Chromium, the `RecalcStyleDuration` metric of the DevTools protocol agrees with the wall time: within 5 % at 1,000 rows and within 8 % at 8 rows.

The load average was 9.3 to 11.2 during the runs. The none operation measured 0 ms in all runs.

### 4.2 Results

8 rows (the page as shipped; 615 elements in 1.x, 629 in 2.0). Median ms per operation:

| Engine | 1.x full | 2.0 full | 1.x check | 2.0 check |
| --- | --- | --- | --- | --- |
| Chromium | 0.447 | 0.762 | 0.276 | 0.508 |
| Firefox | 1.290 | 1.379 | 0.109 | 0.198 |
| WebKit | 1.212 | 3.154 | 0.211 | 0.328 |

1,000 rows (23,183 elements in 1.x, 23,197 in 2.0). Median ms per operation, p90 in brackets, ratio 2.0 to 1.x:

| Engine | 1.x full | 2.0 full | ratio | 1.x check | 2.0 check | ratio |
| --- | --- | --- | --- | --- | --- | --- |
| Chromium | 25.9 (27.1) | 62.3 (66.6) | 2.41 | 23.35 (24.75) | 54.95 (59.9) | 2.35 |
| Firefox | 17.7 (18.7) | 43.0 (49.0) | 2.43 | 4.0 (4.3) | 4.7 (5.0) | 1.17 |
| WebKit | 56.0 (57.0) | 163.0 (165.0) | 2.91 | 6.8 (7.2) | 12.3 (13.0) | 1.79 |

The two pages have almost the same element count, so the stylesheet causes the difference.

### 4.3 Chromium trace at 1,000 rows

A Chromium trace with selector statistics (`disabled-by-default-blink.debug`) gives these values. The statistics add their own cost, so only the shares are useful, not the durations.

- One checkbox change resolves the style of 23,799 elements and pseudo-elements in 1.x and 30,805 in 2.0. So in Chromium a checkbox change restyles nearly the whole document in both versions. In Firefox and WebKit the same change costs 4 to 12 ms against 18 to 163 ms for a full restyle, so their invalidation is probably narrower. Section 4.6 measures the cause in Chromium.
- A full restyle resolves 23,977 styles in 1.x and 30,981 in 2.0, about 7 more per row. The source of the extra styles is not measured.
- Selector match time splits into three groups:

| Group | 1.x selectors | 1.x share | 2.0 selectors | 2.0 share |
| --- | --- | --- | --- | --- |
| `:has()` | 28 | 15 % | 47 | 33 % |
| tried on every element | 40 | 58 % | 30 | 34 % |
| other | 350 | 27 % | 382 | 33 % |

The three most costly 2.0 selectors:

1. `table[data-stack] td:not([data-label], :has(input, select, textarea, button, details, > data:only-child))`, about 12 % of the 2.0 selector time.
2. `tbody tr:has(a, button, input, select, textarea):hover`.
3. `tr:has(details[data-fold]:not([open])) > td[data-label]`.

### 4.4 Assessment

At the shipped size of 8 rows, the median of every operation stays below 3.2 ms in all engines. At 1,000 rows, a Chromium checkbox change takes 55 ms, which is more than the 50 ms limit for a long task. In 1.x it takes 23 ms. The first selector of section 4.3 is the largest single cost, and it applies only to stacked tables. The decision on a response belongs to the user (decision 5 in the U10 message). Section 4.5 records the response.

### 4.5 The stacked cell selector after U11f

U11f (decision 5A of the U10 message) rewrites the first selector of section 4.3. The five element names of the `:has()` argument go into one `:is()`:

`table[data-stack] td:not([data-label], :has(:is(input, select, textarea, button, details), > data:only-child))`

The new selector matches the same cells as the old selector. Checked at 375px in the three engines: 17 of 87 cells on `example.html` and 9 of 60 cells on `test/fixtures/2x/data.html`.

A second script measures three kits on the same 1,000-row page: the old selector, the new selector and no rule. It uses the method of section 4.1, with 30 samples for each operation. The kits alternate in three rounds, so a change in load affects each kit alike. The load average was 3.8 to 4.2. Median ms, p90 in brackets:

| Engine | Operation | Old selector | New selector | No rule |
| --- | --- | --- | --- | --- |
| Chromium | full | 58.05 (61.15) | 57.15 (60.95) | 53.65 (56.55) |
| Chromium | check | 51.65 (56.70) | 50.80 (55.80) | 47.00 (51.20) |
| Firefox | full | 34.5 (35.5) | 34.0 (35.5) | 28.5 (29.0) |
| Firefox | check | 3.91 (4.10) | 3.82 (4.00) | 3.91 (4.00) |
| WebKit | full | 162.0 (163.5) | 162.0 (163.0) | 161.5 (163.0) |
| WebKit | check | 11.00 (11.25) | 11.00 (11.25) | 10.75 (11.25) |

In a Chromium trace of a full restyle, the match time of the selector falls from 5.77 ms to 3.81 ms, which is 34 % less. Its share of the selector time falls from 11 % to 8 %. In Chromium, the full restyle and the checkbox change are 1.6 % faster (0.9 ms). In Firefox, the full restyle is 1.4 % faster (0.5 ms). WebKit shows no change.

The whole rule costs 4.4 ms of a full restyle in Chromium and 6 ms in Firefox: the difference between the old selector and no rule. Without the rule, a Chromium checkbox change still takes 47 ms. So the rule is not the main cause of the Chromium checkbox cost. Section 4.6 measures the main cause.

An earlier run with 15 samples also measured a rule that looks only at the children of a cell, with `label` added to the list. In the trace, its selector time is 0.93 ms. But it matches 6 more cells on `example.html` and 8 more on `data.html`. Each of these is an action cell whose buttons sit in a `span class="cluster"`. Such a cell would grow, against the documented rule, so U11f does not use this rule.

After the change, the U10 script ran again at 1,000 rows. The load average was 3.2 to 3.5. Median ms per operation, p90 in brackets, ratio 2.0 to 1.x:

| Engine | 1.x full | 2.0 full | ratio | 1.x check | 2.0 check | ratio |
| --- | --- | --- | --- | --- | --- | --- |
| Chromium | 23.1 (23.5) | 57.5 (60.95) | 2.49 | 20.25 (21.0) | 51.1 (56.1) | 2.52 |
| Firefox | 13.0 (13.7) | 36.0 (38.5) | 2.77 | 2.67 (2.8) | 4.1 (4.4) | 1.54 |
| WebKit | 57.0 (58.0) | 162.0 (163.0) | 2.84 | 6.67 (7.17) | 11.25 (11.5) | 1.69 |

In this run, 1.x is faster than in section 4.2, so most ratios are higher. The probable cause is the lower load. So a comparison of the two runs does not give the effect of the change. The back-to-back table above gives it. A Chromium checkbox change at 1,000 rows still takes more than the 50 ms limit for a long task.

### 4.6 Cause of the Chromium checkbox cost

After U11, the user chose to measure the cause (decision D3, option A). This section changes no CSS.

The pages and the timing method are those of section 4.1, at 1,000 rows, in Chromium only. A trace of one checkbox change uses the category `disabled-by-default-devtools.timeline.invalidationTracking`. For each invalidation, the trace gives the element, the reason and the invalidation set. The `elementCount` of the `UpdateLayoutTree` event gives the number of restyled elements and pseudo-elements. It is 23,804 in 1.x and 30,810 in 2.0, against 23,799 and 30,805 in section 4.3.

The trace of the kit as shipped shows this sequence:

- When the checkbox changes, Chromium schedules a `:has()` invalidation on some ancestors of the checkbox. In 2.0, these ancestors are the `tr`, the `section class="toggle"` and the `div class="tabs"`. In 1.x, they are the `div class="panel toggle"` and the `div class="tabs ..."`. Each of these elements is the subject of a `:has()` rule in the kit.
- On each of these ancestors, the invalidation set has the flag `allDescendantsMightBeInvalid`. So Chromium restyles the whole subtree. The `div class="tabs"` holds the full table.
- The trace names the selector `[aria-busy="true"][inert]:not(:has(*))::placeholder` in 2.0 and `.skeleton:not(:has(*))::placeholder` in 1.x. Both are skeleton rules.

A counter-test changes selectors in a copy of the kit stylesheet and measures each copy on the same page. No element has the class `u11-never`. The variants are:

- B: `:not(:has(*))::placeholder` becomes `:not(.u11-never)::placeholder`. This removes the `:has()` from the skeleton selector.
- C: `:not(:has(*))::placeholder` becomes `:not(:has(*))`. This removes the `::placeholder` and keeps the `:has()`.
- D, 2.0 only: the change of B. Also, `tr:has(details[data-fold]:not([open])) > td[data-label]` becomes `tr.u11-never > td[data-label]`, and the 3 compounds `:has(> .material-icons:only-child)` become `.u11-never`. D breaks the fold and the icon buttons, so it only measures their share.

The variants alternate in two rounds, with 15 samples each per round. The load average was 8.6 to 8.7. Median ms of a checkbox change, p90 in brackets:

| Kit | Variant | Restyled elements and pseudo-elements | Checkbox change |
| --- | --- | --- | --- |
| 1.x | as shipped | 23,804 | 23.70 (24.40) |
| 1.x | B | 2,023 | 6.36 (6.73) |
| 1.x | C | 2,023 | 6.31 (6.68) |
| 2.0 | as shipped | 30,810 | 56.60 (62.80) |
| 2.0 | B | 11,024 | 29.35 (30.75) |
| 2.0 | C | 11,024 | 29.15 (31.35) |
| 2.0 | D | 23 | 2.13 (2.23) |

An earlier variant replaced each of the 7 `:has(*)` with `:has(.u11-never)`. At 8 rows, the counts did not change: 244 in 1.x and 306 in 2.0. So the argument `*` is not the cause.

In the trace of variant B in 2.0, the invalidation set has no whole-subtree flag. It holds the attributes `data-label` and `data-show`, the class `material-icons` and the element name `section`. Chromium restyles each descendant of the three ancestors that has one of these features. At 1,000 rows, these are 3,000 `td[data-label]` cells and 3,002 `.material-icons` elements.

Findings:

1. Measured: in 1.x and 2.0, one skeleton selector makes a checkbox change restyle nearly the whole document. The cause is `:has()` and `::placeholder` in the same selector. Variant B removes only the `:has()`, variant C removes only the `::placeholder`, and both give the same count.
2. Measured: in 2.0, the fold rule and the icon button rule cause most of the remaining cost. Without the three changes of variant D, a checkbox change restyles 23 elements and takes 2.13 ms.
3. Observed: the set for a `:checked` change holds `data-label` and `material-icons`. These features come from `:has()` rules whose arguments do not contain `:checked`. So Chromium probably keeps one invalidation set for all `:has()` rules. The Chromium source can confirm this.
4. Not analyzed: the cause of the 2,023 restyles that remain in 1.x with variant B. Firefox and WebKit are not traced.

Two of the changes probably keep the matched elements the same. Only `input` and `textarea` have a `::placeholder`, and in HTML neither has child elements. So `:not(:has(*))` is always true in the skeleton selector. The icon rule `X:has(> .material-icons:only-child) > .material-icons` probably matches the same icons as `X > .material-icons:only-child`. The fold rule needs the `:has()` on the row. The cost of a kit with only these two rewrites is not measured. Section 4.7 measures it.

### 4.7 The skeleton and icon selectors after U12

After section 4.6, the user chose to rewrite the skeleton selector and the icon rules (decision 1A of the report message). U12 changes three selectors in `dist/alloy.css`:

| Before | After |
| --- | --- |
| `[aria-busy=true][inert]:not(:has(*))::placeholder` | `[aria-busy=true][inert]::placeholder` |
| `:is(button, a[data-variant])[aria-label]:has(> .material-icons:only-child) > .material-icons` | `:is(button, a[data-variant])[aria-label] > .material-icons:only-child` |
| `:is(button, a[data-variant])[aria-label]:has(> .material-icons:only-child)[data-size=sm] > .material-icons` | `:is(button, a[data-variant])[aria-label][data-size=sm] > .material-icons:only-child` |

The rule for the box of the icon button keeps its `:has()`, because that rule styles the button itself. The fold rule stays as it is.

The new icon selectors match the same elements as the old ones. Both forms select an icon that is the only child element of a labelled button or link. The new skeleton selector matches the same elements, with one exception. A script can append an element to an `input` or a `textarea`, but the HTML parser cannot. For such a busy and inert field, the old selector kept the placeholder colour, and the new selector makes it transparent.

The skeleton selector keeps its specificity, (0,2,1). The icon selectors fall to (0,4,1) and (0,5,1). Every other kit rule that sets the size or the margin of a button icon has a lower specificity. The highest is `menu[popover] > li > a > .material-icons`, at (0,2,3). One menu rule has (0,4,3), but it sets only the colour.

Two new e2e tests ran in the 6 projects before and after the change, with the same result:

- `data.spec.mjs`: a placeholder in a busy and inert field and in a busy and inert region is `rgba(0, 0, 0, 0)`. A placeholder in a part with `data-skeleton="none"` keeps `rgb(95, 109, 129)`.
- `controls.spec.mjs`: the icon of an icon-only button is 24px with no end margin, and 20px in a small icon-only button.

Five broken copies of the old `dist/alloy.css` each fail one of these tests in Chromium. Each copy removes one of the two skeleton selectors or one of the three icon declarations.

The counter-test script of section 4.6 measures the new kit as a variant, at 1,000 rows in Chromium. The variant CSS is equal byte for byte to the new `dist/alloy.css`. The variants alternate in two rounds, with 15 samples each per round. The load average was 15.3 to 16.2, against 8.6 to 8.7 in section 4.6. So only the times within this table compare. Median ms of a checkbox change, p90 in brackets:

| Kit | Variant | Restyled elements and pseudo-elements | Checkbox change |
| --- | --- | --- | --- |
| 1.x | as shipped | 23,804 | 25.50 (26.15) |
| 2.0 | before U12 | 30,810 | 57.50 (61.50) |
| 2.0 | B of section 4.6 | 11,024 | 30.80 (32.35) |
| 2.0 | after U12 | 6,024 | 10.23 (10.67) |
| 2.0 | D of section 4.6 | 23 | 2.09 (2.18) |

In the invalidation trace of the new kit, no invalidation set has the whole-subtree flag. The trace names one selector 3,000 times: `table[data-stack] tr:has(details[data-fold]:not([open])) > td[data-label]`. These are the 3,000 labelled cells of the 1,000 rows. The source of the other 3,024 restyles is not analyzed.

A second script uses the method of section 4.5 on the 2.0 page: the old and the new `dist/alloy.css` alternate in three rounds, with 30 samples for each operation. The load average was 14.1 to 17.4. Median ms, p90 in brackets:

| Engine | Operation | Before U12 | After U12 |
| --- | --- | --- | --- |
| Chromium | full | 66.50 (68.60) | 64.50 (68.15) |
| Chromium | check | 57.00 (63.30) | 10.15 (11.53) |
| Firefox | full | 47.00 (50.50) | 47.00 (53.00) |
| Firefox | check | 7.67 (10.75) | 7.17 (8.20) |
| WebKit | full | 182.0 (196.0) | 186.0 (206.0) |
| WebKit | check | 14.50 (16.67) | 14.25 (17.67) |

After the change, the U10 script ran again with a third kit, the 2.0 page with the old CSS. The kits ran in a fixed order: 1.x, 2.0 before U12, 2.0 after U12. The load average was 10.9 to 12.4. Median ms per operation at 1,000 rows, p90 in brackets:

| Engine | 1.x full | 2.0 full | ratio | 1.x check | 2.0 check before U12 | 2.0 check | ratio |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Chromium | 26.05 (27.0) | 59.65 (62.85) | 2.29 | 23.15 (24.0) | 52.55 (57.15) | 9.28 (9.84) | 0.40 |
| Firefox | 15.33 (16.33) | 41.5 (45.0) | 2.71 | 3.0 (3.08) | 5.71 (6.67) | 6.14 (7.17) | 2.05 |
| WebKit | 58.5 (59.0) | 168.0 (171.0) | 2.87 | 7.83 (8.33) | 13.0 (13.25) | 13.25 (13.75) | 1.69 |

The 2.0 full column and the ratios use the new CSS. At 8 rows, the same run gives full and check medians from 0.161 ms to 3.333 ms for the new kit. The 3.333 ms is the WebKit full restyle, which was 3.154 ms in section 4.2.

Findings:

1. Measured: in Chromium at 1,000 rows, a checkbox change in 2.0 now restyles 6,024 elements and takes 9 to 10 ms. Before U12, it restyled 30,810 elements and took 52 to 57 ms. In 1.x, it takes 23 to 26 ms.
2. Measured: in Firefox and WebKit, the checkbox time changes by at most 0.5 ms in both runs. The sign is not the same in the two runs, so the change is within the run-to-run variation. The full restyle changes by at most 4 ms in each engine, with no consistent sign.
3. Observed: the fold rule causes the 3,000 invalidations that remain. Variant D of section 4.6 shows that without it and the other changes, 23 restyles remain.

## 5. Diff review

### 5.1 Method

The diff from 1152cd3 to 99cb06e changes 143 files. The shipped files (SCSS, `bin/`, documents, example) have 5,567 lines, and the test files have 3,322 lines. Six read-only Opus reviewers each read one area with the same brief: foundations and build, checker, documents, controls and disclosure, overlays and data display, and tests. They did not run a browser, because the recalculation runs used the machine.

Opus then checked each finding. The status column uses these values:

- probe: Opus measured the effect in Chromium, Firefox and WebKit with a probe page that links `dist/alloy.css`.
- rerun: Opus ran the reviewer's input again and got the same output.
- read: Opus confirmed the cause in the code or in `dist/alloy.css`. The effect was not measured.
- reviewer: the reviewer confirmed it by a command or by reading, and Opus did not check it again.
- inferred: the reviewer inferred the effect, and Opus did not check it. It needs a measurement.

The reviewers reported 55 findings. Two duplicates (the danger label twice, the stacked-table warning three times) are merged. The block label (plan section 14, item 8) is a known item. This leaves 54 findings: 18 CSS (C), 10 checker (K), 16 document (D) and 10 test (T).

### 5.2 CSS findings

| ID | File | What fails, condition and effect | Status | Proposed action |
| --- | --- | --- | --- | --- |
| C1 | `scss/layers/_tokens.scss:84` | A `label data-variant="danger"` gets no danger tone, because the tone list names `button, a, span, input` only. The label text and border take the parent colour (rgb(58, 64, 95)), not red. | probe | Add `label` to the list; add a test |
| C2 | `scss/components/_popover.scss:4-25` | A closed panel that also has `.stack`, `.cluster`, `.grid` or a page `display` rule is drawn: display flex, a 145x26 box, opacity 0. In Chromium and Firefox, Tab reaches its invisible link. 1.x hid a closed menu explicitly. | probe | Add the closed-panel hiding rule, as for the toast and the drawer; add a test |
| C3 | `scss/components/_skeleton.scss:17` | In a busy region, a table with `data-variant` (striped, bordered, plain) becomes one solid bar, and all its cells get `visibility: hidden`. | probe | Limit `[data-variant]` in the block list to button-like elements; add a test |
| C4 | `scss/components/_tooltip.scss:29-30` | In a right-to-left page, the tip has `right: 50%` and `translate: -50%`, so it shows a full tip width to the left of its control. 1.x centred in both directions. | probe | Centre with physical `left: 50%`, or flip the translate under `:dir(rtl)`; add a test |
| C5 | `scss/components/_table.scss:177-193` | In a region narrower than 769px, `data-hide="stacked"` hides a cell of a table without `data-stack`. The fold rules have the same scope. | probe | Scope the rules to `table[data-stack]`; add a test |
| C6 | `scss/components/_field.scss:106-108` | A focused read-only field shows no focus indicator: the border stays transparent and the outline is `none`. 1.x has the same fault. The comment says "Focus still shows". Fails WCAG 2.4.7 (focus visible). | probe | Give a focused read-only field the focus border; add a test |
| C7 | `scss/components/_check.scss:73-132`, `_choices.scss:56-78` | A checkbox, radio, switch or choice with `aria-disabled="true"` looks enabled and has the pointer cursor. Plan 5.3 requires `aria-disabled` support. | probe | Add `[aria-disabled="true"]` to the disabled selectors; add a test |
| C8 | `scss/components/_choices.scss:56-60` | With a mouse on a picked chip, the outer border turns grey (rgb(123, 137, 157)) instead of the brand colour. The hover rule now has a higher specificity than the picked rule. Regression from 1.x. | probe | Exclude a picked chip from the hover rule; add a test |
| C9 | `scss/components/_field.scss:152` | In a right-to-left page, the select arrow stays on the right, but its 28px space moves to the left. The arrow draws over the text. | probe | `select:dir(rtl)` puts the arrow on the left; add a test |
| C10 | `scss/components/_meter.scss` | In Firefox with forced colours, the meter bar is transparent, so the value does not show. | probe | Add a forced-colours rule for the bar; add a test |
| C11 | `scss/components/_search.scss:90` | When `.shell` is on `body` (plan 5.5 permits it), `body:has(.shell > header search:focus-within)` cannot match, so the page behind the open search still scrolls. | read | Use `html:has(...)`; add a test with `body.shell` |
| C12 | `scss/layers/_layout.scss:63-77` | A direct child of `.shell` other than header, drawer and main goes into the drawer column. | inferred | Document the three permitted children, or place other children |
| C13 | `_dialog.scss:79-83`, `_drawer.scss:25-39`, `_toast.scss:21`, `_table.scss:97` | In a right-to-left page, the side panel, the slide-in drawer, the toast and the table column lines use physical sides. Same as 1.x, against plan 5.3. | inferred | Use logical properties; add a right-to-left test page |
| C14 | `scss/components/_dialog.scss:70-81` | The side panel section is not a flex column, so its footer is not at the bottom, and a long body scrolls the header away. 1.x used utilities for this. | inferred | Make the section a flex column with a scrolling body |
| C15 | `scss/components/_tabs.scss:37-81` | A radio group inside a tab panel gets the tab label look, and its radios become invisible. The label rules match any descendant radio group. | inferred | Scope the label rules to the tab row |
| C16 | `scss/components/_details.scss:25-47` | A summary with any `data-show` part, for example `hover`, loses its chevron. The plan removes it only for `open` and `closed` parts. | read | Match `[data-show=open], [data-show=closed]` only |
| C17 | `_tabs.scss:25`, `_details.scss:66`, `_field.scss:142-145` | Dead declarations: a `border-color` that the next `border-bottom` overrides, and a probable copy of a Chromium spin-button rule. | reviewer (spin-button rule inferred) | Delete |
| C18 | `scss/_mixin.scss:3-6`, `scss/_variable.scss:1-6, 447-458` | Unused Sass: the `text-body()` mixin, `$breakpoints` and three size maps. They emit no CSS. | reviewer | Delete |

### 5.3 Checker findings

| ID | File | What fails, condition and effect | Status | Proposed action |
| --- | --- | --- | --- | --- |
| K1 | `bin/check.mjs:132, 259-260` | `data-stack`, `data-fold` and `data-label` pass on any element, for example `<div data-stack>`. The kit styles them only on table, details and td. | rerun | Record element types for presence selectors |
| K2 | `bin/check.mjs:92-96` | A value from a selector that starts with a class or an attribute passes on any element: `data-variant="secondary"`, `data-placement` `up` and `end`, `data-hide="stacked"`, `data-width="narrow"`. The known `data-size` item has the same cause. | rerun | Take the element type from the plan list, or accept and document |
| K3 | `bin/check.mjs:28` | PHP (`<?php ... ?>`, `<?= ?>`) and Svelte (`{expr}`) in a class or data value give false problems and exit 1: 7 problems for the PHP sample, 2 for Svelte. | rerun | Skip template expressions in values |
| K4 | `bin/check.mjs:360` | A named file with an extension outside the markup list, for example `.ejs` or `.txt`, is skipped. The checker prints "No problems found." and exits 0. | rerun | Report the skipped file, or check named files |
| K5 | `bin/check.mjs:278-283` | The stacked-table warning fires on the top-line cells that plan 7.12 keeps without a label: 38 warnings on `example.html`, 25 on `test/fixtures/2x/data.html`. Plan 10 and plan 7.12 disagree. | rerun | Exempt the cells that the kit's top-line selector exempts |
| K6 | `bin/check.mjs:190` | With both `</td>` and `</tr>` omitted (valid HTML), the next row goes inside the open cell, and a warning disappears. | rerun | Close an open `td` and `tr` at a new `tr` |
| K7 | `bin/check.mjs:177, 187, 271` | Vue `:aria-label` gives "has data-tooltip but no aria-label". JSX `<Link>` is read as `<link>`. Both are false problems. | rerun | Accept bound attributes; keep the case of component names |
| K8 | `bin/check.mjs:298` | A `<style>` inside an HTML comment counts as page CSS (false pass). An uppercase `<STYLE>` is not found (false problem). | rerun | Read page CSS from the parse tree |
| K9 | `bin/check.mjs:341-355` | A missing file, `--css` without a value or `--allow` without a value prints a Node stack trace and exits 1, the same code as a problem. | rerun (missing file) | Print a usage error with its own exit code |
| K10 | `test/` | No test runs `bin/cli.mjs`. `test/docs.test.mjs:62, 77` joins all inline tags into one document and matches classes against the raw CSS text. Both are latent. | read | Add a CLI test; check spans one by one |

### 5.4 Document findings

| ID | File | What fails | Status | Proposed action |
| --- | --- | --- | --- | --- |
| D1 | `ai/alloy-css/reference.md:56-58`, `README.md:62-63` | The brand example sets `--color-link` and `--color-focus-ring` in unlayered page CSS, which beats the dark theme. In dark mode the link contrast is 2.79:1 on the base and 1.86:1 on the raised surface. The default dark link has 7.84:1. The reviewer gave 5.22:1 for the default; that value is wrong. | read, contrast recomputed | Show a dark-theme value next to the brand example |
| D2 | `README.md:129` | The README says `.visually-hidden` uses `!important`. It does not. | read | Correct the sentence |
| D3 | `ai/alloy-css/reference.md:379` | The reference says every `td` in a stacked table takes `data-label`. Plan 7.12 keeps the top-line cells without one. An agent that follows the checker (K5) breaks the stacked layout. | read | Document the top line |
| D4 | `docs/migration.md:242` | "No tone. Set `--tone-*`" has no effect on an avatar without `data-tone`. | read | Name the property that the plain avatar reads |
| D5 | `package.json` | `files` omits `media/`, so the README image is missing from the package. Homepage and repository wait for the name (known). | read | Decide with the package name |
| D6 | `ai/alloy-css/SKILL.md:48` | The skill says "use min-width queries", but `example.html` uses `(width <= 576px)`. | read | Align the skill or the example |
| D7 | `README.md:119` | The README says lists have no padding. The base layer sets 20px. | read | Correct the sentence |
| D8 | `ai/alloy-css/reference.md:122, 229` | 1320px is the maximum width of `.center`, not its width. `.tabs` is a class, not an element. | read | Correct the words |
| D9 | `example.html:34` | `[data-page-banner] { margin: 0 }` repeats the reset. | read | Delete the rule |
| D10 | `README.md:127` | "Each element with the `popover` attribute" gets the kit look, but a manual popover that is not a toast does not. | read | Correct the sentence |
| D11 | `README.md:161` | `--allow` takes a comma-separated list, not one class. | read | Correct the sentence |
| D12 | `docs/plan.md:219`, `scss/components/_choices.scss:31-32` | The plan lists `data-size` for choices, which have no size rule. The 40px comment is stale: a coarse pointer gives 44px. | read | Correct the plan row and the comment |
| D13 | `build.mjs:19-25` | The jsDelivr rewrite of `example.html` matches nothing. The comment and the log line say that the build updates the example. | read | Delete the step |
| D14 | `scss/themes/dark.scss:1`, `midnight.scss:1` | The headers name `assets/css/themes/`. The build writes `dist/themes/`. | read | Correct the comments |
| D15 | `scss/_variable.scss`, `scss/layers/_base.scss` | 11 comments describe removed 1.x utility classes, and `_base.scss:112` calls the violet brand "teal". | reviewer | Correct the comments |
| D16 | `scss/layers/_layout.scss:36-38` | The comment gives about 1112px for the two-column switch. The arithmetic in the same comment gives 1084px, plus a classic scrollbar. | inferred | Measure, then correct |

### 5.5 Test findings

| ID | File | What fails | Status | Proposed action |
| --- | --- | --- | --- | --- |
| T1 | `test/e2e/overlays.spec.mjs:279-285` | The tooltip aria snapshot uses the Playwright default "contain" mode, so an extra tip text node still matches. The test cannot fail for the regression in its name. The dialog snapshot at :109-119 is weaker for the same reason. | read (Playwright 1.65.1 source) | Add `- /children: deep-equal` |
| T2 | `test/fixtures/locators.json` | `table-td` and `table-td-amount` skip x, y, width and height, so their geometry test compares two empty objects. Each skip has an approved reason. | rerun | Accept, or compare the row bottoms that the reason says are equal |
| T3 | `playwright.config.mjs:10-23`, `baseline.spec.mjs:51, 76`, `platform.spec.mjs:138` | Each e2e run rewrites the 9 tracked baseline and platform files while other workers read them. Probable effects: a rare partial read, and a baseline that changes without a review after an engine upgrade. Plan 11.1 prescribes this. | read, rewrite observed in this run | Run the writers only when an environment variable asks; change plan 11.1 |
| T4 | `test/e2e/controls.spec.mjs:132-134` | The forced-colours focus test asserts only the outline colour of the checkbox, so a missing ring passes. Tabs, toggles, chips and links have no forced-colours focus test. | inferred | Assert focus, style and width |
| T5 | `test/explore/overlays.mjs:18-22` | The viewport property skips an open toast or dialog whose invoker is off screen. Plan 11.8 permits the skip only for an anchored panel. | inferred | Skip anchored panels only |
| T6 | `test/fixtures/locators.json` | The `a-color-reset` width skip is for one Firefox width, but applies in all engines and widths. "decision 10" is in no document. The drawer and visually-hidden reasons also name one width. | reviewer | Record decision 10 in `docs/reports/example-mapping.md`; keep the skips (plan 11.4) |
| T7 | `test/fixtures/locators.json` (`sticky-header`) | The skip reason says `layout.spec.mjs` asserts the gap values, but the spec asserts `column-gap` only. | reviewer | Assert `row-gap` too |
| T8 | `test/e2e/overlays.spec.mjs:323-328` | The reduced-motion test asserts only that the transform is `none`, not that the fade stays. | inferred | Assert the opacity transition |
| T9 | `controls.spec.mjs:282-285`, `disclosure.spec.mjs:134-139` | Two tests assert engine behaviour, not kit behaviour, so no kit change can fail them. | reviewer | Keep as platform records, or delete |
| T10 | `test/` | No test covers C1 to C11 or K1 to K9. | read | Each fix starts with a failing test |

### 5.6 Known items not counted

These are recorded elsewhere, so the review does not count them again:

- The block label beats a layout class (plan section 14, item 8). Reviewer components-a also found that `_check.scss:127` centres the items of a `label.stack` that holds a checkbox.
- The checker accepts `data-size` on any element.
- The package homepage and repository wait for the package name.
- A popover opened by script without an invoker has no anchor.
- The hover border replaces the red border of an invalid field (plan section 14, item 10).

## 6. Units against their budgets

Plan section 14, item 7. The executors reported tool calls, not turns, so the two columns use different units. A tool call is one tool use; a turn can hold several.

| Unit | Budget (turns) | Used |
| --- | --- | --- |
| U1 | 40 | about 45 turns |
| U2 | 35 | 47 tool calls (survivor run only) |
| U3 | 30 | 33 tool calls |
| U4 | 45 | 77 tool calls |
| U5 | 35 | 53 tool calls; stopped at the budget |
| U6 | 40 | 53 tool calls |
| U7 | 40 | 62 tool calls |
| U8a | 20 | 16 tool calls |
| U8b | 45 | 69 tool calls |
| U8c | 20 | not recorded |
| U9a | 30 | 37 tool calls |
| U9b | 25 | 62 tool calls |
| U10 | 25 | not counted; more than 25 |
