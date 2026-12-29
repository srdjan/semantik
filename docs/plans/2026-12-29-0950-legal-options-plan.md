# Build plan: the options of one element (C2)

Source: [the proposal](2026-12-28-1640-dx-contract-next-proposal.md). The owner approved C2 on 2026-12-29.
Base commit: `131fbd6`.

C2 is a list of the kit attributes and values that an element accepts in its place. An agent asks for it before it
writes markup.

## Interface

```
node bin/cli.mjs check --options invoices.html:12
invoices.html:12  <td>
  data-hide="stacked|xs|md-up|print"
  data-label="text"
  ...
echo '<td></td>' | node bin/cli.mjs check --options -:1 --in invoices.html#row-1
```

The address is `file:line`, as in each report of the checker. The proposal used a CSS selector. A selector needs a
second selector engine and a rule for many matches, so this plan does not use it. If more than one element starts on
the line, the command lists each of them.

`--in`, `--css` and `--allow` work as before. The exit code is 0. A wrong address is a usage error with exit code 2.

## Rule

An option is in the list only if the checker gives no new problem when the element has it. The command puts each kit
value on the element in the parsed tree and runs the same rules. So the list and the checker cannot disagree.

An attribute that needs a different change first is not in the list. For example, `data-tooltip` needs `aria-label`.

## Units

1. **Checker, an `#id` in a page rule.** The reader did not know `#id`, so such a rule made each value legal on every
   element.
2. **Kit, the danger variant.** Two tone rules named `[data-variant="danger"]` without a button. So the checker
   accepted it on a paragraph, where it does nothing.
3. **Checker, `--options`.** `parseInPlace` and `newProblems` come out of `problemsInPlace`. `optionsOf` is new.

## Acceptance

- `npm test`, `contract.spec` in the six projects, and for unit 2 the complete browser suite and the timings.
- For each start tag of the reference: each option in the list passes the checker, and each other kit value fails.
- In Chromium: each option in the list that changes no computed style has an explanation, such as a state.
- The time of one list on `example.html`.

## Result

The three units are built. Measured on 2026-12-29:

- The list agrees with the checker for 337 start tags of the reference: 18,535 values, no difference.
- Chromium compared the computed styles for 126 kinds of element and 1,754 listed values, at two widths and in print. A
  value without a change repeats a default, needs a state or later content, or loses to a different rule. The last
  group has one member: `data-tone` on a danger button. The checker compares selectors, not the cascade.
- One list on `example.html` takes 0.44 s, with the start of Node.

`data-tooltip` without `aria-label` stays out of the list, and the list gives no reason for it.
