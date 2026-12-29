# What else the DX contract can be

**Status:** C1 is built ([plan](2026-12-28-1650-fragment-place-plan.md)). The C3 experiment is done,
and its six causes are corrected. Fault 2 is closed (`19488f5`). C2 is built
([plan](2026-12-29-0950-legal-options-plan.md)). The warranty is open. The owner selects the units to build.

The DX contract is the definition of legal HTML that semantik ships with its styles. M1 (the effect check) and M2
(`dist/contract.css`) are on main. This proposal answers the question: what else is possible?

Two models, Fable and Astra, got the same prompt and did not see each other's report. Their reports, the prompt and
the test scripts are in `reports/dx-contract/` (not tracked by Git). Kit commit for all tests: `27a45c4`.

## Answer

Today the contract has one party with duties: the page. It checks each piece of markup alone. Two things are missing,
and both models found them independently.

- **A place.** The checker does not know where a fragment lands. So it gives false alarms, and it misses real faults.
- **A second party.** The kit has no duty that a tool can check. If a legal page breaks, nothing says who is at fault.

With a place, the kit can also answer a question before the markup exists: what has an effect on this element, here?

## Faults that the research found

The lead confirmed each of these with `checkHtml`, and the third and fourth in Chromium 159.

1. **False alarms on fragments.** `<p data-show="changed">`, `<p data-show="focus">` and `<ol class="steps">` give a
   report alone and no report in `form`, `search` and `nav`. The rules are older than M1.
2. **A value without effect passes.** `<a data-variant="aligned">` passes, because some selectors ask only if
   `data-variant` is present. `aligned` works only on `.grid`. **Closed** (`19488f5`): the checker reports a value that
   no rule names for its element.
3. **Two tab sets can share a radio name.** Each set is legal alone. Together, a click in the second set changes the
   first set. The checker reports nothing.
4. **A written duty has no check.** The reference says that a card in an aligned grid has six parts at most. A hidden
   input counts as a part. As the seventh child, it stops the alignment of the cards, and the checker reports nothing.

## Units

### C1: a fragment in its place

The checker reads a fragment inside the element that receives it:

```
node bin/cli.mjs check rows.html --in invoices.html#rows
```

Without a place, a rule about an ancestor answers "unknown" and gives no report. With a place, all present rules
apply as on a complete page. This finds faults that no check finds today, for example a `td[data-label]` that lands in
a table that never stacks. The page plus the fragment also shows conflicts between them, such as fault 3.

- Evidence: Fable tested six fragments. Alone, the checker gave 2 reports, both false in the correct target. In a
  wrong target it gave 4 correct reports that it cannot give for the fragment alone.
- Closest earlier work: a [W3C list message of 2000](https://lists.w3.org/Archives/Public/www-validator/2000Oct/0120.html)
  asks for it in a validator, and a [Go test library](https://pkg.go.dev/github.com/typelate/dom/domtest) parses a
  fragment for a given parent. The models did not find it for a CSS library.
- Cost: one concept and one option.

### C2: legal moves

The kit lists what has an effect on one element in its place:

```
node bin/cli.mjs check --options invoices.html:12
invoices.html:12  <td>
  data-hide="stacked|xs|md-up|print"
  data-label="text"
  ...
```

The first proposal named the element with a CSS selector. The build uses `file:line`, the address in each report of the
checker, so it needs no second selector engine.

This is M1 in reverse, and it replaces the earlier unit M3 (`semantik describe`). An agent asks before it writes and
does not read the full reference.

- Evidence: Fable tried 54 values on 15 elements with the present checker: 810 calls in 91 ms.
- Condition, met in `19488f5`: fault 2 is closed, or the list would offer values that do nothing. A value is legal when
  a selector that can match the element names it. Thus `data-tone="neutral"` on `.badge` stays legal without a list of
  exceptions. The lead tried 28,152 combinations of a start tag and a kit value. The new rule reported three values,
  all correctly: `aligned` outside a grid, and `bare` and `stroke` on `input type="submit"`.
- Later step, from Astra: the author gives examples of the behavior, for example "hidden at 768px, visible at 769px",
  and the kit returns the values that fit. Do not build this before C2 is used.

### C3: legal means works

The kit nests its own reference samples in each other, keeps the pages that the checker accepts, and tests them in the
browsers. Each failure ends as a kit fix or as a new rule. Tests at the limits of the selectors belong here too. Astra
found fault 4 in this way, at the limit of six parts for each card.

- Evidence: the experiment is done. See "Result of the C3 experiment" below. It found faults of the kit and one missing
  rule.
- Closest earlier work: [LayoutQuickCheck](https://pavpanchekha.com/blog/lqc.html) makes random pages to test
  browsers. Here the pages come from the legal vocabulary of the library.
- Cost: one test script. No new part for the user.

#### Result of the C3 experiment

**Correction.** An earlier version of this proposal said that 27 of 3,328 legal pages failed. That number is not
valid. The test linked the kit with a `file://` address, and the browsers did not load it. So the test measured pages
without the kit. The corrected test loads the kit on each page and confirms it with a control. The scripts are in
`reports/dx-contract/c3/`, and the kit commit is `204d459`.

The corrected test puts 52 reference samples in 11 hosts, at 320px, 768px and 1280px, in Chromium 159, WebKit 27.2 and
Firefox 159. It looks for cut text, a page that scrolls sideways, and text in a box with almost no width. The checker
accepts all of these pages.

| Hosts | Legal pages | Pages that fail |
|---|---|---|
| One level | 572 | 16 |
| Two levels | 3,692 | 157 |

The 173 pages have six causes:

1. **A table region or a reader disappears (107 pages).** `[role=region]:has(> table)` and `.reader` use
   `container: ... / inline-size`, so their content gives no width to the parent. In a `popover`, or in a `div` in
   `.cluster`, they are 0px wide in all three browsers. Without the container, the three table samples that the
   test measured are 212px to 1,266px wide. **Fault of the kit.** The `split` and `week` variants already prevent it with
   `contain-intrinsic-inline-size`.
2. **The same collapse from page CSS (15 pages).** The facts sample in the reference makes its own container. **Fault of
   the sample.**
3. **Old width after a resize (27 pages, only WebKit).** A table with `data-bars` keeps its width when the window goes
   from 1280px to 320px, and the page then scrolls 366px sideways. The `timeline` variant does the same in `.cluster`.
   Both are correct when the page opens at 320px, and the table is correct again after a new layout. **Cause:** a
   WebKit fault with the percentage margins of the bars. A test without these margins confirmed it.
4. **Actions wider than their card (11 pages).** An aligned grid in a table cell makes cards that are narrower than
   their button at 320px. Two of these pages also have cause 1. **Small fault of the kit.**
5. **The week is too wide (8 pages).** The `week` variant asks for 18rem. In `.cluster` in a card at 320px, the page
   scrolls sideways by up to 34px. **Small fault of the kit.**
6. **`.shell` in a card (5 pages).** The reference says that `.shell` is the frame of an app page, but the checker
   accepts it in a card. **Missing rule.**

The declaration from cause 1 is not a complete correction. The test added
`contain-intrinsic-inline-size: 18rem` to the table region, in the test page only. In Chromium and WebKit, it corrected
66 pages and broke 25 other pages, where the page now scrolls sideways by up to 51px at 320px. A correction needs a
smaller width or a different method.

**What the owner chose, and the result.** All six causes are corrected, in two steps:

- Step 1, causes 1, 3 and 6 (`df595d0`, `7303973`, `939ad71`). The width is 14rem in place of 18rem, because it fits a
  card in a cluster at 320px. The bars get their place from an alignment and an inset, not from margins. The checker
  reports `.shell` in a card, a section or another `main`, so 79 pages of the test are now illegal.
- Step 2, causes 2, 4 and 5 (`34861cb`, `481afa7`). The facts sample and the week ask for 14rem too. The column of an
  aligned card is `100%` in place of `minmax(0, 1fr)`, so a table cell makes room for the buttons.

| Hosts | Legal pages | Fail at first | After step 1 | After step 2 |
|---|---|---|---|---|
| One level | 562 (572 at first) | 16 | 2 | 0 |
| Two levels | 3,623 (3,692 at first) | 157 | 34 | 2 |

No page is newly broken. The two pages that still fail have a table in a card in a card at 320px. In Firefox only, the
text "Oct 28" is cut. Corrected
in `2fa9369`: in a very narrow stacked table, a value that does not fit goes below its label. No page fails now.

The test is now in the repository: [compose.mjs](../../test/compose.mjs), with the command `npm run test:compose`. A run
takes about one minute. It opens 4,814 legal pages: 52 samples and 7 long texts, two levels of hosts, and only the
width. So a warranty can cover "no cut text and no sideways scroll", and nothing more yet.

**Longer content (2026-12-29).** The samples have short texts. A trial put longer texts in the 4,233 pages of the
samples. A long word in a cluster, in a callout or in a stacked cell now breaks. The table gives the pages that fail
in Chromium before and after that correction. The mail address gives the same numbers in Firefox and WebKit.

| Content | Before | After |
|---|---|---|
| Each text two times | 363 | 356 |
| Long German words | 89 | 72 |
| Larger numbers | 15 | 13 |
| A mail address with 47 characters | 484 | 122 |

Most pages that still fail with doubled texts have a button label, which stays on one line on purpose. A badge and a
date also stay on one line. The other causes are the revision views, the shortlist, a card title with a late part, and
an amount in a plain table. So a warranty needs a limit on the length of the content.

### The big bet: a kit with a warranty

C3 can become a public promise: a page that passes the check has a short list of properties in each supported browser.
A failure is then a fault of the kit by definition. An agent that sees a broken legal page stops changing its markup
and reports the kit. This is the clearest difference from other libraries. C3 now has two failures left, both in one
browser. The owner decides if that is enough for a first, narrow promise about width.

## Ideas that wait

| Idea | Source | Reason to wait |
|---|---|---|
| Report a misspelled custom property, for example `--control-raduis` | Fable | The lead scanned 93 names in 15 local projects: no false alarm and no fault. The benefit is not proved. |
| List the widths and states at which one page can look different | Fable | Useful for screenshots. No test shows that an agent needs it. |
| Rehearse an upgrade: new HTML with the old CSS and the reverse | Astra, its first choice | See below. |
| Find two selections that send the same form data | Astra | True for `.interval`, and the reference already warns about it. |
| Let the kit choose the smallest HTMX swap | Astra | Needs a model of HTMX. |

**Where the models disagree.** Astra puts the upgrade rehearsal first. Fable measured a selector-based version: it
marks 143 elements of the old example page, and only 5 change a computed style. A correct version needs a browser and
results that the author approves. The apps also copy the kit, so their HTML and CSS change in one commit. The lead
agrees with Fable.

## The case against

The kit has one owner. `bin/` has about 1,500 lines to guard a stylesheet of about 3,000 lines, and each check is a new
place for a false alarm. This research found three. So each unit must derive its answer from the stylesheet, and it
must remove something. C1 removes the false alarms and C2 removes the need for M3. C3 adds nothing to the shipped kit.

Large libraries did not do this for clear reasons. Utility classes work alone, and component libraries own the HTML.
semantik has a small vocabulary and HTML that belongs to the page, so a calculation is possible and useful.

## Recommended order

1. **C1, step 1:** done. The three ancestor rules answer "unknown" for a fragment.
2. **C1, step 2:** done. The checker has the place (`--in`) and the rule for a shared radio name.
3. **C3 as an experiment:** done, with the corrections of all six causes.
4. **C2:** done. `--options file:line` lists what an element accepts.

The corrections from C3 are on main, so the decision on the warranty is possible now.

## Limits of this research

- The lead repeated Fable's tests of C1 (six fragments) and C2 (810 calls) with the same result. The lead
  replaced Fable's test of C3, because it did not load the kit.
- The C3 test measures width only. It does not test focus, contrast, height or right-to-left text.
- "Not found" is the result of a limited search. It does not prove that nobody else does it.
- The lead checked 15 of the cited links. One, in Astra's appendix, gives an error (404). The lead read only parts of
  the two sources named in C1.
