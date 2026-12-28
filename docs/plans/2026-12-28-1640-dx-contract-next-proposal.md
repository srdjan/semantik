# What else the DX contract can be

**Status:** proposal. Nothing is built. The owner selects the units to build.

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
   `data-variant` is present. `aligned` works only on `.grid`.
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
node bin/cli.mjs check --options 'td' invoices.html
td in table[data-stack]:  data-label="text"  data-hide="stacked"
```

This is M1 in reverse, and it replaces the earlier unit M3 (`semantik describe`). An agent asks before it writes and
does not read the full reference.

- Evidence: Fable tried 54 values on 15 elements with the present checker: 810 calls in 91 ms.
- Condition: fault 2 must be closed first, or the list offers values that do nothing. The lead tested a rule for it on
  642 values. It found fault 2, and it gave 4 false reports for `data-tone="neutral"` on `.badge`. It needs an
  exception for a value that repeats the default.
- Later step, from Astra: the author gives examples of the behavior, for example "hidden at 768px, visible at 769px",
  and the kit returns the values that fit. Do not build this before C2 is used.

### C3: legal means works

The kit nests its own reference samples in each other, keeps the pages that the checker accepts, and tests them in the
browsers. Each failure ends as a kit fix or as a new rule. Tests at the limits of the selectors belong here too. Astra
found fault 4 in this way, at the limit of six parts for each card.

- Evidence: Fable made 3,328 legal pages in 7.8 s in Chromium. The overflow test failed on 27 of them, and 26 have the
  same sample, the stacked table at 320px. Nobody has examined these 27 pages yet.
- Closest earlier work: [LayoutQuickCheck](https://pavpanchekha.com/blog/lqc.html) makes random pages to test
  browsers. Here the pages come from the legal vocabulary of the library.
- Cost: one test script. No new part for the user.

### The big bet: a kit with a warranty

C3 can become a public promise: a page that passes the check has a short list of properties in each supported browser.
A failure is then a fault of the kit by definition. An agent that sees a broken legal page stops changing its markup
and reports the kit. This is the clearest difference from other libraries. It is only honest after C3 runs without
false alarms, so it is not a unit yet.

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

1. **C1, step 1:** make the three ancestor rules answer "unknown" for a fragment. This corrects a present fault.
2. **C1, step 2:** add the place, and the rule for a shared radio name.
3. **C3 as an experiment:** examine the 27 pages. Stop if they show no fault of the kit and no missing rule.
4. **C2**, after fault 2 is closed.

Decide on the warranty after C3.

## Limits of this research

- The lead repeated Fable's tests of C1 (six fragments) and C2 (810 calls) with the same result, but not the test of
  C3 (3,328 pages).
- "Not found" is the result of a limited search. It does not prove that nobody else does it.
- The lead checked 15 of the cited links. One, in Astra's appendix, gives an error (404). The lead read only parts of
  the two sources named in C1.
