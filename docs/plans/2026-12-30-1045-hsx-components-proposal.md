# Components in HSX, building blocks in semantik

**Status:** accepted on 2026-12-30. The owner chose 5(a), 6(a), 7(a) and then 8(b). `hsx` has the action `open` (commit
`4519e5d`) and the example `tool-library`. The package `@srdjan/hsx` does not export its components.

- semantik keeps its classes, its attributes and its checker.
- The first HSX page with a stacked table, a dialog, a labelled field, a menu or a toast brings its component with it.
- A page that must open a toast or a dialog after an answer uses the action `open`.

The question of the owner: `hsx-styles` in the `hsx` repository is the main consumer of semantik. What if semantik
gives only basic CSS building blocks, and HSX uses them inside its components?

## Answer

Yes to components in HSX. No to a smaller semantik, for now.

An application author gets the same source in both cases, and the browser gets the same CSS. So the split of the kit
gives the author nothing. It moves two thirds of the CSS and its tests, and it breaks the users that have no HSX.

The proposal: components for the parts that need matching IDs, roles or labels belong in HSX, and they write the
present semantik markup. This replaces the server functions of decision 1 in the
[proposal of this morning](2026-12-30-0820-terse-markup-proposal.md). Build each component with the first HSX page that
needs it. Today there is no such page: no application uses HSX and semantik together.

## What HSX has today

- `variant`, `size`, `tone` and `stats` are typed props. HSX writes the `data-*` attributes.
- `ServerTabs` and `SplitStats` are components that write kit markup.
- `hsx-styles` has a copy of the kit. The tests of HSX send each example page through the semantik checker.
- `hsxComponent` is a different thing: a route, its handler and its view. A new view component needs another term.

On 2026-12-29 the owner chose native elements "over a component for each tag" in the HSX plan for semantik authoring.
That plan keeps other parts as HTML "until a real caller shows a repeated relationship or a recurring mistake".
This proposal keeps that rule: each component has a relationship, and it waits for a real caller.

## Two ways to divide the work

**A. Components over the present kit.** semantik keeps its classes, attributes and checker. HSX components write them.

**B. A split.** semantik keeps tokens, the reset and the rules for plain elements. The CSS of each part moves to HSX,
beside the component that uses it.

| Question | A | B |
| --- | --- | --- |
| Source of an application | Short | The same as A |
| CSS in the browser | 16,586 bytes with gzip | The same parts, so about the same |
| CSS that moves to HSX | None | 66% of the minified kit |
| Test files that move or change | None | 26 of 35, which run in three browser engines |
| Pages without HSX | No change | They lose badges, cards, tabs, layout classes and more |
| Change of one part | Two repositories: a tag, then a copy | One repository |

The gain of B is the last row. HSX updated its copy of the kit two times on 2026-12-29.

These users of semantik have no HSX components, so B breaks them:

- the skills `fullstack-expert` and `web-app-designer`, which are the default stack for new applications
- the site of `dev-team`
- `hsx-widgets`: its guidelines tell a model to write raw HTML with `badge`, `callout`, `stack`, `stats` and `steps`

B stays possible later. After A, only HSX writes the markup of these parts, so a later split does not change the
applications that use the components.

## What the components gain

The test page is a shorter form of the Toolshed page of the [book](../book.md) in TSX. It has a dialog with a form, a
stacked table, a menu, a toast and two cards.
Each version gives the same HTML, to the character, and the checker accepts it.

| Version | Characters | Lines after `deno fmt` |
| --- | ---: | ---: |
| HSX today | 4,048 | 140 |
| Five components | 2,267 (44% less) | 81 |
| Also layout, card and choice group | 1,573 (61% less) | 66 |

The gain is only in pages with complex parts. The 43 examples of HSX that load the kit are simple pages:

- They use 12 of the 23 classes. The most common are `stack`, `shell`, `center`, `card` and `cluster`.
- Two have a dialog and four have a table. None has a menu, a toast or a stacked table.
- Style attributes are 3.6% of the TSX characters, the page frame is 3.9%, and named cards are 0.4%.

So components would change little in these examples.

The applications show the same. The numbers count tags in the source, without tests.

| Application | HSX | semantik | Dialogs | Tables | Forms | Labels |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `stratum-wallet` | Yes | No, own CSS | 0 | 2 | 9 | 2 |
| `blogo` | Yes | No, own CSS | 1 | 0 | 1 | 0 |
| `ruler` | Yes | No, own CSS | 0 | 0 | 1 | 0 |
| `doyaya` | Yes | No, own CSS | 0 | 0 | 0 | 0 |
| `dev-team`, the site | No | Yes | 0 | 3, all stacked | 18 | 24 |

`metadoor` has more forms than all of these, but it replaced HSX with its own renderer.

## The components

| Component | What must agree, and is written one time |
| --- | --- |
| `StackedTable` | The column name in the header and in each cell, and all table roles |
| `Dialog` and `DialogButton` | One ID in the button, the dialog, its title and its close button |
| `Field` | The label, the control and the error message |
| `Menu` | The button and its list |
| `Toast` | The message and its close button |

Not in the set: the page layout, because `hsxPage` with a `children` prop already does this, and `stratum-wallet` uses
it. Also not: badge, card, callout, button and the layout classes. They have one tag and no relationship.

Place them in `@srdjan/hsx` beside `ServerTabs`. A new package is not necessary.

**Mistakes.** The types reported all six test mistakes, for example a dialog without a title. Two mistakes stay
outside the types. The checker finds a button that opens a missing dialog. Nothing finds a raw stacked row without its
labels, and `StackedTable` makes that mistake impossible.

**HTMX.** `Dialog` passes typed `post`, `target` and `swap` props to its form.

## No custom elements

This morning I recommended two custom elements, `s-show` and `s-select`. For HSX, `s-show` is not necessary.

HSX already has a browser script with declared actions (`on` and `act`). I added one action, `open`, to a copy of it.
It costs 96 bytes. A server answer with an `HX-Trigger` header then opened a toast and a modal dialog in Chromium,
Firefox and WebKit. With the present script, both stayed closed.

```tsx
<div id="sent" popover="manual" role="status" on={loanSaved} act="open">
```

The dialog stays in the page, and only its content changes. So the HTMX problem with a removed `open` attribute does
not occur. The "select all" checkbox is not covered. Leave it out until an application needs it.

## Effect on semantik

- The function library of decision 1 is not built here. HSX gets the components.
- The kit gets no script and no custom element.
- The classes, the checker and the book stay. The HSX tests and the users without HSX need them.

## Decisions

5. **Behaviour with a script** (replaces the earlier options):
   (a) add the action `open` to the browser script of HSX, with the first page that needs it (recommended),
   (b) add the custom elements beside the kit,
   (c) add nothing.
6. **When to build:**
   (a) build each component with the first HSX page that needs it (recommended),
   (b) move the `dev-team` site to HSX, and build `StackedTable` and `Field` there. It is a real caller, and it already
   uses the kit. The work is not measured.
   (c) build all five now, with an example in the `hsx` repository. This gives no evidence from a real page.
7. **Division of the work:**
   (a) components in HSX over the present kit (recommended),
   (b) the split,
   (c) no components.

8. **An example with components in `hsx`** (asked on 2026-12-30, after decisions 5 to 7):
   (a) one example with a dialog, a field and a stacked table inside its own folder,
   (b) the same example, and also the toast and the action `open` (chosen),
   (c) no example before a real page needs it.

Decision 8(b) changes 5(a) and 6(a) in one point: the action `open` and an example came before a real page. The rule for
the package `@srdjan/hsx` stays: it gets a component only when a page of an application needs it.

Reasons to choose 7(b) later: the skills and the `dev-team` site move to HSX, and a model composes components in place
of raw HTML.

## Method and limits

- The scripts and pages are in `demos/hsx-layers/`, which Git ignores. Nothing in the `hsx` repository changed.
- The usage numbers come from 78 pages that the example handlers return. States after a click are not in them.
- The 66% counts selectors with a class or a `data-*` attribute, except `data-theme`.
- "26 of 35" counts test files with a class attribute, a class locator or a `[data-*]` selector. I did not judge each
  test.
- The `open` action ran with raw attributes and no HSX server. The TSX line above is a sketch.
- Not measured: the work to move the `dev-team` site to HSX, and screen readers.
