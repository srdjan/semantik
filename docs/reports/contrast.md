# Contrast census

The test `test/e2e/contrast.spec.mjs` measures these ratios in Chromium, Firefox and WebKit. It resolves each token to a computed colour through a probe element. It uses the WCAG 2 formula on 8-bit computed colours. The ratios below come from Chromium. The test passes in all six projects.

A text pair must reach 4.5:1. A non-text boundary must reach 3:1. The table lists a ratio with the threshold "none" when the 1.x source only records it. U4 added the focus ring and the checked state (section "Focus ring and checked state").

Per decision D14 in `docs/plan.md`, U1 changes no token to pass a check. A pair below its threshold is a known 1.x issue.

## Light theme

| Pair | Ratio | Threshold | Result |
| --- | --- | --- | --- |
| `text-primary` on `bg-base` | 9.23 | 4.5 | pass |
| `text-primary` on `bg-surface` | 9.65 | 4.5 | pass |
| `text-primary` on `bg-raised` | 10.10 | 4.5 | pass |
| `text-primary` on `bg-sunken` | 8.82 | 4.5 | pass |
| `text-secondary` on `bg-base` | 6.20 | 4.5 | pass |
| `text-secondary` on `bg-surface` | 6.48 | 4.5 | pass |
| `text-secondary` on `bg-raised` | 6.79 | 4.5 | pass |
| `text-secondary` on `bg-sunken` | 5.92 | 4.5 | pass |
| `text-muted` on `bg-base` | 4.81 | 4.5 | pass |
| `text-muted` on `bg-surface` | 5.03 | 4.5 | pass |
| `text-muted` on `bg-raised` | 5.26 | 4.5 | pass |
| `text-muted` on `bg-sunken` | 4.59 | 4.5 | pass |
| `link` on `bg-base` | 10.22 | 4.5 | pass |
| `link` on `bg-surface` | 10.68 | 4.5 | pass |
| `link` on `bg-raised` | 11.18 | 4.5 | pass |
| `link` on `bg-sunken` | 9.76 | 4.5 | pass |
| `link-hover` on `bg-base` | 12.04 | 4.5 | pass |
| `link-hover` on `bg-surface` | 12.58 | 4.5 | pass |
| `link-hover` on `bg-raised` | 13.17 | 4.5 | pass |
| `link-hover` on `bg-sunken` | 11.49 | 4.5 | pass |
| `text-inverse` on `bg-inverse` | 13.45 | 4.5 | pass |
| `on-primary` on `primary-1` | 5.54 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (accent) | 8.74 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (info) | 11.90 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (success) | 5.43 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (danger) | 9.03 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (neutral) | 5.92 | 4.5 | pass |
| `border-subtle` on `bg-sunken` | 1.13 | 3 (non-text) | known 1.x issue |
| `border-subtle` on `bg-raised` | 1.29 | 3 (non-text) | known 1.x issue |
| `border-strong` on `bg-raised` | 3.55 | 3 (non-text) | pass |
| `border-strong` on `bg-sunken` | 3.10 | 3 (non-text) | pass |
| `bg-raised` on `bg-base` | 1.09 | none | recorded only |

## Dark theme

| Pair | Ratio | Threshold | Result |
| --- | --- | --- | --- |
| `text-primary` on `bg-base` | 14.08 | 4.5 | pass |
| `text-primary` on `bg-surface` | 18.22 | 4.5 | pass |
| `text-primary` on `bg-raised` | 9.38 | 4.5 | pass |
| `text-primary` on `bg-sunken` | 16.13 | 4.5 | pass |
| `text-secondary` on `bg-base` | 9.79 | 4.5 | pass |
| `text-secondary` on `bg-surface` | 12.66 | 4.5 | pass |
| `text-secondary` on `bg-raised` | 6.52 | 4.5 | pass |
| `text-secondary` on `bg-sunken` | 11.21 | 4.5 | pass |
| `text-muted` on `bg-base` | 6.78 | 4.5 | pass |
| `text-muted` on `bg-surface` | 8.77 | 4.5 | pass |
| `text-muted` on `bg-raised` | 4.51 | 4.5 | pass |
| `text-muted` on `bg-sunken` | 7.76 | 4.5 | pass |
| `link` on `bg-base` | 7.84 | 4.5 | pass |
| `link` on `bg-surface` | 10.15 | 4.5 | pass |
| `link` on `bg-raised` | 5.22 | 4.5 | pass |
| `link` on `bg-sunken` | 8.99 | 4.5 | pass |
| `link-hover` on `bg-base` | 9.63 | 4.5 | pass |
| `link-hover` on `bg-surface` | 12.45 | 4.5 | pass |
| `link-hover` on `bg-raised` | 6.41 | 4.5 | pass |
| `link-hover` on `bg-sunken` | 11.03 | 4.5 | pass |
| `text-inverse` on `bg-inverse` | 16.13 | 4.5 | pass |
| `on-primary` on `primary-1` | 6.10 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (accent) | 6.05 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (info) | 5.52 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (success) | 6.32 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (danger) | 5.61 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (neutral) | 11.21 | 4.5 | pass |
| `border-subtle` on `bg-raised` | 1.25 | 3 (non-text) | known 1.x issue |
| `border-strong` on `bg-raised` | 3.00 | 3 (non-text) | pass |

## Midnight theme

| Pair | Ratio | Threshold | Result |
| --- | --- | --- | --- |
| `text-primary` on `bg-base` | 12.85 | 4.5 | pass |
| `text-primary` on `bg-surface` | 11.18 | 4.5 | pass |
| `text-primary` on `bg-raised` | 9.65 | 4.5 | pass |
| `text-primary` on `bg-sunken` | 19.24 | 4.5 | pass |
| `text-secondary` on `bg-base` | 8.72 | 4.5 | pass |
| `text-secondary` on `bg-surface` | 7.59 | 4.5 | pass |
| `text-secondary` on `bg-raised` | 6.55 | 4.5 | pass |
| `text-secondary` on `bg-sunken` | 13.07 | 4.5 | pass |
| `text-muted` on `bg-base` | 6.20 | 4.5 | pass |
| `text-muted` on `bg-surface` | 5.40 | 4.5 | pass |
| `text-muted` on `bg-raised` | 4.66 | 4.5 | pass |
| `text-muted` on `bg-sunken` | 9.29 | 4.5 | pass |
| `link` on `bg-base` | 6.82 | 4.5 | pass |
| `link` on `bg-surface` | 5.93 | 4.5 | pass |
| `link` on `bg-raised` | 5.12 | 4.5 | pass |
| `link` on `bg-sunken` | 10.21 | 4.5 | pass |
| `link-hover` on `bg-base` | 8.36 | 4.5 | pass |
| `link-hover` on `bg-surface` | 7.28 | 4.5 | pass |
| `link-hover` on `bg-raised` | 6.28 | 4.5 | pass |
| `link-hover` on `bg-sunken` | 12.53 | 4.5 | pass |
| `text-inverse` on `bg-inverse` | 12.85 | 4.5 | pass |
| `on-primary` on `primary-1` | 6.10 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (accent) | 5.96 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (info) | 5.39 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (success) | 6.27 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (danger) | 5.58 | 4.5 | pass |
| `--tone-fg` on `--tone-bg` (neutral) | 13.07 | 4.5 | pass |
| `border-subtle` on `bg-raised` | 1.38 | 3 (non-text) | known 1.x issue |
| `border-subtle` on `bg-surface` | 1.60 | 3 (non-text) | known 1.x issue |
| `bg-raised` on `bg-base` | 1.33 | none | recorded only |
| `gray-1` on `bg-raised` | 2.98 | none | recorded only |
| `white` on `primary-1` | 3.24 | none | recorded only |

## Focus ring and checked state

U4 added these non-text pairs. Each must reach 3:1 (WCAG 1.4.11). The test `test/e2e/contrast.spec.mjs` asserts the exact ratios, so a regression fails it. The stroke variant uses the checked fill for its border and its mark, so the row "checked fill on `bg-raised`" covers it.

| Pair | Light | Dark | Midnight | Threshold | Result |
| --- | --- | --- | --- | --- | --- |
| `focus-ring` on `bg-base` | 12.04 | 7.84 | 6.82 | 3 (non-text) | pass |
| `focus-ring` on `bg-surface` | 12.58 | 10.15 | 5.93 | 3 (non-text) | pass |
| `focus-ring` on `bg-raised` | 13.17 | 5.22 | 5.12 | 3 (non-text) | pass |
| checked fill (`primary-1`) on `bg-raised` | 5.54 | 3.18 | 3.12 | 3 (non-text) | pass |
| check mark (`white`) on checked fill (`primary-1`) | 5.54 | 3.24 | 3.24 | 3 (non-text) | pass |

No pair is below 3:1, so U4 adds no known issue. The margins in the Dark and Midnight themes are small: the checked fill on `bg-raised` is 3.18:1 and 3.12:1. The check mark keeps the 1.x white. The token `--color-on-primary` would give 6.10:1 in both dark themes, but it changes the 1.x look and needs the approval of the user.

## Known 1.x issues

No text pair is below 4.5:1 in any theme. The lowest text pair is `text-muted` on `bg-raised` in the Dark theme, at 4.51:1.

Five non-text pairs are below 3:1. All of them are the subtle border on a surface. The 1.x source records four of them. The census asserts these four. The Dark theme value is a measurement only.

1. `border-subtle` on `bg-sunken`, Light theme: 1.13:1.
2. `border-subtle` on `bg-raised`, Light theme: 1.29:1.
3. `border-subtle` on `bg-raised`, Midnight theme: 1.38:1.
4. `border-subtle` on `bg-surface`, Midnight theme: 1.60:1.
5. `border-subtle` on `bg-raised`, Dark theme: 1.25:1.

A field border that uses the subtle token does not meet WCAG 1.4.11. A change to `--color-border-subtle` is a visual change that needs the approval of the user (D14).

## Recorded ratios that the census does not reproduce

The 1.x source comments in `scss/_variable.scss` record five ratios that differ from the measured value. The difference is at most 0.05. The 1.x comments probably come from unrounded colour values, and the census uses the 8-bit computed colours. This cause is not confirmed. The test asserts the measured value, so a regression fails.

| Pair | Theme | Recorded | Measured |
| --- | --- | --- | --- |
| `border-strong` on `bg-raised` | Light | 3.56 | 3.55 |
| `text-secondary` on `bg-sunken` | Light | 5.90 | 5.92 |
| `text-muted` on `bg-sunken` | Light | 4.61 | 4.59 |
| `text-secondary` on `bg-raised` | Midnight | 6.50 | 6.55 |
| `text-muted` on `bg-raised` | Midnight | 4.61 | 4.66 |

The 1.x comments for the Dark theme give one decimal ("6.5:1", "4.5:1"). The census measures 6.52 and 4.51 and does not assert them.
