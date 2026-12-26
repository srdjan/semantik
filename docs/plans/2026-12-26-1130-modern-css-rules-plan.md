# Modern CSS rules plan

This plan applies the rules of [moderncss.ai](https://moderncss.ai/) to the Sass source.
The rules are the `modern-css` skill and the `stylelint-config-modern` package, read on
2026-12-26. Status: complete. The owner closed D1, D2 and D3 with no change. The work
record at the end gives the result of each unit.

## Goal and limits

The source follows each rule that the browser floor permits, and a linter keeps it there.
The floor is Chrome and Edge 123, Firefox 125 and Safari 17.5 ([README](../../README.md#browsers)).
Page authors see the same classes, attributes, tokens and theme files. The rendered result
stays equal to the 1.x baselines, except for line breaks (U4). Do not regenerate a 1.x fixture.

## Rules and decisions

`stylelint-config-modern` 2.0.1 reported 255 findings before the work. The browser versions
come from the MDN compatibility data.

| Rule | State before | Decision |
|---|---|---|
| Put each rule in `@layer` | Done | No change. |
| Motion inside `prefers-reduced-motion: no-preference` | 7 components turn motion off with `reduce` | U1 |
| Flow-relative properties, units and keywords | 83 findings | U2, with the two exceptions below |
| Two-value `display` | 39 findings | U2 |
| Range queries, `inline-size` in container queries | Ranges done, `width` in container queries | U2 |
| `oklch()` for each colour | 133 findings | U3 |
| `text-wrap` | None | U4 |
| Nested rules | Mostly flat | U5 |
| Stylelint | None | U6 |
| `field-sizing: content` on a textarea | Done | No change. |
| `@scope` for each component | None | Not applied. It needs Firefox 146 and Safari 26.4. The rule itself depends on the browser floor. |
| Relative colour syntax | None | Not applied. It needs Firefox 128 and Safari 18. The rule itself depends on the browser floor. |
| Fluid type and fluid spacing | Fixed px scales | Not applied: D1 |
| `light-dark()` | Two theme files | Not applied: D2 |
| `color-mix()` in `oklab` | `in srgb` | U3 for a mix with `transparent`. Not applied to the dark tints: D3 |

Two physical forms stay. `overflow-inline` and `overflow-block` need Chrome 135 and Safari 26,
so `overflow-x` and `overflow-y` stay. The tooltip centres with `left: 50%` and
`translate: -50%`. A translate has no logical form, so `left` stays with it.

## Closed decisions

The owner accepted "no change" for the three decisions on 2026-12-26.

**D1. Fluid type and spacing.** The rule replaces fixed sizes with `clamp()` and container units.
The kit documents fixed px scales, and the parity and geometry specs compare them with 1.x at
375, 768 and 1280px. The change breaks that contract on purpose. Decision: do not apply it.

**D2. `light-dark()`.** The rule puts the light and the dark value in one token. The kit ships two
dark themes as optional files, and a page can link one without a condition. One token cannot
hold three values. Decision: keep the theme files.

**D3. Dark tints in `oklab`.** The dark themes mix 108 of 115 tint and ink tokens to a different
colour in `oklab`. The largest change is 21 of 255 in one channel. The tone text keeps 5.4:1 or
more. The 1.x token census then needs new expected values. Decision: keep `srgb`.

## Units

Each unit is one commit with its `dist` output. The turn budgets are not measured.

| Unit | Owner | Files | Acceptance |
|---|---|---|---|
| U1. Motion is opt-in | Main session | `_check`, `_dialog`, `_drawer`, `_float-label`, `_popover`, `_skeleton`, `_toast` | The motion cases in `controls`, `data`, `disclosure` and `overlays` pass unchanged. No `prefers-reduced-motion: reduce` stays in `scss/`. |
| U2. Flow-relative layout | Main session | Sass files with findings | Parity, geometry and the right-to-left cases pass unchanged. |
| U3. Colours in `oklch()` | Main session | `_variable`, `_tokens`, colour literals, `test/support/contrast.mjs`, colour assertions, public guides | Each token renders the same 8-bit colour as in 1.x. The contrast ratios keep their recorded values. |
| U4. Text wrapping | Main session | `_base`, `_field`, foundations spec | Headings balance, prose is pretty, a textarea keeps normal wrapping. Geometry passes. |
| U5. Nested source | `sonnet-implementer` | `scss/components`, `scss/layers` | The minified output is byte-identical before and after. |
| U6. Lint gate | Main session | `package.json`, `stylelint.config.mjs`, [DESIGN](../../DESIGN.md) | `npm test` fails on a physical property or a hex colour in the Sass source. |

A colour assertion in U3 compares the rendered 8-bit colour, not the text of the computed value.
The browser reports an `oklch()` colour as `oklch()`, and the 1.x baselines hold `rgb()`.

## Verification

Run `npm test` before each commit. Run `npx playwright test` in all six projects after each
unit that changes `dist/`. Compare the result with the run on the unchanged code.

## Work record

The baseline on the unchanged code (`50f5fee`) was 161 Node tests and 3,324 browser tests.
The browser run covers Chromium, Firefox and WebKit, each with and without JavaScript.

| Unit | Commit | Full browser run |
|---|---|---|
| U1. Motion is opt-in | `587d6cf` | 3,324 passed |
| U2. Flow-relative layout | `11eaf97` | 3,324 passed |
| U3. Colours in `oklch()` | `edf30b8` | 3,324 passed |
| U4. Text wrapping | `ceab4ae` | 3,330 passed. The heading test adds 6 cases. |
| U5. Nested source | `9cbcb31` | 3,330 passed |
| U6. Lint gate | `7758fed` | Not run. The unit changes no `dist` file. |

**U1.** The kit no longer cancels a page's own animations inside a busy skeleton region.
A page guards its own motion.

**U2.** `--drawer-inset` is gone. It was not a documented token.

**U3.** Three 1.x colours have a channel on a half step (25.5). WebKit rounds it to 25, and
Chromium and Firefox round it to 26. `halfSteps` in `test/e2e/foundations.spec.mjs` names them:
`--color-green-dark-2`, `--color-red-dark-2` and `--color-violet-dark-3`. A script that reads a
colour token now gets `oklch()` text.

**U4.** `text-wrap: pretty` made the relayout of a 1,000-row table in WebKit take 55 ms, against
31 ms without it. Tables keep normal wrapping, and the time is 32 ms again. In
WebKit at 375px the closing link of `example.html` starts one line lower. Locator entry `a`
already skipped `x`, `width` and `height`. It now skips `y` too, so its geometry test compares
nothing.

**U5.** The three minified files are byte-identical before and after. In `dist/alloy.css`, only
blank lines and the line breaks of four selector lists change.

**U6.** `npm test` runs Stylelint. It failed as intended on `margin-top`, `#ff0000` and
`display: flex`. The GitHub workflow is commented out, so no remote check runs this gate.

The minified light sheet grew from 69,884 to 71,306 bytes (gzip: 11,131 to 11,760).
