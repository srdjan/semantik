# Exploration report

Bombadil 0.8.0 (`@antithesishq/bombadil`) explores a fixture page at random and checks properties in every state that it reaches. Plan section 11.8 gives the rules. The command is `npm run test:explore`.

## Pilot on the layout page (2026-11-30)

The spec is `test/explore/layout.mjs`. It has two properties and the Bombadil default properties:

- `noHorizontalOverflow`: the page never scrolls sideways.
- `focusClearOfHeader`: after a Tab, the sticky header covers no part of the focused element.

First, each property had to fail on a broken copy of `layout.html`. A 500px block at a 375px viewport made `noHorizontalOverflow` fail with an overflow of 149px. A fixed header over the full viewport made `focusClearOfHeader` fail 0.381 s after a Tab. Both runs exited with code 2.

Then each width ran for 60 s on the real page:

| Width | Run time | Actions | Violations | Exit code |
| --- | --- | --- | --- | --- |
| 375px | 60 s | 1684 | 0 | 0 |
| 1280px | 61 s | 1991 | 0 | 0 |

At 375px, the actions were 820 Tab presses, 560 clicks, 245 downward scrolls, 55 reloads and 4 waits. At 1280px, they were 1015 Tab presses, 592 clicks, 318 downward scrolls, 64 reloads and 2 waits. The layout page has no field and no link, so Bombadil typed nothing and did not navigate.

## U5 disclosure page (2026-11-30)

The spec is `test/explore/disclosure.mjs`. It adds one property to the layout properties and the defaults:

- `oneTabPanel`: in each `.tabs`, exactly one panel shows.

A broken copy of `disclosure.html` with the panels as `div` elements, not `section` elements, made `oneTabPanel` fail at load with 4 panels shown. The run exited with code 2.

U5 also tried `oneOpenDetails`: for each `name`, at most one `details` is open. No broken copy made it fail at 375px. One copy had two open items of one group in the HTML. The other copy opened both items from a script after load. Chrome closed the other item each time, and both 60 s runs exited with code 0. The property checks the browser, not Alloy, so U5 dropped it. The accordion test in `test/e2e/disclosure.spec.mjs` checks the same behaviour in the three engines.

The first runs on the real page and on each broken copy failed `noHorizontalOverflow` at load, with an overflow of 66px. The fixture loads no icon font, so the header button showed its icon name, "notifications_none", as text. The fixture now uses the shorter icon name "add".

Then each width ran for 60 s on the real page:

| Width | Actions | Violations |
| --- | --- | --- |
| 375px | 2409 | 0 |
| 1280px | 2417 | 0 |

At 375px, the actions were 1221 Tab presses, 1068 clicks, 84 back navigations, 28 reloads and 8 waits. At 1280px, they were 1248 Tab presses, 1046 clicks, 69 back navigations, 35 reloads and 19 waits. Bombadil typed nothing and did not scroll. `npm run test:explore` exited with code 0.

## Limits

- Bombadil drives the Google Chrome that is installed on the machine, not the pinned Playwright Chromium. The pilot used Chrome 158. A different machine can have a different version.
- Bombadil covers only Chrome. The Playwright specs remain the evidence for Firefox and WebKit.
- Exploration is random. A run that finds no violation is not a proof.
- The pilot did not measure a page with JavaScript off.
- The fixture pages load no icon font. Each icon shows its name as text, and a long name can overflow a 375px header.
