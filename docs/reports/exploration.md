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

## Limits

- Bombadil drives the Google Chrome that is installed on the machine, not the pinned Playwright Chromium. The pilot used Chrome 158. A different machine can have a different version.
- Bombadil covers only Chrome. The Playwright specs remain the evidence for Firefox and WebKit.
- Exploration is random. A run that finds no violation is not a proof.
- The pilot did not measure a page with JavaScript off.
