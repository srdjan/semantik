# Modern CSS feature proposal

**Status:** proposal. Nothing here is implemented in the kit. The owner selects the units to build.

## How the evidence was made

Fifty DeepSeek agents did two deep web searches each, with 3,825 web calls and 1,683 different cited URLs.
Gemini Neon (xhigh) and Gemini Carbon (high) read all of the findings and ranked features independently.
Carbon has no xhigh level. The experiments then tested the strongest ideas in Chromium 159, Firefox 159 and
WebKit 27.2.

The raw data is local, because Git ignores `reports/`. It is in `reports/css-research/`: `out/` has the
findings, `synthesis/` has the two rankings, and `experiments/` has the scripts and the patch.

"Original" means that none of the 100 research files describes the method. It does not prove that nobody
has published it.

## Recommended features

| Rank | Unit | New vocabulary | Measured result | Older browsers |
|---|---|---|---|---|
| 1 | F1: fast `:has()` rules | none | Checkbox click 26.3 to 2.8 ms, row append 28.5 to 4.4 ms, in Chromium with 1,000 rows | same behaviour |
| 2 | F2: a brand from one colour | 1 token | No contrast failure for 4,913 colours, 3 themes, 3 engines. Minimum 4.58:1 | need a fallback |
| 3 | F3: a tone from any colour | 1 token | No failure for 854 colours, light and dark, 3 engines. Minimum 4.58:1 | keep the five tones |
| 4 | F4: theme islands | 1 attribute | Light page identical on 608 elements. Dark page has 21 differences to repair | work at the floor |
| 5 | F5: correct paper output | none | Fault confirmed in 3 engines. Opening closed `details` works in 3 engines | partly |
| 6 | F6: table repairs | none | Stripe fault confirmed in 3 engines. Sort arrows work in 3 engines | work at the floor |
| 7 | F7: cards that line up in a row | 1 value | Footer offset of 168 to 192px becomes 0px, 3 engines | work at the floor |
| 8 | F8: delayed busy state | 1 token | Hidden at 120 ms, visible at 450 ms, 3 engines | work at the floor |
| 9 | F9: typed attributes that a strict CSP permits | 1 attribute | `data-gap` works where the `style` attribute is blocked, 3 engines | use the default gap |
| 10 | F10: chart cells in a table | 2 or 3 attributes | Heat map text is 4.66:1 or more, 3 engines | show a normal table |

### F1: fast `:has()` rules

Two rules in the kit cause most of the style work for a click in Chromium. One hides the page behind the phone search
panel. The other hides the labelled cells of a folded row. Each puts `:has()` on a large element, so a
small change makes the browser examine the whole page again.

The patch puts the same tests on small elements. It passes 753 browser tests (6 of the 16 spec files, with
JavaScript on) and 213 unit tests. WebKit needs about 1.5 ms more for a row append. The time for a tab
switch does not change. The patch does not hide shell parts that stand before the header, so check a docked
drawer with an open search.

### F2 and F3: exact luminance colours

WCAG luminance is a linear function of the linear-light RGB channels. CSS can thus scale a colour, or mix it
with white, to an exact luminance. The result stays inside sRGB, and its contrast with a known surface is a
constant. An author does not have to check it.

```css
:root { --brand: #0d9488; }          /* F2: replaces 9 light, 4 dark, link, ring and ink values */
.badge.beta { --tone: hotpink; }     /* F3: the tint, the text and the border follow */
```

- The brand engine adds 295 bytes with Brotli, and the tone engine adds 105 more. The kit has 9,712.
- A brand fill keeps the exact brand colour. Its text becomes black or white, with 4.58:1 or more.
- The formula first moves the lightness in `oklch()`, which keeps dark-mode links vivid. It then sets the
  luminance. Neon's version has no failure on its grid either, but it changes the brand fill in dark mode.
- The guarantee applies to opaque colours only.
- Relative colours need Chrome 125, Firefox 128 or Safari 18, from the research. Between the floor and those
  versions, the kit must use the present brand tokens or a `color-mix()` ramp. This was not tested.
- A dark brand on a dark card can fall below 3:1 for a checkbox fill. Controls need a separate limit.

### F4: theme islands

One token file holds both themes with `light-dark()`. A subtree changes its theme with `color-scheme`, and a
page can follow the device without a second file. Do not register these tokens with `@property`: a registered
colour keeps the scheme of the root. The 21 differences are in shadows and borders. Shadows and the three
data images of the fields need manual work.

### F5 and F6: faults in the kit today

- A4 paper with 14 mm margins gives 688px of text width. The stacked table applies up to 768px. A printed
  report thus loses its columns with `data-hide="stacked"` and prints as phone cards.
- A closed `details` prints closed. `::details-content` can open it for print.
- Two visible striped rows get the same colour if a hidden row is between them. `:nth-child(odd of ...)`
  repairs this.
- `aria-sort` has no visible arrow.

### F9 and F10: the Sass obstacle

Sass 1.77.6 cannot parse typed `attr()` inside `@supports`. A newer Sass version or an interpolated string
can solve this. Neither was tested.

## Smaller changes with support from both rankings, not prototyped

- Style `progress`, range, file and colour inputs, and buttons in `menu[popover]` (finding 11).
- A focus ring with two colours, for backgrounds that the kit does not know.
- Fixed field size during autofill, because `field-sizing: content` can show the length of private data.
- Draw the arrows and checks without `data:` images, so `img-src 'self'` works (finding 8).
- Checker: report an external `url()` or `image-set()` in a `style` attribute. It accepts both today.
- Checker: print its vocabulary as JSON for tools and agents.

## Rejected

| Idea | Reason |
|---|---|
| Scroll markers and scroll buttons | Chromium only, and Chrome's own guidance says not to use them now |
| Hover cards with `interestfor` | Chromium only |
| `scroll-state()` queries | Chromium only, and the layout can oscillate |
| Customizable select as a default | Not in Firefox 159. Reports of small targets and unsafe option cloning |
| `contrast-color()` as the proof | The standard lets each browser select the algorithm |
| Style queries for variants | Slower than attribute selectors in the published measurements |
| `content-visibility: auto` as a default | Layout and find-in-page faults in Safari |
| View transitions inside the kit | Not in Firefox 159, and no effect on HTMX swaps. Use a page recipe |
| Fluid type from the viewport | Fails the 200% zoom rule in common formulas |

## Limits

- No test ran on the oldest supported browsers: Chrome 123, Firefox 125 and Safari 17.5.
- No test used a screen reader, real Windows high contrast, or paper. Print tests used print emulation.
- The timings come from one machine and a synthetic page. The first Firefox series was unstable and is not used.

## Proposed order

1. F1, then F5 and F6. They repair the present kit and add no vocabulary.
2. F4, then F2 and F3. One token file must exist before the brand engine can serve both themes.
3. F7 and F8.
4. F9 and F10, after a decision about Sass.

Each unit starts with a failing public test, as [DESIGN.md](../../DESIGN.md#changing-a-contract) requires.
