# Plan: rederive three units of the checker

Status: built, except one part of phase 3. Phase 0 is `065c391`, phase 1 is `52c799b`, phase 4 is `83d1e21`, and phase 2 is
`7543941`. Of phase 3, only the move of `complete` into the page facts is built (`5ce1d11`). `formOwner` keeps its labels
`form`, `none` and `unknown`, because `null` and `undefined` in their place are easy to mix up. Measured result: 842 branches
after the three review fixes, and 818 now. The largest function has 72. The text below is
the proposal as written. Base commit: `634c5fe`. Scope: `bin/check.mjs` (1,303 lines). The other
modules are small or have no measured problem.

## 1. Summary

The checker is correct on its tests and has high coverage. Its weak point is size in three functions, which hold 301 of
its 839 branches. I wrote a new version of three units from the tests and the documentation, and measured each one.

| | Now | After phases 1 to 4 |
| --- | --- | --- |
| Branches in `bin/check.mjs` | 839 | 809 |
| Cyclomatic complexity | 633 | 610 |
| Lines | 1,303 | 1,282 |
| Largest function (`markupRules`) | 137 branches | 72 branches |
| Line and branch coverage | 100%, 99.6% | 100%, 99.5% |
| Tests | 230 pass | 230 pass |

The total falls by only 3.6%. The gain is in the function sizes, in one index of ids in place of two, and in fewer
parameters. Phase 1 and phase 4 also remove false reports. If these gains do not repay the review of about 650 lines of
patch, do only phase 0 and phase 4.

## 2. Baseline

`reports/rederive/measure.mjs` counts the branches in the syntax tree: `if`, `else`, `?:`, `case`, `&&`, `||`, `??`, loops,
`catch`, `?.`, and each exit inside a branch. A count by hand of `build.mjs` gave the same result.

| Module | Lines | Branches | Complexity | Imports | Line, branch coverage |
| --- | --- | --- | --- | --- | --- |
| `bin/check.mjs` | 1,303 | 839 | 633 | 5 | 100%, 99.6% |
| `bin/selectors.mjs` | 284 | 178 | 132 | 0 | 100%, 99.2% |
| `bin/vocabulary.mjs` | 100 | 0 | 0 | 0 | 100%, 100% |
| `bin/cli.mjs` | 83 | 24 | 20 | 3 | 100%, 60% |
| `build.mjs` | 30 | 9 | 8 | 2 | not measured |

| Largest functions | Branches | Complexity | Lines |
| --- | --- | --- | --- |
| `markupRules` | 137 | 119 | 143 |
| `check` | 97 | 68 | 132 |
| `problemsIn` | 67 | 54 | 92 |
| `checkTabs` | 41 | 28 | 57 |

`test/check.test.mjs` has 205 tests and runs in 0.8 s. No test is slow. `npm run test:mutation` plants small faults that
the tests must find. The stored report in `reports/mutation` is from 12 December and covers 477 lines, so I ran
the units of this plan again:

| Unit | Faults | Found | Score |
| --- | --- | --- | --- |
| Invoker rules in `markupRules` | 218 | 218 | 100% |
| `problemsIn` | 211 | 207 | 98.1% |
| `check` (command line) | 266 | 257 | 96.6% |
| `formOwner`, `checkInterval`, `isStepScope`, `checkFormState`, `checkSteps` | 370 | 314 | 84.9% |

## 3. Findings, by leverage

**F1. The invoker rules are 67 branches in the middle of `markupRules` (mechanical).** An invoker is a button or an input
with `popovertarget` or `commandfor`. The block finds the same target four times and repeats the conditions
"known value", "one element with this id" and "plain HTML element". Two maps, `byId` and `duplicates`, hold one fact. The new
form has one map from an id to all its elements, one reader for a known value (`valueOf`), and the functions
`checkInvokers`, `checkTarget` and `toggles`. Measured: 839 to 828 branches, and `markupRules` 137 to 72.
Risk: low. The tests found each planted fault in this unit.

**F2. Two readings of an undecoded name give false reports (type-driven).** The checker does not decode each character
reference. An attribute value is then unknown, but the state is a separate flag, `unresolvedReference`, that each rule must
remember. Two places in the `.tabs` rules do not test it. Both cases below are legal, and both give a report:
one tab set with the names `caf&eacute;` and `café`, and two tab sets with the names `a&colon;b` and `a&amp;colon;b`.
With `valueOf` from F1, both reads get an unknown value. Measured: 810 to 809 branches. The risk is low, see decision 2.

**F3. The result of `formOwner` has a tag that no test and no caller needs (type-driven).** It returns `{ kind, form }`, but the
callers ask only "is the form known" and "is it the same form". Of the 56 faults that the tests did not find, 16 are here. The
new form returns the form element, `null` for no form, or `undefined` for unknown. The fact `complete` (the text is a
whole page) moves into the page facts and leaves six parameter lists. Measured: 817 to 810 branches, and `formOwner` 19 to 12
lines. Risk: medium, because of test gap T1.

**F4. `check` is one function for arguments, file checks, three run modes and output (mechanical).** Standard input and files
print the same summary in two places. The new form has `readArguments`, which returns the options or an error, `unreadable`, which
returns the reason why a file cannot be used, and one loop for standard input and files. Measured: 828 to 817 branches. The
function has 97 branches now, and the largest part then has 41. Risk: low to medium. The random pages of section 8 do not
cover the command line, so only the tests judge it.

## 4. Tests to add first

Each item is a fault that the present tests do not find. I sorted them by reading. Some of the other survivors do not change
any report, for example a changed `kind` text.

- T1: two `.tabs` that share a name inside a `template` without a form. A copy of the template can go into any form, so the
  checker gives no report. No test states this, and F3 can break it.
- T2: an `output` with `data-show` whose `for` names an id that is missing, or that two elements have.
- T3: an `li` with `details` that is not in an `ol`, and a bound `class` on that `ol`, for the step scope.
- T4: `--options -:1` with a line that has no element, and with `{braces}` in the class, because standard input is rendered HTML.
- T5: a child of `ol.interval` that is not an `li`.

I found no test that asserts on internals: the suite uses only `check` and `checkHtml`. Keep it that way.

## 5. Architecture

The core rules read no file, with one exception. `bundled`, a variable of the module, holds the parsed kit, and
`checkClass` and `problemsIn` read it directly (3 lines). `check` gets `print`, `error` and `readStdin` as parameters, but it
calls the file system directly on 7 lines. The tests use temporary folders and run in 0.8 s, so a file-system port has no
measured benefit. I do not propose one.

`place` changes the tree of the page in 4 places, so `problemsInPlace` parses the page twice. On `example.html` (110,079
characters) a page check takes 9.0 ms and a fragment check 17.3 ms. That is fast enough, so I propose no change.

## 6. Documents to update

`DESIGN.md` names no function of these units, so phases 1 to 3 need no change there. For phase 4, extend the sentence in `README.md`
about an `id` with an undecoded reference to the `name` of a radio.

## 7. Phases

Each phase is one commit. The patches in `reports/rederive/` show the measured version and apply in this order to `634c5fe`.
Use them as a reference. Three fixes came after that commit (`4c16fe4` to `89132d4`): a list of undecoded ids in place of
`hasUnresolvedId`, a new comparison in `newProblems`, and one row of radios for two parts. On `89132d4`, only
`2-command.patch` applies. Merge the others by hand, and measure the branches again.

| Phase | Change | Patch | Branches after |
| --- | --- | --- | --- |
| 0 | Tests T1 to T5, each seen to fail on a planted fault | none | 839 |
| 1 | F1: invoker rules and one id index | `1-invokers.patch` | 828 |
| 2 | F4: command line | `2-command.patch` | 817 |
| 3 | F3: `formOwner` and `complete` | `3-form-owner.patch` | 810 |
| 4 | F2: undecoded names, with a test for each false report first | `4b-names-only.patch` | 809 |

After each phase, run these commands. The first two must exit with 0, and the third must show the count of the table.

```sh
npm test
npx playwright test test/e2e/contract.spec.mjs
node reports/rederive/measure.mjs --functions bin/check.mjs
```

For phases 1 to 3, also compare the reports of the old and the new checker. Keep a copy of the old `bin/` beside a `dist/`:

```sh
node reports/rederive/differential.mjs /path/to/old/bin/check.mjs bin/check.mjs 40000 11
```

## 8. Evidence for equal behavior

`differential.mjs` makes random pages and compares each report. Phases 1 to 3 together gave no difference on 77,243
different pages with 141,118 reports. A planted fault gave 57 different pages out of 10,000, so the method finds faults.
The first version of this script repeated a short cycle of pages. The numbers here are from the corrected version.

Two cases that the random pages missed do change in phase 1. I found them by reading:

- A `popovertargetaction` that Angular binds, `[popovertargetaction]="x"`, no longer gives the report "add
  popovertargetaction". The present report is false, because the value is unknown.
- A button that is itself the status popover that it toggles no longer gives that report.

## 9. What not to touch

- `matcher` in `bin/selectors.mjs` has 97 branches in 104 lines. It is one matching algorithm with a three-valued result. I
  did not measure its mutation score, and I have no shorter version.
- Do not replace the rules with the selectors of `dist/contract.css`. In an earlier trial, 14 checker tests then failed.
- Do not split `bin/check.mjs` into more files in this work. It removes no branch and adds modules.
- Do not merge the facts about undecoded ids and undecoded form ids. One committed test then loses its report.
- `problemsIn` (67 branches) has three parts in sequence. I did not try a new version.

## 10. Decisions for the owner

1. Phase 1 changes the two reports in section 8. Options: (a) accept both, (b) keep the report for the button that is its own
   popover, with one more condition. Recommended: (a).
2. Undecoded values. Options: (a) repair only the two name reads, phase 4. It also removes the true report for two sets that
   both have the name `caf&eacute;`, because the checker no longer compares undecoded names. (b) Treat each undecoded value as unknown in
   `dynamic()`, `4-unknown-value.patch`. It gives 801 branches, but it also removes true reports, for example "thead hides
   a control" for a link whose `href` has such a reference. (c) Change nothing. Recommended: (a).
3. Extent. Options: (a) all phases, (b) phases 0, 1 and 4, (c) phases 0 and 4 without the new structure. Recommended: (b). It has
   the largest function, both false reports and the strongest tests. The patch of phase 4 then needs a small merge by hand,
   and the branch count of that state needs to be measured.
