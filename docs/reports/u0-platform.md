# U0 report: import, baseline and prototypes

Date: 2026-11-30. Unit U0 of `docs/plan.md`, section 12.

## Import

The user chose D2 option B. The repository holds a snapshot of the tracked files of upstream commit `58eb5c16c478c5dad3c4c4773823e13a158cb2f9`, made with `git archive`. The snapshot has no upstream history.

`node build.mjs` writes `dist/` byte for byte equal to the upstream `dist/`. `git diff --quiet -- dist example.html` returns 0 after the build.

## Engines

| Engine | Playwright build | Version |
| --- | --- | --- |
| Chromium | 1255 | 159.0.8154.6 |
| Firefox | 1572 | 159.0 |
| WebKit | 2388 | 27.2 |

Playwright is 1.65.1. The installed desktop browsers are Chrome 158, Firefox 161 and Safari 27.2.

## Floor limits

This machine cannot drive Chrome 123, Firefox 125 or Safari 17.5. Playwright 1.65.1 installs only its own engine builds, and the desktop browsers are newer than the floor. Support at the floor therefore rests on `@mdn/browser-compat-data` 8.1.11, not on test runs. Playwright WebKit is not Safari. VoiceOver on iOS is not available.

`test/e2e/platform.spec.mjs` probes each bundled engine and writes `test/fixtures/platform/<engine>.json`. Two runs gave identical files. `node test/support/bcd-floor.mjs` prints the compatibility table below. Each version is the first full support without a prefix or a flag.

## Section 5.6 rows

| Feature | Chrome | Edge | Firefox | Safari | Bundled engines |
| --- | --- | --- | --- | --- | --- |
| `anchor-name` | 125 | 125 | 147 | 26 | supported in all three |
| `position-area` | 129 | 129 | 147 | 26 | supported in all three |
| `position-area: block-end` | 144 | 144 | 148 | 26 | `@supports` passes in all three |
| `position-try-fallbacks` | 128 | 128 | 147 | 26 | supported in all three |
| `content` alt text | 77 | 79 | 128 | 17.4 | `content: "" / ""` and `content: attr(data-tooltip) / ""` pass in all three |
| `@layer` | 99 | 99 | 97 | 15.4 | `CSSLayerBlockRule` present; an unlayered rule beats a layered rule in all three |
| `:has()` | 105 | 105 | 121 | 15.4 | `selector(:has(a))` passes in all three |
| `<search>` | 118 | 118 | 118 | 17 | `HTMLElement`, `display: block`, role `search` in all three |
| `::-webkit-meter-bar`, `::-webkit-meter-optimum-value` | 12 | 79 | no | 5.1 | see the meter prototype |
| `::-moz-meter-bar` | no | no | 16 | no | see the meter prototype |

Two corrections to the plan follow from this table. First, the plan said that anchor positioning needs Chrome 157 and Safari 27 and that Firefox lacks it. The compatibility data gives the versions above, so plan D12 and section 5.6 now cite them. Second, the astra claim of Firefox 128 for the alt-text form is now confirmed by the compatibility data. At the floor, Firefox 125 to 127 run the `@supports not (content: "" / "")` branch. No bundled engine runs it.

## Meter prototype

The prototype styles a `<meter>` with the 1.x tokens: `--color-bg-sunken` for the track and `--color-primary-1` for the fill. The meter has `value="50"` of 100 and takes its name from `aria-labelledby`. The probe reads one pixel at 25% and one at 75% of the meter width.

| Engine | `appearance: auto` | `appearance: none` | Named meter |
| --- | --- | --- | --- |
| Chromium | fill and track match the tokens | fill and track match the tokens | 1 |
| Firefox | fill and track match the tokens | fill and track match the tokens | 1 |
| WebKit | fill and track match the tokens | fill and track match the tokens | 1 |

Result: the prototype passes in the bundled engines. 2.0 uses `meter`, and the `share` fallback is not used. The plan said that Chrome drops the bar under `appearance: none`. Chromium 159 does not. The floor versions were not tested.

## Section 9, change 1: menu without anchor positioning

All three bundled engines support anchor positioning. A run of Chromium with `--disable-blink-features=CSSAnchorPositioning` still reported support, so that switch cannot remove the feature. The probe therefore simulates a browser without support: it adds `.menu[popover] { position-area: none !important; }` to the 1.x CSS. A browser without support drops `position-area` at parse time, which gives the same value.

| Engine | Button at | Open menu, bundled | Open menu, simulated |
| --- | --- | --- | --- |
| Chromium | (500, 300) | (500, 334) | (0, 4) |
| Firefox | (500, 300) | (500, 334) | (0, 4) |
| WebKit | (500, 300) | (500, 333) | (0, 4) |

Result: confirmed by simulation. Without `position-area`, the 1.x menu opens at the top-left corner of the viewport, offset only by its 4px top margin. Per the compatibility data, `position-area` is missing in Chrome 123 to 128, Firefox 125 to 146 and Safari 17.5 to 25. A run in one of these versions would observe the defect directly.

## Section 9, change 2: reveal on parent hover

The probe emulates a touch screen at 375px: `hasTouch` in all three engines, and `isMobile` in Chromium and WebKit. Firefox does not support `isMobile`. The page holds a link and a `.show-on-parent-hover` part.

| Engine | `(hover: none)` | Part before a tap | Part after a tap | `location.hash` after the tap |
| --- | --- | --- | --- | --- |
| Chromium | true | `display: none` | `display: block` | `#products` |
| Firefox | true | `display: none` | `display: block` | `#products` |
| WebKit | true | `display: none` | `display: block` | `#products` |

Result: confirmed. On a touch screen, the part stays hidden until a tap. The tap that shows it also follows the link, so a link to another page leaves the page before the user can use the part.

## Baseline

`test/e2e/baseline.spec.mjs` loads `test/fixtures/1x/example.html` and `test/fixtures/1x/components.html` with the 1.x CSS copies in `test/fixtures/1x/`. It records 29 computed properties for each entry of `test/fixtures/locators.json`, at 375, 768 and 1280 pixels, in the light, dark and midnight themes. It writes `test/fixtures/baseline/<engine>.json`. Three runs gave byte-identical files in each engine.

`test/fixtures/1x/example.html` differs from the root `example.html` only in its two kit stylesheet links, which point to the local copies. `components.html` holds the five components that the example does not contain, plus base text and control variants.

The locator map has 131 entries: 91 on the example page and 40 on the component page. By owner unit: U1 16, U3 13, U4 34, U5 26, U6 12, U7 30.

Evidence limits of the baseline:

1. Remote requests are blocked, so the Material Icons ligatures render as text in a fallback font. The `height` of an element with an icon depends on this.
2. The script reads closed overlays and hidden elements without opening them. Their colours, borders, padding and fonts are real values, but `height` reads `auto` or `fit-content`.
3. A role locator finds only an element that is visible at 1280px. The other entries use CSS locators.
4. The script injects `transition: none` and `animation: none`, so that a theme change cannot leave a value in the middle of a transition.
