# Aligned cards and busy button plan

This plan builds F7 and F8 of the [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md).
The owner selected them on 2026-12-27. Status: done. Both units are committed on
`main` and not released. The work record at the end gives each result.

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
- Forced colours remove a gradient background, but not an image. There the line is a grey SVG image.
- An avatar button has no line, because a line at the bottom of a circle looks like a cut.
- The skeleton does not wait. It can hold text that is not real yet, and a delay would show that text.

This is a change for a page that has `aria-busy="true"` on a button today: the button now shows the line.

Acceptance, in 3 engines with scripts on and off: the button looks the same as before until the delay ends, and then
it does not. Its size never changes.

## Work record

Each commit passed `npm test` (216 tests) and the complete Playwright suite in 6 projects, on the state that was
committed. In 7,880 rows of computed colours for each theme and engine, the fixture pages had no difference.

| Unit | Commit | Complete suite | `alloy.min.css`, Brotli |
|---|---|---|---|
| Before | `1b3a9d1` | - | 10,441 bytes |
| F7 | `c76a123` | 4,740 passed | 10,590 bytes |
| F8 | `25b857b` | 4,786 passed, 2 skipped | 10,746 bytes |
| Repair of F7 | `617db2e` | 4,792 passed, 14 skipped | 10,803 bytes |
| Review repairs | `ba46240` | 4,804 passed, 14 skipped | 10,852 bytes |

**F7.** Changed: `scss/components/_card.scss`. Tests: "aligned cards" in `test/e2e/layout.spec.mjs`. Each of four faults
made on purpose failed one test: a row gap, no limit of six, a footer that is not on the last row, and the wrong gap.

**Repair of F7.** The first version made Chromium restyle most of the page on each state change, also on a page without
aligned cards. With 1,000 rows, a checkbox change went from 3 to 31 ms, and a fold that opens from 4 to 35 ms. The suite
did not find it. The timings did, but they ran after the commits. The cause was a `:has()` rule that selects the cards
inside its grid. A `:not(:has())` and a plain `:has()` were both slow. Now each `:has()` sets private properties on the
grid itself, and the cards read them. The two values are 3 and 5 ms again. The new test
`test/e2e/restyle.spec.mjs` counts the restyled elements in the Chromium trace. It fails on the first version of F7, and
also on the state before F1.

**F8.** Changed: `scss/components/_button.scss`, and the token `--busy-delay` in `_tokens.scss`. Tests: "busy button" in
`test/e2e/controls.spec.mjs`. They compare pictures of the button before, during and after the wait. WebKit has no
emulation of forced colours, so that test runs in Chromium and Firefox only.

**Review.** Codex (gpt-6.3-astra) read the change and gave 10 findings. Each of the seven about the CSS was reproduced.
Three are repaired: a `.card.grid` with more than six parts overlapped, a button without a border showed nothing in forced
colours, and an aligned grid without a visible card pulled the next content up. Four are limits of the method and are
in the reference: text without an element, a background image of the page, cards with different classes, and `.cluster` in an
aligned card. The three findings about tests are repaired. An extended test then found one more fault, a footer that went
to the top of a `.card.grid` with seven parts.

**Timings.** `test/performance.mjs` with 1,000 rows ran twice for each engine, before F7 and after the repair. The values
after are inside the spread of the runs before, or within 1 ms of it. In WebKit the spread is up to 6 ms. In an aligned grid of 300
cards, one added card takes about 1 ms in Chromium, 2 ms in Firefox and 4 ms in WebKit. Each number comes from one machine.

**Oldest browsers.** Both units work in Chromium 123 and WebKit 17.4. Firefox 125 does not start on this macOS version,
so it was not tested.

**Remaining limits.**

- Text in an aligned card without an element can cover another part. CSS cannot select it, and the checker does not
  report it.
- Aligned cards need the same parts in the same order. An optional part in one card lines up with a different part of
  its neighbour, and leaves an empty space.
- A page rule that sets a bottom margin on an aligned grid adds the gap of the grid to it.
- The checker accepts `data-variant="aligned"` on an element that is not a `.grid`. It treats `data-width` the same way.
- `aria-busy` does not stop a second click, and the page must set it. HTMX 4 adds the class `htmx-request`, not this
  attribute.
- No test used a screen reader or real Windows high contrast.
