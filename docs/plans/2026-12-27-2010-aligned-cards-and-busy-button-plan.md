# Aligned cards and busy button plan

This plan builds F7 and F8 of the [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md).
The owner selected them on 2026-12-27. Status: in progress. The work record at the end gives each result.

A failing public test comes first. Each unit is one commit on `main`, after `npm test` and the complete
Playwright suite.

## V1 (F7): cards that line up in a row

`data-variant="aligned"` on a `.grid` lines up the parts of its cards: the titles, then the texts, then the footers.
A part is a direct child of a card.

- Each card is a subgrid, and all the cards of a grid take the same number of rows. The number comes from the card
  with the most parts, through `:has()`. No author has to count.
- A `footer` that is the last part goes on the last row, also in a card with fewer parts.
- The space between the cards is a margin and not a row gap. A row gap also separates the rows inside a card, and in one
  column a card with fewer parts then shows an empty strip.
- The limit is six parts. If a card has more, the grid works as a plain grid, so no parts overlap.

Acceptance, in 3 engines with scripts on and off: the parts of cards in one row start at the same height. In one column, the
cards look the same as in a plain grid. A plain grid does not change.

## V2 (F8): a busy button

`aria-busy="true"` on a button shows a line that runs along its bottom edge. It shows after `--busy-delay`, so a fast answer
shows nothing. It goes away at once.

- The line is a background of the button. The two pseudo-elements are in use: `::before` gives the height of an icon
  button, and `::after` is the tooltip. A background also works on an `input` button, and it moves nothing.
- The label stays readable, because the line does not cover it.
- With reduced motion the line does not move.
- The skeleton does not wait. It can hold text that is not real yet, and a delay would show that text.

This is a change for a page that has `aria-busy="true"` on a button today: the button now shows the line.

Acceptance, in 3 engines with scripts on and off: the button looks the same as before until the delay ends, and then
it does not. Its size never changes.

## Work record
