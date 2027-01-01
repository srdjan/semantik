# CSS snippets of 2027: what semantik can adopt

**Status:** proposal of 2027-01-01. Nothing is built. The owner selects the units.

The source is [5 CSS snippets every front-end developer should know in 2027](https://nerdy.dev/5-css-snippets-every-front-end-developer-should-know-in-2027)
by Adam Argyle.

## Answer

The kit already uses two of the five techniques: `field-sizing` on a textarea and anchor positioning on a menu.
Each of them can repair one fault that the kit has now. These are the units U1 (`rows` on a textarea) and U2 (a
tooltip near an edge). The other three techniques need no change in the kit.

| Technique | Support (MDN data) | The kit now | Decision |
|---|---|---|---|
| `field-sizing` | Chrome 123, Firefox 152, Safari 26.2 | On each `textarea` | U1 |
| Anchor positioning | Chrome 144, Firefox 148, Safari 26 | On menus and panels, not on tooltips | U2 |
| Anchored queries | Chrome 143 only | None | No change |
| `@container style()` | Chrome 111, Firefox 151, Safari 18 | None | No change |
| Number ranges in `style()` | Chrome 142, Firefox 151, not in Safari | None | No change |
| `corner-shape` | Chrome 139, Safari 27.3, Firefox preview | None | Page CSS |
| Element view transitions | Chrome 147 only | None | No change |

## U1: `rows` on a textarea

**Fault.** The kit ignores `rows`. A textarea with `field-sizing: content` takes its height from its text, and the
kit then sets a minimum of 2.5 control heights. Each empty textarea is thus 100px high. The result is the same in
Chromium 159, Firefox 159 and WebKit 27.2:

| `rows` | Kit now | With U1 |
|---|---:|---:|
| not set | 100px | 100px |
| 1 | 100px | 42px |
| 2 | 100px | 66px |
| 5 | 100px | 138px |
| 10 | 100px | 258px |
| 5, with 12 lines of text | 330px | 330px |

**Change.** One rule reads the attribute, and the textarea still grows. Typed `attr()` needs Chrome 133, Firefox
155 or Safari 27.3. An older browser keeps the height that it has now.

```css
@supports (width: calc(attr(rows type(<number>), 0) * 1px)) {
  textarea[rows] {
    min-block-size: calc(attr(rows type(<number>), 2) * var(--control-lh) + 2 * var(--space-2) + 2 * var(--border-width));
  }
}
```

**Cost.** 16 bytes with Brotli in `alloy.min.css`, and no new name.

**Effect on pages.** A textarea with `rows` of 1 to 3 becomes lower than now. No page, guide or test in this
repository uses `rows`. The views of `metadoor` use it with values from 2 to 20. It was not checked which of these
pages link the kit. A textarea with `data-variant="bare"` has no padding and no border, so the
build must leave them out of its height. The trial did not do this.

## U2: a tooltip near an edge

**Fault.** The tip is an absolute box in its control, so each scroll box and each window edge cuts it. The three
engines give the same result. The full tip in this test is 130 by 26px.

| Place of the control | Visible now | With U2 |
|---|---|---|
| Last row of a table region | 130 by 11px, and the region scrolls 15px | all, below |
| First row, `data-placement="up"` | 130 by 11px | all, below |
| End edge of the page | 83 by 26px, and the page scrolls 47px sideways | all |
| Bottom edge of the page | nothing, and the page scrolls 31px | all, above |
| Top edge, `data-placement="up"` | nothing | all, below |
| Header of a small dialog | 107 by 26px | all |
| Footer of a small dialog | 107 by 11px | all |
| In a `popover` panel | nothing | all |

`data-placement` exists to avoid these cuts by hand. With U2 it becomes a preference, and the browser turns the tip
when there is no room. The markup does not change.

**Change.** Inside `@supports (position-area: self-block-end)`, the tip gets `position: fixed`, a `position-area`
for each placement, and `position-try-fallbacks: flip-block`. The control is the anchor without a name. An older
browser keeps the present tip.

**Cost.** 98 bytes with Brotli, and no new name.

**Limits that the trial found:**

- Firefox 159 puts the tip in the wrong place when the control and the page have different directions. Eight forms of
  the rule failed there. An exclusion keeps the present tip for such a control, and it works in the three engines. A
  page that is right-to-left as a whole gets the new tip.
- The gap to the control grows from 5px to 6px.
- Two tooltip tests fail in the six projects, because they assert the exact `top`, `bottom` and `translate`
  values. They must assert the place that the visitor sees.

## A smaller fault: a menu in a part with another direction

The menu uses `span-inline-end`, which follows the page and not the part. In a right-to-left part of a left-to-right
page, the menu must line up with the right edge of its button. In Chromium and WebKit it lines up with the left edge.
In Firefox it is 9px away from the right edge. The value `span-self-inline-end` is a probable repair for Chromium and
WebKit. A test of the menu in the three engines can confirm it. No project reported this fault.

## Not adopted

- **Style queries.** The browser floor is Firefox 125 and Safari 17.5, and the kit cannot lose a state below
  Firefox 151. The kit already has the technique in another form: a `:has()` rule sets a private property on a
  parent, and the children read it. The [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md#rejected) also
  rejected them for variants, because published measurements show slower updates.
- **Anchored queries.** They move the arrow of a tip that turned. The tips and panels of the kit have no arrow.
- **`corner-shape`.** A brand can write `.card { corner-shape: squircle; }` in its own file. This works on the
  kit in Chromium and WebKit, and Firefox 159 keeps the round corner. A token would add a name without a gain.
- **Element view transitions.** They need a script, and the kit has none. Only Chromium has them.
- **`field-sizing` on inputs and selects.** The kit gives a field the full width of its column, so that fields line
  up. A width that follows the value can also show the length of private data.

## Evidence and limits

The scripts, the logs and the trial patch are local in `reports/css-snippets-2027/`, because Git ignores that folder.
The trial ran in a copy of `fb598bf`. Five browser specs ran there in six projects before the exclusion: `overlays`,
`controls`, `contract`, `overflow` and `example`. 1,600 cases passed, 2 were skipped and 18 failed. All 18 were
tooltip tests. With the exclusion, only the tooltip tests ran again: 54 passed and 12 failed.

The other browser specs and `npm test` did not run on the trial. No test ran on a browser between the floor and the
versions in the table, and no test used a screen reader.

## Decisions for the owner

1. **U1, `rows` on a textarea:** (a) build it with the exact height (recommended), (b) build it, but never below the present
   100px, (c) no change.
2. **U2, a tooltip near an edge:** (a) build it with the exclusion (recommended), (b) no change.
3. **The menu in a part with another direction:** (a) record it in the [findings](../findings.md) and wait for a project
   that needs it (recommended), (b) repair it with U2.

Each unit is one commit. It starts with a failing public test, as [DESIGN.md](../../DESIGN.md#changing-a-contract) requires.
