# Theme parts, brand and tone plan

This plan builds F4, F2 and F3 of the [feature proposal](2026-12-27-1900-modern-css-feature-proposal.md).
The owner selected them on 2026-12-27. Status: in progress. The work record at the end gives each result.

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

Acceptance: for a grid of brands in 3 themes and 3 engines, each text pair of the kit has 4.5:1, and each ring and
control fill has 3:1 on its surface. Without `--brand`, no computed colour changes.

## U3 (F3): a tone from any colour

`--tone` on a badge, a callout, an avatar or an element with `data-tone` gives the tint, the text and the border.
The property is registered as not inherited, so a tone does not reach the elements inside.

Acceptance: for a grid of colours in 3 themes and 3 engines, the text has 4.5:1 on the tint and on the page
surfaces. A badge with a named tone in a callout with `--tone` keeps its own tone.

## Work record
