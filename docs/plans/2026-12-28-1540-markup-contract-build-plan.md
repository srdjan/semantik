# Build plan: effect check (M1) and contract stylesheet (M2)

Source: [the proposal](2026-12-28-1400-markup-contract-proposal.md). The user chose option A: build M1, then M2 as
a development stylesheet beside the present checker. Base commit: `0a31351`.

- M1 (effect check): the checker reports a kit attribute that has no effect on its element.
- M2 (contract stylesheet): `dist/contract.css` marks illegal markup in a live page.

M3 (`semantik describe`) and M4 (JSON manifest) are not part of this plan.

## Measurements before the build

All measurements used the kit of `0a31351`.

- M1 prototype: 546 kit and theme rules, 1,034 data attributes in the example page, the reference samples and the
  test fixtures, 17 ms. It reported two attributes, `#plain-link` and `#plain-hide-cell`. Both have no effect.
- M1 prototype on pages of other local projects: no report in the 27 files of the two projects that name the kit.
- M2 draft: 23 rules on 203 static inputs of the checker tests. Chromium 159, Firefox 159 and WebKit 27.2 accept
  each selector. Each engine agrees with the checker in 4,646 of 4,669 comparisons.

## Unit 1: effect check

Files: new `bin/selectors.mjs`; `bin/check.mjs`; `bin/vocabulary.mjs`; `test/check.test.mjs`; `stryker.conf.mjs`;
`README.md`; `DESIGN.md`.

### Rule

An attribute has no effect if its removal cannot change which kit, page or `--css` selectors match. The checker
reports it only when this is certain:

```text
data-size="sm"  has no effect on <a> here
```

The check runs only on an attribute that passes the present checks. The present messages stay as they are.

### Method

`bin/selectors.mjs` reads a selector into parts and tests. A match gives one of three results: yes (1), no (0) or
unknown (0.5). For each place where a selector asks for the attribute, the checker follows the path to that place:

- Each other condition on the path must be possible, so its result is not 0.
- In `:is()`, `:where()` and `:not()`, no other alternative can be certain, so its result is not 1.
- Other mentions of the same attribute on the same element count as unknown if its value satisfies them.
- Only the parts up to the attribute count. The checker does not look for the elements that come after it.

If one path passes, the attribute can have an effect and there is no report. A selector that the reader cannot
read counts as an effect for each attribute that it names.

### What counts as unknown

| Fact | Result |
|---|---|
| A pseudo-class or a pseudo-element that depends on state, position or the browser | unknown |
| An attribute other than `data-*`, `role`, `type`, `popover` and `tabindex`, because it can change after the load | unknown |
| `:has()` that finds nothing, and a missing sibling, because a swap can add content | unknown |
| A template value, a server tag between the attributes, a component or a custom element | unknown |
| An ancestor above a fragment or a `<template>` | unknown |
| A parent that is `template`, `slot`, `component`, `transition` or `p` | unknown for `>` |

The checker does not test an attribute on a component or a custom element. It does not test `data-theme`, because
the theme files use it on each element, also on `html`.

### Tree corrections

The parser must agree with the browser when a page omits an end tag:

- A block element closes an open `p`, as the HTML standard lists. `table` stays an exception, as today.
- `dt` and `dd` close each other.
- For the matcher, a `tr` directly in a `table` has a `tbody` parent.

### Tests

Add tests to `test/check.test.mjs` through `checkHtml` and the file check, in the style of that file:

1. Each of these gives the exact message: `data-size` on `p.card`, `data-placement` on `span.badge`, `data-width`
   on `div.cluster`, and `data-size` on a plain link.
2. The legal form of each attribute gives no report.
3. `data-show="open"` outside `summary` gives a report on a complete page and no report in a fragment.
4. State and content that can come later give no report: `data-skeleton="whole"` without a busy region, a striped
   table without rows, and an empty aligned grid.
5. Page CSS counts: a `<style>` element, `--css`, nested CSS with and without `&`, and `:has()`. A selector that the
   reader cannot read gives no report.
6. A template value in `class`, a server tag between the attributes, a component and a custom element give no
   report.
7. Omitted end tags of `p`, `dt`, `dd` and `tbody` give no false report.
8. A more specific message about the same attribute and element is the only one.
9. `data-theme` on `html` gives no report.

### Acceptance

- Each new test fails before the change for the reason of the missing check. The guards (2, 4 to 9) must fail when
  the related condition is removed from the code.
- `npm test` exits with 0. The present expectations in `test/check.test.mjs` change only where a sample had an
  attribute without effect. List each changed sample in the report.
- `example.html`, the reference samples and the README samples give no report.
- `npx stryker run --mutate bin/selectors.mjs`: each survivor gets a test or an explanation.

## Unit 2: contract stylesheet

Files: new `scss/contract.scss`; `build.mjs`; `dist/contract.css` and `dist/contract.min.css`; new
`test/e2e/contract.spec.mjs`; `test/docs.test.mjs`; `README.md`; `DESIGN.md`.

### Rules

The draft in `reports/markup-contract/contract.css` (not tracked by Git) has 23 rules. Each rule sets two custom
properties and an outline:

```css
.toggle .toggle { --rule: toggle-nested; --problem: "toggle cannot be nested"; outline: 3px solid red; }
```

- Register `--rule` and `--problem` with `@property` and `inherits: false`. Without this, each child of a faulty
  element also has the values.
- The file has no layer, so it wins over the kit.
- Write one Sass mixin, `fault($rule, $problem)`, and one rule for each fault.

### Corrections to the draft

- `stack-thead` and `fold-outside` use `:has()` in `:has()`. Browsers discard that part, so a `details` without a
  `summary` is not found. Select the hidden control itself, not its container.
- Both rules treat a link in a disabled `fieldset` as disabled. Use `:enabled` for form controls only. It also
  knows the first `legend`.
- `tooltip-blank` finds only an empty `aria-label`. CSS cannot test for a label of spaces. The checker reports it.

### Tests

`test/e2e/contract.spec.mjs` holds one table with a row for each rule: the rule name, the message of `checkHtml`,
a faulty sample and a legal sample. For each row, in each browser project:

1. The faulty sample gives that rule in the page and that message from `checkHtml`. Neither gives another.
2. The legal sample gives nothing in both.

Further tests: each `--rule` of `dist/contract.css` has a row; `example.html` has no fault; content that a script
adds later is marked; a child of a faulty element is not marked.

### Acceptance

- The new spec passes in the six browser projects. Each test fails when its rule is removed.
- `npm test` exits with 0.
- `reports/markup-contract/browsers.mjs` gives no difference that is not explained in the report.
- The checker keeps all its rules. The number of rules that can move from JavaScript is a later decision.

## Order and owners

| Unit | Model | Worktree | Turn budget |
|---|---|---|---|
| 1 | Sonnet (`sonnet-implementer`) | `/private/tmp/semantik-m1` | not measured |
| 2 | Sonnet (`sonnet-implementer`) | `/private/tmp/semantik-m2` | not measured |

The units share only `README.md` and `DESIGN.md`, so they run at the same time. Opus reviews each diff, runs the
checks, and puts unit 1 and then unit 2 on main.
