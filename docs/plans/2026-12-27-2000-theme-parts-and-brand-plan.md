# Theme parts, brand and tone plan

This plan builds F4, F2 and F3 of the [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md).
The owner selected them on 2026-12-27. Status: done. The three units are
committed on `main` and not released. The work record at the end gives each result.

## Rules for each unit

A failing public test comes first. A page that links only `alloy.css` and sets no new name keeps its
computed colours. Each unit is one commit on `main`, after `npm test` and the complete Playwright suite.

## U1 (F4): a part of the page in the other theme

`data-theme="dark"` or `data-theme="light"` on an element shows that part in the other theme. On `html` it
selects the theme of the page. `data-theme="auto"` follows the device.

- **Theme files hold both sets of values.** `dark.css` and `midnight.css` write each colour as
  `light-dark(light, dark)`, and set `color-scheme: dark` on `:root` as today. `color-scheme` on an element then
  selects the values for its subtree. `alloy.css` does not hold the dark values, so a light page does not load them.
- **`alloy.css` paints the part.** A part gets the page background and text colour, because `color` inherits a
  computed value. Without a theme file, the part stays light.
- **A part sets the images again.** `light-dark()` takes only colours, and WebKit does not pass `color-scheme`
  to an SVG image. So each `data-theme` element sets the three field icons and `--color-border-default` for its part.
  A first version used one grey for both themes. The token census rejected it: the dark themes keep each 1.x value.

Changes for page authors: a script that reads a token of a theme file gets `light-dark(...)`, not `oklch(...)`.
A theme of your own that sets one value shows it in light parts too.

Acceptance, in 3 engines with scripts on and off: a dark part has the colours of a dark page. A light part in a
dark page has the colours of a light page. Dark and midnight pages keep their present colours.

## U2 (F2): a brand from one colour

`--brand` on `:root` gives the fill, hover, pressed, tint, dark-step, link, ring and brand text colours, for the light
theme and the dark themes. Each text role has a fixed luminance, so the contrast does not depend on the brand.

- The derived values fill the present `--brand-*` names. Without `--brand` they are invalid, so each token keeps its
  default. An explicit `--brand-*` value of the page wins.
- A browser without relative colours keeps the violet of the kit. It is readable, but it is not the brand.
- Links, brand text and the marks of controls are not the exact brand, because they have a contrast limit on each
  surface. Only the fills of buttons and avatars are exact.

Acceptance: for a grid of brands in 3 themes and 3 engines, each text pair of the kit has 4.5:1, and each ring and
control fill has 3:1 on its surface. Without `--brand`, no computed colour changes.

## U3 (F3): a tone from any colour

`--tone` on a badge, a callout, an avatar or an element with `data-tone` gives the tint, the text and the border.
The property is registered as not inherited, so a tone does not reach the elements inside.

- `[data-tone="warning"] { --tone: … }` makes a new tone, and a name of the kit changes that tone. The checker
  learns a new name from the page CSS that `--css` gives it.
- Neutral is the base of every tone. So a new name is neutral in a browser without relative colours.

Acceptance: for a grid of colours in 3 themes and 3 engines, the text has 4.5:1 on the tint and on the page
surfaces. A badge with a named tone in a callout with `--tone` keeps its own tone.

## Work record

Each unit passed `npm test` (215 tests) and the complete Playwright suite in 6 projects, on the state that was
committed. In 7,880 rows of computed colours for each theme and engine, a page without the new names had no
difference from the state before the unit.

| Unit | Commit | Complete suite | `alloy.min.css`, Brotli | `dark.min.css`, Brotli |
|---|---|---|---|---|
| Before | `4c3b192` | - | 9,825 bytes | 957 bytes |
| F4 | `cb5c8c7` | 4,662 passed | 9,855 bytes | 1,361 bytes |
| F2 | `f1ab502` | 4,680 passed | 10,333 bytes | 1,391 bytes |
| F3 | `fba0c9a` | 4,716 passed | 10,441 bytes | 1,391 bytes |

**F4.** Changed: `scss/themes/`, `_variable.scss`, `_base.scss`. Test: `test/e2e/theme-parts.spec.mjs`.

**F2.** Changed: `scss/layers/_brand.scss` (new), `_variable.scss`, the theme files, and the parts that show a mark:
`_check`, `_choices`, `_meter`, `_steps` and `_tabs`. Test: `test/e2e/brand.spec.mjs`, with 216 brands in 3 themes.
The test failed on accent text in the dark themes, 4.14:1 for a black brand. That text now has its own limit.

**F3.** Changed: `_brand.scss`, `_tokens.scss`, `_avatar.scss`, `_badge.scss` and `_callout.scss`. The same test file
has 216 tones. The light tints of F2 and F3 mix in `srgb` with 5, 12 and 20%. Of three mix spaces, `srgb` and `oklab`
were nearest to the light steps of the kit palette, and the first version in linear light looked grey.

**Timings.** `test/performance.mjs` with 1,000 rows ran twice for each engine, before F4 and after F3. In Chromium a
theme switch goes from 36 to 38 ms to 40 to 41 ms. A checkbox change, a fold that opens and a tab change move by
about 1 ms or less in Chromium and Firefox. In WebKit the two runs of one state differ by up to 2 ms, and one run showed a
difference of 3 ms. A page that sets `--brand` and gives 1,000 badges a `--tone` needs about 6 ms more for a theme switch
in Chromium, and 0 to 2 ms more in the other cases. Each number comes from one machine that other programs also used.

**Oldest browsers.** In Chromium 123 the theme parts work, and all brands and tones pass. WebKit 17.4 has no usable
relative colours, so it keeps the colours of the kit, with no pair below its limit. Firefox 125 does not start on
this macOS version, so it was not tested.

**Remaining limits.**

- A dark brand gives a dark button on a dark card, and the kit does not measure that pair. `light-dark()` in `--brand`
  gives the dark themes a second colour.
- `--brand` and `--tone` must be opaque. An invalid value removes the brand colours.
- A script that reads a token of a theme file gets `light-dark(...)`.
- In WebKit 17.4, a `summary` in a hidden fold cell keeps its old colour after a live theme change, until it shows.
- No test used a screen reader or real Windows high contrast.
