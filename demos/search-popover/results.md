# UX7 prototype: header search as a popover below 769px

Files are in `/Users/srdjans/Code/semantic/demos/search-popover/`. `measure.mjs` takes a variant: `patched` (default), `noautofocus`, `unpatched`. Raw values are in `results-<variant>.json`.

## What I changed

Page markup (copy of `example.html`, stylesheet links point at `../../dist/`):

- Added an opener before the search: `<button type="button" popovertarget="search-pop" aria-label="Search" data-variant="ghost" data-hide="md-up">` with a `search` icon.
- Removed the old header `button[data-show="focus"]` ("Close search").
- `<search>` became `<search id="search-pop" popover tabindex="-1" data-page-search>`.
- Added inside the search a close button: `popovertarget="search-pop" popovertargetaction="hide" data-hide="md-up"`. A full-screen popover has no outside area, so light dismiss cannot be used on a phone.
- Added `autofocus` on the input (variant `noautofocus` removes it).

Page CSS (about 28 lines, in the page `<style>` block): below 769px, size 100% by 100%, no margin or border, page padding, 44px start padding, base background, close button positioned at the top start. At 769px and wider: `display: block; inset: auto; inline-size/block-size: auto; max-inline-size: 480px; padding: 0; overflow: visible; background: none`.

Kit change needed (the prototype uses `alloy.patched.css`, a sed copy of `dist/alloy.css`): the kit styles every `[popover]` as a panel (`scss/components/_popover.scss`, selector `$panel`). It hides a closed panel with `display: none !important` in the last layer, so a page rule cannot restore `display: block` at 769px and wider. The patch adds `search` to the `:not(...)` list of `$panel`. Without it the proposal fails (see `unpatched` below).

## Observations at 375x812 (hasTouch, isMobile; Firefox hasTouch only)

| Measure | Chromium | Firefox | WebKit |
|---|---|---|---|
| Tab (10 presses) opens search | no | no | no (plain Tab skips buttons; Alt+Tab also no) |
| Click opener: open, focus (autofocus) | open, input | open, input | open, input |
| Popover box after open | 0,0 375x812 | 0,0 375x812 | 0,0 375x812 |
| Esc: open, focus | closed, opener button | closed, opener button | closed, body |
| Close button: open, focus | closed, opener button | closed, opener button | closed, body |
| Click in padding area (no outside exists) | stays open, focus on search | same | same |
| Without autofocus: focus after open | opener button | opener button | body |

Tab trail in Chromium and Firefox: link, Menu, Search (opener), Notifications, Account, then page content. The search never opens.

## Observations at 1280x800

| Measure | Chromium | Firefox | WebKit |
|---|---|---|---|
| Search box, prototype (patched) | 284,44 480x40 | same | same |
| Search box, original example.html | 284,44 480x40 | same | same |
| Input box equal to original | yes | yes | yes |
| Opener and close button visible | no | no | no |
| With autofocus: input focused at page load, recents shown at load | yes | yes | yes (page scrolls 32px) |
| With autofocus: Tab reaches input as in original | no (focus already in it) | no | not comparable |
| Without autofocus: Tab into input, recents box | 284,88 480x162, same as original | same | same |
| Without autofocus: input focused at load | no | no | no |

## Observations of the unpatched variant (page CSS only, no kit change)

At 1280 the search is `display: none` in all three engines (kit rule `display: none !important` beats the page rule). At 375 the kit panel styles apply: height 568px (70vh), border and shadow. The close button did not close the popover in the test run.

## Inferences

- The proposal works in all three engines for the mobile defects: Tab no longer opens it, Esc closes it, and the close button closes it. Focus returns to the opener in Chromium and Firefox. In WebKit focus goes to body after close. Probable cause: Safari does not focus a button on click, so no element holds focus to restore. This needs a check on real Safari.
- `autofocus` on the input causes a regression at 769px and wider, because the page loads with the input focused and the recents panel open. No CSS-only fix was found. I did not test `autofocus` on another element. The mobile flow without autofocus needs a second tap on the input.
- The kit needs a change: exclude `search` from the `$panel` selector (or give `search[popover]` its own rule). Page CSS alone cannot work.

## Not measured

Light dismiss by a click outside (no outside area exists at full screen). Real iOS Safari behavior. Dark theme. Screen reader output.

## Screenshots

- `patched-shot-375-chromium.png`: popover open at 375 (autofocus variant), also per engine `patched-shot-375-firefox.png`, `patched-shot-375-webkit.png`.
- `patched-shot-1280-chromium.png`: 1280 with autofocus (recents open at load).
- `noautofocus-shot-1280-chromium.png`: 1280 after Tab into the input, same as today.
