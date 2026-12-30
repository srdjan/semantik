# A dialog on a phone: a sheet as tall as its content

Status: open. The owner decides.

## Problem

Below 577px each dialog of the kit fills the screen. For a short dialog most of
the screen is then empty, and the button is far from the thumb. Measured on
2026-12-30 at 375 by 760 pixels, for the two dialogs in `docs/reference.md`:

| Dialog | Height | Content |
| ------ | ------ | ------- |
| `new-invoice` | 760px | 246px |
| `rename-item` | 760px | 90px |

The example `rental-shop` in `../hsx` has page CSS for a sheet at the lower edge.
The example `tool-library` has the full screen of the kit.

## Options

1. **The default changes (recommended).** Below 577px a dialog is a sheet at the
   lower edge, as tall as its content, and at most as tall as the screen. A long
   form still fills the screen. The side panel (`data-placement="end"`) does not
   change. There is no new name to learn. The test "at 375px the open dialog
   fills the screen with no radius" changes to this rule.
2. **A new value.** `data-placement="down"` makes the sheet, and the default
   stays. The checker, its tests and the reference get one more value, and each
   page must know it.
3. **No change.** A page that needs a sheet keeps its own CSS, about eight lines.

## Also found: a heading without a name

`<h1 role="status">` is not a heading for a screen reader, and
`<h1><span role="status">9 available</span></h1>` is a heading without a name.
I made both errors in a draft on 2026-12-30, and the checker reported neither.
`<h1><span aria-live="polite">9 available</span></h1>` is correct. A rule for the
checker needs a trial on real pages first, as the other rules had.

## Decisions

1. The dialog on a phone: option 1, 2, or 3. Recommended: 1.
2. A trial of the checker rule for headings: yes or no. Recommended: yes.
