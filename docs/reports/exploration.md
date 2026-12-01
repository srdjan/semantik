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

## U6 overlays page (2026-11-30)

The spec is `test/explore/overlays.mjs`. It adds one property to the layout properties and the defaults:

- `overlayInViewport`: each open popover and each open modal dialog lies inside the viewport, with a tolerance of 1px. The check skips an element with a running animation, and a popover whose invoker is outside the viewport.

`focusClearOfHeader` changed. Run on `overlays.html` at 1280px with the property unchanged, it failed at 00:00.017 after the first Tab (exit code 2). The focused element was in the docked drawer. The property compared only vertical positions, and the drawer column shares the vertical range of the header. `focusUnderHeader` now also requires a horizontal overlap, and it returns false for an element in the top layer (`:modal` or `:popover-open`). The same run with the change ran 60 s and exited with code 0.

A broken copy of `overlays.html` with page CSS `#account { inset: 1500px auto auto 12px; }` made `overlayInViewport` fail at 375px. The first 60 s run on the copy exited with code 0, because Bombadil acts about every 20 ms, a click closes a popover, and the 0.15 s opening animation then skips the element in most states. A second run exited with code 2 after 13.994 s. So a 60 s run can miss a panel outside the viewport. The literal rects in `overlays.spec.mjs` remain the main evidence for the placement.

U6 also tried `focusInModal`: while a modal dialog is open, the focus is on the dialog, inside it, or on `body`. Two broken copies at 375px, 60 s each, both exited with code 0. In the first, a script opened the dialog and focused a button outside it every 50 ms. In the second, a manual popover with a button was shown above the open dialog and its button was focused every 50 ms. The browser makes everything outside a modal dialog inert, so the focus calls do nothing. U6 dropped `focusInModal` (plan 11.8).

Then each width ran for 60 s on the real page. `npm run test:explore` exited with code 0.

| Width | Actions | Violations |
| --- | --- | --- |
| 375px | 2100 | 0 |
| 1280px | 2045 | 0 |

At 375px, the actions were 1074 key presses, 910 clicks, 70 back navigations, 20 reloads, 12 typing actions and 14 waits. At 1280px, they were 1041 key presses, 895 clicks, 79 back navigations, 19 reloads, 3 typing actions and 8 waits.

## U11g: all pages after the U11 fixes (2026-12-01)

U11g ran `npm run test:explore` again after the fixes of U11a to U11f (decision 6A of the U10 message). The specs did not change. Chrome was version 158. The command exited with code 0. Each run stopped at its 60 s limit.

| Page | Width | Actions | Violations |
| --- | --- | --- | --- |
| disclosure | 375px | 2357 | 0 |
| disclosure | 1280px | 2393 | 0 |
| layout | 375px | 2096 | 0 |
| layout | 1280px | 2066 | 0 |
| overlays | 375px | 1968 | 0 |
| overlays | 1280px | 2167 | 0 |

Over the six runs, the actions were 6677 Tab presses, 1 Enter press, 5170 clicks, 628 scrolls, 283 navigations back or forward, 214 reloads, 24 typing actions and 50 waits. Only the layout page scrolled.

## Limits

- Bombadil drives the Google Chrome that is installed on the machine, not the pinned Playwright Chromium. The pilot used Chrome 158. A different machine can have a different version.
- Bombadil covers only Chrome. The Playwright specs remain the evidence for Firefox and WebKit.
- Exploration is random. A run that finds no violation is not a proof.
- The pilot did not measure a page with JavaScript off.
- The fixture pages load no icon font. Each icon shows its name as text, and a long name can overflow a 375px header.
