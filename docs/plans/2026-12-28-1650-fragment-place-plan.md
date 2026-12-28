# Build plan: a fragment in its place (C1)

Source: [the proposal](2026-12-28-1640-dx-contract-next-proposal.md). The owner chose the complete C1, and C3 as an
experiment without a change to the kit. Base commit: `4566a73`.

C1 has two units. Unit 1 removes false alarms on fragments. Unit 2 lets the checker read a fragment in the element
that receives it, and finds two tab sets that share a radio name.

## Unit 1: a rule about a missing ancestor needs a complete page

Three rules in `bin/check.mjs` report an ancestor that they do not see:

| Rule | Ancestor |
|---|---|
| `data-show="focus" is not inside search` | `search` |
| `data-show="..." is not inside a form or fieldset` | `form`, `fieldset`, a step with `details` |
| `ol.steps has no role="list"` | `nav` |

In a fragment, the ancestor can be in the page that receives it. So each rule reports only when the ancestors are
known: the present `complete` flag is true and the element has no `scope` (it is not in a `template`). M1 (the effect
check) has the same condition. The messages stay as they are.

The special case `unseenForm` in `parse` becomes unnecessary, because a complete page has no server tag. Remove it.

`dist/contract.css` does not change: a live page shows all ancestors.

## Unit 2: a fragment in its place

### Interface

```
node bin/cli.mjs check rows.html --in invoices.html#rows
curl -fsS http://localhost:8080/rows | node bin/cli.mjs check - --in invoices.html#rows
```

```js
checkHtml(fragment, { page: pageHtml, target: 'rows' });
```

`--in` applies to each path and to standard input. A missing file, a missing `#id`, an `id` that the page does not
have, or a second `--in` is a usage error with exit code 2. `checkHtml` throws an `Error` for an unknown `target` and
for only one of the two options.

### Placement

The checker parses the page and the fragment separately. Then it joins the trees:

1. A root element of the fragment that has the `id` of an element in the page replaces that element. This is
   `outerHTML`, a morph and an out-of-band swap.
2. All other root elements replace the content of the target. This is `innerHTML`, the default of HTMX.

The build changed these rules in two points, because elements were lost:

- If rule 2 applies, a root with an `id` from the old content of the target is new content too. A list reload sends
  such rows.
- If an ancestor of the replaced element is also replaced, the root goes next to the replacement of that ancestor.

If only rule 1 applies, the content of the target stays. The checker looks for ids outside a `template` only. A
fragment with an `html` element is a complete page: report a usage error.

Limits to state in the README: content that the server appends is read as a replacement. An out-of-band swap with a
selector, and `hx-partial`, have a different target: check that part alone with its own `--in`.

### Report

The output has only problems that the fragment causes:

- each problem in the fragment, with the line of the fragment;
- each problem in the page that the page did not have before, with the file and the line of the page. An example is a
  button in the page that names an `id` that the fragment removed.

`checkHtml` marks a problem in the page with `page: true`.

Method: count the lines of the fragment on from the last line of the page. Then `problemsIn` needs no second line
type. After the check, change the lines back. A message that names a line, such as `duplicate id "a" (first on line
4)`, must name the correct line and say `of the page` where this applies.

The joined tree is complete if the page is complete and the fragment is static HTML. A page with server tags stays
incomplete, so the ancestor rules stay silent there.

### Rule for a shared radio name

On a complete page, two `.tabs` with the same radio `name` and the same form owner are one radio group. A click in one
set then changes the other (confirmed in Chromium 159). The new rule reports it at the second set:

```text
radios in .tabs share the name "status" with the .tabs on line 12, so each set changes the other
```

The rule uses the form owner that `checkTabs` already computes. An unknown owner or a dynamic `name` gives no report.

## Tests

In `test/check.test.mjs`, through `checkHtml` and the file check, in the style of the file:

1. Each of the three samples alone gives no report. On a complete page without the ancestor, it gives the present
   message. On a complete page with the ancestor, it gives no report. In a `template` of a complete page, it gives no
   report.
2. The row `<tr><td data-label="A">1</td><td data-hide="stacked">2</td></tr>` gives two reports in a table that never
   stacks, and none in a stacked table.
3. An item that is not `li` in the content of `menu[popover]` gives the present message when the menu is the target.
4. A root element with the `id` of the target replaces it: a table fragment is not a table in a table. A second root
   with the `id` of another page element replaces that element.
5. New content with the ids of the old content gives no `duplicate id`. An `id` that the page has elsewhere does.
6. A button in the page that loses its target gives a report with `page: true`, and the command prints the page file.
   A problem that the page had before gives no report.
7. Lines: a fragment problem on line 2 gives line 2, also after a long page. A `first on line` part names the page.
8. A page with server tags gives no ancestor report.
9. The usage errors: each prints the reason and exits with code 2.
10. Two `.tabs` with one name give one report. Different names, different forms, and a dynamic name give none. A
    fragment with `.tabs` gives the report when the page has a set with that name.

`test/e2e/contract.spec.mjs`: the samples of `show-focus`, `form-state` and `steps-role` become complete pages.

## Documents

`README.md` "Check markup": the option, one HTMX example, the limits, and which rules need a complete page.
`DESIGN.md` "Checker". The usage text in `bin/check.mjs`. Simplified Technical English.

## Acceptance

- Each new test fails before its change for the reason of the bug or the missing option.
- `npm test` and `test/e2e/contract.spec.mjs` in the six browser projects exit with 0.
- `example.html`, the reference and the README samples give no report.
- A present expectation changes only for a sample that is a fragment. The report lists each one.
- Mutation tests of the changed functions: each survivor gets a test or an explanation.

## C3 experiment

The lead examines the pages that fail the overflow test, without a change to the kit, and writes the result in the
proposal. Each page is one of three: a kit fault, a missing rule, or a wrong test. The first count, 27 pages, was not
valid. The proposal has the correct result.

## Order

| Unit | Owner | Worktree | Turn budget |
|---|---|---|---|
| 1, then 2 | Sonnet (`sonnet-implementer`), one commit each | `/private/tmp/semantik-c1` | not measured |
| C3 | Opus, at the same time | scratch folder | not measured |

Another session has uncommitted changes in `bin/check.mjs`, `bin/selectors.mjs` and `test/check.test.mjs`. Opus puts
the commits on main after that session commits, and runs all checks again on the result.
