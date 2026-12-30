# A dialog on a phone: a sheet as tall as its content

Status: the owner accepted both recommendations on 2026-12-30. Decision 1 is built.
Decision 2 is a trial, and its result is at the end of this page.

## The keyboard of the phone

The proposal did not name this risk: the keyboard opens over the lower part of the
screen, where the sheet stands. Measured on 2026-12-30 with the real keyboard, in
Safari on iOS 27.3 and in Chrome 134 on Android 16, for a dialog with one field and
a dialog with four fields. Both browsers move the view, so that the field with the
focus and the Save button stand above the keyboard. A form longer than the screen
behaves as before.

One small flaw stays in Safari: while a person types, a strip of the page shows
between the sheet and the keyboard without the dim layer. Safari cuts each layer at
the edge of the page area. A longer backdrop and a shadow below the sheet did not
change it.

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

## Result of the trial

Recommended: no rule. A prototype of the rule reported each of three faulty headings
and none of four correct ones. Then it read 6,214 pages and templates of the local
projects, with 15,724 headings, and reported none. A text search without the parser
of the checker gave the same count. The only known case is my own draft.

One statement above was wrong. I wrote it from a test of Playwright, which computes
names with its own code. In the data of the browsers, `<h1><span role="status">` has
no name in Chromium and Firefox, but Safari on iOS 27.3 keeps the name. Finding 12 in
`docs/findings.md` has the facts.
