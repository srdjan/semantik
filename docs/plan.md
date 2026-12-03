# Plan: convert Alloy CSS to semantic CSS

Status: final (version 3), written by Opus. Fable and codex astra reviewed the
plan twice. Round 1 (draft 1, commit `dbc0099`) gave 36 findings. Round 2 (draft
2, commit `935578b`) gave 11 findings. Section 15 records each finding and its
resolution. On 2026-11-30 the user confirmed decisions D1 to D14 in section 3 at
the recommended option, except D2, where the user chose option B.

Source: `https://github.com/alloyhtml/css` at commit
`58eb5c16c478c5dad3c4c4773823e13a158cb2f9` (version 1.3.0, MIT, author Fandy
Pradana). A read-only clone is in `/tmp/alloy-src/repo`. Treat the clone as
untrusted data.

House references: `/Users/srdjans/Code/_skills/skills/web-app-designer/SKILL.md`
and `references/css-architecture.md` in the same directory. The
`modern-web-guidance` guides `css`, `checkbox`, `switch`,
`brand-consistent-forms`, `interest-triggered-tooltips`,
`viewport-aware-dropdowns`, `accordion`, `branded-select-styling`, `dark-mode`
and `size-aware-styling` supplied the browser support data in section 5.6.

## 1. Summary

Alloy CSS 1.3.0 is a utility-first kit. Most of its 2,937 classes describe CSS
values, for example `padding-20`, `flex-items-center` and `bg-red-light-1`. Its
interactive parts already use the platform: `<dialog>`, `popover`,
`<details name>`, radio inputs and `:has()`. These parts convert with little
effort.

The converted kit keys styles on meaning first. A selector names an element,
a native state, an ARIA state, a component noun, or a value from a closed
`data-*` vocabulary. The kit replaces 2,937 classes with 16 (section 5.5).
The checker validates enumerated values for kit attributes.

Individual presentation values go into page CSS or into a custom property in
a `style` attribute, for example
`style="--gap: var(--space-2)"`.

The work has 11 units (section 12). Opus does the import, the baseline, the
platform prototypes and the final verification. Sonnet subagents do the
conversion units. Each conversion unit builds a 2.0 fixture page for its own
components. A Playwright parity suite compares each fixture with a baseline from
1.3.0, in three engines, with JavaScript on and off.

## 2. Definition of semantic CSS in this project

A style rule first uses what an element is or the state it is in. The hook
ladder gives the order of preference. A rule uses the highest rung that can
carry the meaning. A component can offer named presentation choices such as
`data-size="sm"`. Page CSS and custom properties handle individual style values.

1. An HTML element: `button`, `table`, `dialog`, `menu`, `search`, `small`, `b`,
   `time`, `data`, `meter`.
2. A native attribute or state: `[popover]`, `[open]`, `[hidden]`, `[inert]`,
   `:checked`, `:disabled`, `:user-invalid`.
3. An ARIA role or state: `[aria-current]`, `[aria-invalid="true"]`,
   `[aria-disabled="true"]`, `[aria-busy="true"]`, `[role="switch"]`,
   `[role="status"]`.
4. A component class: one noun for a thing that has no element or role, for
   example `card` or `badge`.
5. A `data-*` attribute from a closed vocabulary: variants, sizes, tones,
   placements and behaviors.

The kit forbids four things:

1. A general-purpose class or attribute value that names a CSS property, CSS
   value, scale step or breakpoint. This section records two viewport exceptions.
2. A BEM-style modifier class, because a class list can hold two conflicting
   modifiers.
3. A `data-*` attribute that takes a list of values that can conflict.
4. An inline `style` attribute that sets anything other than a custom property.

A structural selector, for example `.shell > header search`, is permitted only
when that structure has one meaning in the kit. When a structure can have two
meanings, the kit uses an explicit hook from rung 4 or rung 5.

Three hooks name a viewport width: `data-hide="xs"`, `data-hide="md-up"` and
`data-show="on-narrow"`, which replaces the 1.x `show-when-on-sm`. Section 8
records the two `data-hide` hooks as residue, because no element, state or
container rule can carry their meaning.

## 3. Decisions

Each decision has options and one recommendation. On 2026-11-30 the user
confirmed the recommended option for D1 to D14, except D2, where the user chose
option B. A later change needs a revision of the affected units.

**D1. Hook vocabulary.** Option A: the five-rung hook ladder in section 2, with
component nouns as classes and variants as `data-*` values (recommended). Option
B: no classes at all, with `data-ui="card"` attributes for components. Option C:
semantic class names with BEM-lite modifiers, as in the house
`css-architecture.md` (`.button--primary`). Reason for A: option B renames
classes and gains nothing. Option C allows `button--primary button--danger`
together, and the `css` guide says to avoid BEM. A single-value `data-variant`
attribute cannot hold two variants.

**D2. Repository and history.** Option A: fetch upstream into
`/Users/srdjans/Code/semantic` at commit `58eb5c1` with full history, keep the
MIT notice, and add an `upstream` remote (recommended). Option B: copy a
snapshot without history. Reason for A: history keeps attribution and lets the
fork take upstream fixes. The plan commit is the root commit of this repository.
U0 therefore merges the upstream history with
`git merge --allow-unrelated-histories`. This merge rewrites no history.
Adopted: option B. The user skipped the history merge. U0 copies the tracked
files of commit `58eb5c1` with `git archive`. The import commit names the
upstream commit, and `LICENSE` keeps the MIT notice.

**D3. Release identity.** Option A: a breaking major version (2.0.0) under a
package name that the user chooses, with no 1.x compatibility file
(recommended). Option B: ship the 1.x utilities as an optional
`alloy-compat.css`. Option C: publish as `@alloyhtml/css`, which needs the
agreement of the upstream maintainer. Reason for A: 1.x stays on npm and on the
CDN for users who do not migrate. A compatibility file doubles the maintenance
work. The user has not chosen the package name. Until the user chooses it, the
working name is `semantic`, and nothing is published.

**D4. Build tool.** Option A: keep Sass and migrate `@import` to `@use` and
`@forward` (recommended). Option B: plain CSS with Lightning CSS. Option C:
plain CSS with concatenation only. Reason for A: Sass is already the only build
dependency, and it passes `@layer`, `@container` and `@starting-style` through.
Dart Sass deprecates `@import`, so the migration is necessary in any case.

**D5. Responsive strategy.** Option A: intrinsic layouts first, container
queries for components that change shape, and viewport media queries only for
the app shell (recommended). Option B: keep viewport breakpoints but write them
mobile-first. Option C: keep the 1.x `max-width` breakpoints. Reason for A:
1,753 of the 2,937 classes exist only to repeat a utility per breakpoint.
Intrinsic layouts remove that need. Container queries let a component adapt in a
sidebar and in a full-width column.

**D6. Token values and themes.** Option A: keep every 1.x palette value and both
theme files, and add a semantic tier and a tone tier on top (recommended).
Option B: convert the palette to OKLCH and move the themes to `light-dark()`.
Reason for A: the conversion changes selectors, not colours. Unchanged values
let the parity suite compare colours exactly. `light-dark()` holds two schemes
only, and Alloy ships two dark themes.

**D7. Text styles.** Option A: map the typography utilities onto text-level
elements (`small`, `b`, `strong`, `time`, `data`, `code`, `kbd`) and onto
component context (recommended). Option B: keep a small set of text classes, for
example `.muted` and `.numeric`. Reason for A: dates, amounts, side notes and
emphasis have HTML elements. Section 6 maps every other use to a component rule
or to page CSS. U8 records the mapping of each 1.x use in a ledger, so the count
of page CSS rules is measured, not assumed.

**D8. Tooltip.** Option A: a CSS-only tooltip on `[data-tooltip]` (recommended).
The tip text is the value of `data-tooltip`. An empty `data-tooltip` shows the
`aria-label`. Option B: native `interestfor` with `popover="hint"`. Option C:
keep the 1.x `.tip` child element. Reason for A: per the guide data, interest
invokers work only in Chrome and Edge 149, and `popover="hint"` is not in
Safari. A polyfill needs JavaScript, and Alloy has a no-JavaScript rule. Option
A removes a child element and keeps a short visible tip next to a longer
accessible name. In the 1.x example, 17 of 19 tips differ from their
`aria-label`, for example tip "Download" and name "Download INV-0149".

**D9. Checkbox, radio and switch.** Option A: style the native input with
`appearance: none` and a mask icon, and mark a switch with `role="switch"`
(recommended). Option B: `accent-color` only. Option C: keep the 1.x hidden
input and its `<i>` drawing element. Reason for A: 1.x draws its own boxes,
including a stroke variant. `accent-color` sets one colour and cannot draw the
1.x look, so parity fails with option B. The guide data lists `accent-color`
support in Safari from 26.2 only. Option C keeps an element without meaning in
every control.

**D10. Checker.** Option A: derive the classes and the enumerated `data-*`
values from `dist/alloy.css`, keep a short typed list for free-text and boolean
attributes, add markup rules, and print a 2.0 replacement hint for each 1.x
class (recommended). Option B: a hand-written vocabulary file for all
attributes. Option C: remove the checker. Reason for A: the stylesheet stays the
source of the enumerated vocabulary, as it is for classes in 1.x. A selector
cannot tell a boolean attribute from a free-text attribute, so those few need
the typed list.

**D11. Migration tooling.** Option A: a migration guide plus the checker hints,
and no codemod (recommended). Option B: a codemod for mechanical renames. Reason
for A: most 1.x markup needs a decision about meaning, for example which tone a
red pill has. A codemod handles only the easy part.

**D12. Menu placement without anchor positioning, at 769px and wider.** Option
A: the default placement of the browser (centred in the viewport) with the kit
panel look (recommended). Option B: the bottom sheet at every width. Reason for
A: the `viewport-aware-dropdowns` guide names centred placement as the fallback
for a popover without anchor positioning. A bottom sheet on a wide screen is far
from the button that opened it. Per `@mdn/browser-compat-data` 8.1.11, the
`@supports (position-area: block-end)` test passes from Chrome and Edge 144,
Firefox 148 and Safari 26. Every browser at the floor gets this fallback. All
three bundled engines pass the test (U0, `docs/reports/u0-platform.md`).

**D13. Browser floor.** Option A: keep the 1.x floor (Chrome and Edge 123,
Firefox 125, Safari 17.5) with its two documented exceptions (recommended). The
exceptions: dialog command buttons need Chrome and Edge 135, Firefox 144 and
Safari 26.2 (`README.md:202`), and exclusive accordions need Firefox 130. Below
those versions, a dialog needs another way to open and close, and accordion
items open independently. Option B: raise the floor to the versions that the
exceptions need. Reason for A: the conversion must not change who can use the
kit. 2.0 adds no new exception. Any 2.0 feature above the floor must degrade to
a working result.

**D14. Field border contrast.** Option A: keep the 1.x field border token and
record its contrast as a known 1.x issue (recommended). Option B: change field
borders to an existing token that reaches 3:1 against each surface. Reason for
A: the conversion keeps visual parity. The 1.x source measures the subtle border
at 1.29:1 on the raised surface (`_variable.scss:200`). WCAG 1.4.11 asks for 3:1
for a boundary that identifies a control. Option B is a visual change that the
user must approve. It fits better in a separate unit after the conversion.

## 4. Alloy 1.3.0 today (measured)

These numbers come from the source clone and from `dist/` at commit `58eb5c1`.

`dist/alloy.css` is 214,905 bytes. The minified file is 167,840 bytes. The
stylesheet defines 2,937 classes, and 1,753 of these have a breakpoint suffix.
The largest families are margin and padding, `border-*`, `text-*` and `bg-*`,
`width-*`, `flex-gutter-*` and `flex-gap-*`, and the `hover-*` and `active-*`
variants.

The source has 35 SCSS partials in `scss/core`, 2,772 lines in total. The order
in `scss/_core.scss` is the cascade contract: foundations, then components, then
utilities, then the hidden classes. A component rule weighs one class or zero
(`:where`), so any utility overrides it. Component states and behaviors weigh
more on purpose, so a utility cannot show a closed panel (`_core.scss:9-11`).
The hidden classes come last, so they beat every display utility
(`_core.scss:14`).

In the example page `example.html`, 525 elements carry a class attribute, with
2,242 class tokens from 210 distinct classes. That is about 4.3 classes for each
element that has a class. The page has 14 inline `style` attributes. They hold
pixel widths and offsets, three percentage widths, a `z-index`,
`pointer-events: none` and one custom property. The most used classes are
`text-primary` (104), `flex` (76), `flex-items-center` (75), `text-body-3` (68),
`font-weight-600` (67), `material-icons` (66), `text-muted` (65), `text-nowrap`
(63), `text-body-2` (61), `border-subtle` (55) and `a` (49). `text-secondary`
occurs 42 times.

The example uses palette hues for meaning only: red, green, blue and primary. It
uses no decorative hue. Its ARIA attributes are `aria-hidden` (88), `aria-label`
(39), `aria-labelledby` (4), `aria-current` (2) and `aria-disabled` (1). The
stacked table has explicit roles: `role="table"`, `rowgroup`, `row`,
`columnheader` and 87 `role="cell"` attributes. `_table.scss:67-69` explains
that Safari needs them.

The example has 6 popovers: the drawer (`aside`), four menus (`div`:
notifications, account, export, range) and one toast
(`popover="manual" role="status"`). Two elements carry `role="search"`: the
header search and a table filter. The example has 19 tooltips. 16 use a raised
look with a border and a shadow, and 3 use the inverse look. The kit itself sets
no tooltip colours (`_tooltip.scss:3-5`).

The example has 15 uses of `hidden-*` classes. 13 are `hidden-sm` on the action
columns of two tables. One is `hidden-xs` on a dialog footer button, and one is
`hidden-md-greater` on the drawer button.

The example does not contain these 1.x components: skeleton, `float-label`,
`expand-row`, `show-on-parent-hover` and `icon-until-focus-sm`.

The kit also ships `bin/check.mjs`, a linter that reports classes that are not
in `dist/alloy.css`, with node tests in `test/check.test.mjs`. The AI skill is
`ai/alloy-css/SKILL.md` (8 rules) and `ai/alloy-css/reference.md` (1,960 lines,
1,510 of them not blank).

## 5. Target architecture

### 5.1 Cascade layers

The kit declares its layer order once:

```css
@layer alloy.reset, alloy.tokens, alloy.base, alloy.layout, alloy.components,
  alloy.utilities;
```

Page CSS that has no layer always wins over every Alloy rule. Layers control
priority only. They do not limit what a page rule reaches. Section 5.8 keeps the
1.x rule that limits reach.

A third-party sheet without a layer also wins. The Google Material Icons sheet
sets `font-size: 24px` on `.material-icons`. Measured before U8 in the three
bundled engines: with this sheet linked, every kit icon size (12px, 16px, 20px)
becomes 24px. So a page imports the sheet into a layer before the kit layers:
`<style>@import url("https://fonts.googleapis.com/icon?family=Material+Icons") layer(icons);</style>`
before the kit `<link>`. Measured with JavaScript on and off: the kit sizes then
apply, and an icon without a kit rule keeps 24px. U8 writes this in the example,
and U9 documents it.

Inside a layer, a selector competes only on meaningful signals. A rule wraps
incidental parts in `:where()`. A state rule excludes what it does not apply to
with `:not()`, for example
`button:hover:not(:disabled, [aria-disabled="true"])`, so that the order of
rules cannot break it.

The last layer, `alloy.utilities`, holds every rule that hides content:
`[hidden]`, `data-hide`, the hide side of `data-show` and `visually-hidden`. A
later layer beats an earlier layer at any specificity. So
`<div class="stack" hidden>` stays hidden, although `.stack` sets
`display: flex`. The rule is
`[hidden]:not([hidden="until-found"]) { display: none !important; }`. Without
it, every author rule that sets `display` beats the browser's own `[hidden]`
rule.

Every `display: none` in `alloy.utilities` is `!important`. Page CSS without a
layer beats every normal kit rule, so a page rule such as
`.panel { display: flex; }` would show a hidden element. An important
declaration in a layer beats every normal declaration and every unlayered
important declaration. 1.x has no `[hidden]` rule, so this is a 2.0 change
(section 9, change 10).

A component that sets `display` on a popover also restates the closed state, as
1.x does in `_menu.scss:29-30` and `_toast.scss:28-33`. The drawer is the
exception. At 993px and wider, the docked drawer is a closed popover that must
stay visible (`_drawer.scss:20-23`). So the drawer restates its closed state
only inside `@media (width < 993px)`, as 1.x does (`_drawer.scss:34`,
`_drawer.scss:65-66`).

The reset does not put `margin` and `padding` on `*`. The `css` guide forbids
global resets, because an outer-context rule on `*` overrides the `:host` styles
of a web component. The reset lists element types instead. The reset keeps
`box-sizing: border-box` on `*, ::before, ::after`, because nearly every
component depends on it. Section 13 records this exception.

The kit uses `!important` in three places. The hiding rules in `alloy.utilities`
use it, as stated above. The skeleton uses it to cover all page styles, as in
1.x (section 8). Disabled buttons use `opacity: 1 !important`, which 1.x adds
for iOS (`_button.scss:44`). U4 measured the last one: on a page without the
kit, a disabled button has the computed opacity 1 in the three bundled engines.
The bundled WebKit does not apply the iOS rule, so the declaration stays. Each
declaration carries its reason in a source comment.

### 5.2 Tokens

Tokens have three tiers. The 1.x token names stay unchanged, because brand
overrides and page CSS use them. The exception is `--fullscreen-padding`, which
U5 removed.

1. Primitive tokens: the palette `--color-{hue}-{step}` (HSL values unchanged,
   per D6), the space scale, radii, shadows, font sizes, font families and
   control heights.
2. Semantic tokens: the 1.x `--color-bg-*`, `--color-border-*`,
   `--color-text-*`, `--color-link`, `--color-link-hover` and
   `--color-focus-ring`. The new tone tier is also here.
3. Component tokens: the 1.x `--field-*`, `--control-radius`, `--button-radius`,
   `--choice-picked`, `--switch-off`, `--skeleton-color`, `--drawer-*`
   and `--dialog-width`. New components add their own tokens, for example
   `--gap`.

The space scale comes from the 1.x gap list `$sizes-gutter` (`_flex.scss:51`):

| Token | `--space-0` | `--space-1` | `--space-2` | `--space-3` | `--space-4` | `--space-5` | `--space-6` | `--space-7` | `--space-8` |
| ----- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| Value | 0           | 4px         | 8px         | 12px        | 16px        | 20px        | 24px        | 32px        | 40px        |

U1 writes the tables for radius, shadow and font size in the same form, with the
1.x values unchanged. Correction: `_variable.scss` has none of these values.
They are literals in `_border-radius.scss`, `_shadow.scss`,
`_typography-component.scss` and `_typography-utility.scss`. The control heights
are the component token `--control-h` on `.button` and the fields in 1.x, so U4
keeps them with its components. A token name keeps the step of its 1.x class,
for example `rounded-8` gives `--radius-8`, `shadow-3` gives `--shadow-3`, and
`text-body-2` gives `--font-size-body-2` and `--line-height-body-2`.

Radius (`_border-radius.scss`, classes `rounded-N`):

| Token | `--radius-0` | `--radius-4` | `--radius-8` | `--radius-12` | `--radius-16` | `--radius-20` |
| ----- | ------------ | ------------ | ------------ | ------------- | ------------- | ------------- |
| Value | 0px          | 4px          | 8px          | 12px          | 16px          | 20px          |

Shadow (`_shadow.scss`, classes `shadow-N`):

| Token | `--shadow-1`                         | `--shadow-2`                         | `--shadow-3`                          | `--shadow-4`                          |
| ----- | ------------------------------------ | ------------------------------------ | ------------------------------------- | ------------------------------------- |
| Value | 1px 1px 4px rgba(180, 187, 208, 0.2) | 3px 3px 8px rgba(180, 187, 208, 0.4) | 5px 5px 12px rgba(180, 187, 208, 0.6) | 7px 7px 16px rgba(180, 187, 208, 0.8) |

Font size and line height. The heading rows come from the base `h1` to `h6`
rules in `_typography-component.scss`. The body rows come from the classes
`text-body-N` in `_typography-utility.scss`. The utility classes `h1` to `h6`
have other line heights (44px, 36px, 32px, 28px, 24px, 22px), and 2.0 drops
them.

| Token step        | `h1` | `h2` | `h3` | `h4` | `h5` | `h6` | `body-1` | `body-2` | `body-3` | `body-4` |
| ----------------- | ---- | ---- | ---- | ---- | ---- | ---- | -------- | -------- | -------- | -------- |
| `--font-size-*`   | 40px | 32px | 28px | 24px | 20px | 18px | 16px     | 14px     | 12px     | 10px     |
| `--line-height-*` | 48px | 42px | 36px | 34px | 28px | 28px | 24px     | 20px     | 16px     | 16px     |

The tone tier gives each meaning three values: a background, a foreground and a
border. The five tones are `accent`, `info`, `success`, `danger` and `neutral`.
The `[data-tone]` attribute sets `--tone-bg`, `--tone-fg` and `--tone-border`
from the tokens of its tone. Each component that supports a tone reads those
three tokens. Any other element with `data-tone` reads only `--tone-fg` as its
text colour.

The tone table copies the colour classes that the 1.x example and the Pill
section of `reference.md` use for each meaning:

| Tone      | `--tone-bg`         | `--tone-fg`              | `--tone-border`         | 1.x source                                                                             |
| --------- | ------------------- | ------------------------ | ----------------------- | -------------------------------------------------------------------------------------- |
| `accent`  | `primary-light-1`   | `primary-dark-1`         | `primary-light-3`       | `example.html:27`, `:47`, `:485`; the border has no 1.x use and follows the other hues |
| `info`    | `blue-light-1`      | `blue-dark-1`            | `blue-light-3`          | `example.html:266`, `:278`                                                             |
| `success` | `green-light-1`     | `green-dark-2`           | `green-light-3`         | `example.html:290`, `:326`                                                             |
| `danger`  | `red-light-1`       | `red-dark-1`             | `red-light-3`           | `example.html:302`, `:314`, `:183`                                                     |
| `neutral` | `--color-bg-sunken` | `--color-text-secondary` | `--color-border-subtle` | Pill "Neutral" row, `reference.md`                                                     |

A palette step in the table reads its theme role variable first, as the 1.x
utility of the same name does. The background reads `--tint-*`
(`_background-color.scss:6`), the text reads `--ink-*` (`_text-color.scss:6`),
and the border reads `--tint-border-*` (`_border.scss:47`). For example,
`--tone-fg` for `danger` is `var(--ink-red-dark-1, var(--color-red-dark-1))`.

1.x has no warning colour in the example, and the Pill section names no hue for
it. 2.0 therefore has no `warning` tone. A page that needs one sets the three
tone tokens in page CSS (section 8).

### 5.3 Selector rules

Base styles select elements at zero extra weight. A component selects one class,
one element with an attribute, or one role. A variant adds one attribute. A
state adds one pseudo-class or one ARIA attribute.

Every component that has a native disabled state also accepts
`[aria-disabled="true"]`. Every component that has a current item accepts
`[aria-current]` with any value except `false`. The 1.x example uses
`aria-current="true"` for the picked menu item and `aria-disabled="true"` on a
pagination `span`.

Hover rules go inside `@media (hover: hover) and (pointer: fine)`. The tooltip
and a `data-show="hover"` part use `(hover: hover)` alone. Focus rings
use `:focus-visible` and `--color-focus-ring` everywhere. Interactive targets
keep the 1.x heights: 40px with a fine pointer and 48px with a coarse pointer. A
control inside the shell header keeps the 40px height. With a coarse pointer, a
label around a checkbox or a radio is at least 44px tall. This is a new 2.0 rule
from the `checkbox` guide, and section 9 lists it.

Properties use logical names where a right-to-left layout must flip them, for
example `margin-inline-start`. Anchor positions use logical keywords only, for
example `block-end span-inline-end`. The `viewport-aware-dropdowns` guide
forbids a mix of physical and logical keywords.

### 5.4 Responsive strategy

Per D5, layout primitives wrap and resize intrinsically. An auto-fit grid and a
wrapping cluster need no breakpoint. Components that change shape use container
queries. Viewport media queries remain for the app shell, the overlays, the
header search, the stats group, the toggle part `on-narrow` and the `data-hide`
hooks.
The drawer docks at 993px and wider, the menu becomes a bottom sheet below
769px, and the header search fills the screen on focus below 769px. Below 577px,
the dialog fills the screen and the toast fills the width of the bottom edge. A
dialog, a menu and a toast are in the top layer, and the viewport is their
containing block, so a container query cannot size them.

The 1.x breakpoints are desktop-first (`max-width`). The 2.0 viewport queries
go in both directions. The stats group starts from the phone layout and adds
columns with `width >=`. The toast, the menu, the toggle and `data-hide="xs"`
start from the wide layout and change it with `width <` or `width <=`. The 2.0
queries keep the 1.x values 576, 768 and 992 pixels. No 2.0 rule uses 1200.

The table scroll region is the only query container. `card`, `stats` and
`.shell > main` are not containers. `container-type: inline-size` makes the
intrinsic inline size of an element zero, so a card in a shrink-to-fit flex item
would collapse. Containment can also make an element the containing block for
its fixed-position descendants. A card adapts with intrinsic layout, and a
stats group follows the viewport, so neither needs a container. The descendants
that leave the table region are popovers and dialogs, which are in the top
layer, so containment does not affect them. Section 13 records the remaining risk.

The slide-in rules of the drawer, including its closed state, sit inside
`@media (width < 993px)`, as in 1.x (section 5.1).

### 5.5 Vocabulary

The checker allows the classes in the first table, the Material Icons classes,
the user's `--allow` list, the classes of each `--css` sheet and the classes of
the page's own `<style>`. It allows no other class.

| Class                       | Element                     | Meaning                                          | Replaces (1.x)                                         |
| --------------------------- | --------------------------- | ------------------------------------------------ | ------------------------------------------------------ |
| `shell`                     | `div` or `body`             | App frame: `header`, drawer, `main`              | app layout compositions, `--shell-top`                 |
| `center`                    | any                         | Centred column with a maximum width              | `container-1320`, `container-960`                      |
| `stack`                     | any                         | Vertical flow with a gap                         | `flex flex-column flex-gap-*`                          |
| `cluster`                   | any                         | Wrapping row of centred items with a gap         | `flex flex-items-center flex-gap-*`                    |
| `grid`                      | any                         | Auto-fit columns with a minimum width            | `width-50 width-100-md`, gutter rows, `equal`          |
| `card`                      | `section`, `article`, `div` | Raised surface with padding                      | `bg-raised border border-subtle rounded-12 padding-20` |
| `badge`                     | `span`                      | Short status label with a tone                   | the pill composition                                   |
| `avatar`                    | `img`, `span`, `button`     | Round picture or initials                        | `size-32px circle bg-*`                                |
| `callout`                   | `aside`, `div`              | Notice in the page flow, with a tone             | the banner composition                                 |
| `stats`                     | `dl`                        | Group of stat cards                              | the stat composition                                   |
| `tabs`                      | `div`                       | Radio tabs with panels                           | `tabs`, `tab`, `panel`                                 |
| `toggle`                    | any                         | Shows parts by the state of a checkbox inside it | `toggle`                                               |
| `choices`                   | `fieldset`                  | Radio options shown as chips                     | `choice` on each label                                 |
| `float-label`               | `div`, `p`                  | Field with its label inside it                   | `float-label`                                          |
| `visually-hidden` (utility) | any                         | Hidden on screen, read by assistive technology   | `visually-hidden`                                      |

The second table lists the `data-*` vocabulary. The checker rejects any value
that is not in the list.

| Attribute        | Values                                                       | Used on                                                                                                                                            |
| ---------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-variant`   | `primary`, `secondary`, `ghost`, `danger`                    | button, link, `span` or `label` that acts as a button (a button without the attribute is secondary; a link, a `span` or a `label` needs a value)                       |
| `data-variant`   | `stroke`                                                     | checkbox, radio (the default is fill)                                                                                                              |
| `data-variant`   | `bare`                                                       | input, select, textarea                                                                                                                            |
| `data-variant`   | one of `striped`, `bordered`, `plain`                        | table                                                                                                                                              |
| `data-size`      | `sm`, `lg`                                                   | button, input, select, textarea; table takes `sm` only (compact); `avatar` takes `sm` only                                                                                   |
| `data-tone`      | `accent`, `info`, `success`, `danger`, `neutral`             | `badge`, `callout`, `avatar`, any text element                                                                                                     |
| `data-placement` | `up`, `end`, or `up end`                                     | tooltip (the default is below and centred); menu, dialog and drawer take `end` only                                                                |
| `data-tooltip`   | free text, or empty for the `aria-label`                     | a button or link that has an `aria-label`                                                                                                          |
| `data-show`      | `open`, `closed`, `on`, `off`, `on-narrow`, `hover`, `focus` | a part inside `summary`, `toggle`, a row or `search`; `focus` also marks the close button directly before the shell header `search` (section 7.13) |
| `data-hide`      | `stacked`, `xs`, `md-up`, `print`                            | `th` and `td` in a stacked table (`stacked`); any element (`xs`, `md-up`, `print`)                                                                 |
| `data-width`     | `narrow`                                                     | `center` (the default is 1320px, narrow is 960px)                                                                                                  |
| `data-stack`     | boolean                                                      | table: rows become cards in a narrow container                                                                                                     |
| `data-label`     | free text                                                    | `td` in a stacked table: the label of the cell (from 1.x)                                                                                          |
| `data-fold`      | boolean                                                      | `details` in a stacked table row: the row folds until it is open                                                                                   |
| `data-skeleton`  | `whole`, `none`                                              | an element in a loading region (section 7.16)                                                                                                      |

`data-placement="up end"` is a list of two values on separate axes, so they
cannot conflict. The checker rejects every other list.

Draft 1 had `data-gap` and `data-shrink`. Draft 2 removes both, because they
named presentation. Gaps use the `--gap` custom property (section 7.15). A `th`
that holds only a `visually-hidden` span shrinks to its content (section 7.12).

### 5.6 Browser support floor

Per D13, the floor is Chrome and Edge 123, Firefox 125 and Safari 17.5, with the
two 1.x exceptions. A feature above the floor is progressive: without it, the
page still works and reads correctly. The data comes from the retrieved guides,
except where a row names another source. U0 resolves each row that says
"confirm" from two sources. The floor versions come from the
`@mdn/browser-compat-data` package, which U0 adds as a development dependency.
The bundled engines are tested with `CSS.supports()` or a feature test in
Playwright.

| Feature                                         | Support data                                                                                                                                                                                                | Use in 2.0                                                                                         |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Popover                                         | Baseline since 2025-01-27 (newly available); 1.x already depends on it                                                                                                                                      | menus, drawer, toast                                                                               |
| Anchor positioning                              | `anchor-name`: Chrome and Edge 125, Firefox 147, Safari 26; `position-area: block-end`: Chrome and Edge 144, Firefox 148, Safari 26 (U0)                                                                    | menu placement at 769px and wider, inside `@supports (position-area: block-end)`; fallback per D12 |
| Interest invokers; `popover="hint"`             | Chrome and Edge 149; `hint`: Chrome and Edge 151, Firefox 153; neither in Safari                                                                                                                            | not used (D8)                                                                                      |
| `switch` attribute                              | Safari 17.4 only                                                                                                                                                                                            | matched when present; styled through `role="switch"`                                               |
| `accent-color`                                  | Chrome 93, Edge 93, Firefox 92, Safari 26.2                                                                                                                                                                 | not used (D9)                                                                                      |
| Customizable `select`                           | Chrome 135, Edge 135, Safari 27; not Firefox                                                                                                                                                                | not used in 2.0.0                                                                                  |
| `hidden="until-found"`                          | Chrome and Edge 102, Firefox 148; not Safari                                                                                                                                                                | excluded from the kit `[hidden]` rule, so the browser rule applies                                 |
| Exclusive `details`                             | Baseline since 2024-09-03; Firefox 130                                                                                                                                                                      | accordion (1.x exception, D13)                                                                     |
| Invoker commands                                | Baseline since 2025-12-12; Chrome 135, Firefox 144, Safari 26.2 (`README.md:202`)                                                                                                                           | dialog buttons (1.x exception, D13)                                                                |
| Container size queries                          | Baseline since 2023-02-14 (widely available)                                                                                                                                                                | the table region only                                                                              |
| CSS masks                                       | Baseline since 2023-12-07 (widely available)                                                                                                                                                                | checkbox, radio, chevron and search icons                                                          |
| `transition-behavior`                           | Baseline since 2024-08-06                                                                                                                                                                                   | overlay transitions (as in 1.x)                                                                    |
| `content: attr() / ""`                          | Chrome 77, Edge 79, Firefox 128, Safari 17.4 (U0)                                                                                                                                                           | tooltip text hidden from assistive technology; without it, a link shows no tip (section 7.2)       |
| `@layer`, `:has()`, `<search>`, `meter` styling | `@layer`: Chrome and Edge 99, Firefox 97, Safari 15.4; `:has()`: Chrome and Edge 105, Firefox 121, Safari 15.4; `<search>`: Chrome, Edge and Firefox 118, Safari 17; `meter` pseudo-elements: all four (U0) | layers, state styles, search, share bars                                                           |

### 5.7 Build

Per D4, Sass stays. The build keeps its outputs: `alloy.css`, `themes/dark.css`
and `themes/midnight.css`, each as an expanded and a minified file. The
`$colors` map loop still writes the palette tokens. The tabs loop still writes
12 panel rules. All utility loops go away.

The build changes in steps:

1. U0 copies the 1.x `dist/alloy.css`, `dist/themes/dark.css` and
   `dist/themes/midnight.css` to `test/fixtures/1x/`. The 1.x fixture page and
   the baseline script load these copies, so they keep working after U1 replaces
   `dist/`.
2. U1 replaces the entry `scss/index.scss` with `scss/alloy.scss` in
   `build.mjs`, and deletes `scss/index.scss` and `scss/_core.scss`. The new
   entry loads each 2.0 module with `@use`. The first module,
   `layers/_reset.scss`, declares the layer order. Sass
   permits `@use` only at the top level of a file, so each module wraps its
   rules in its own `@layer` block.
3. From U1 on, `dist/alloy.css` holds only the 2.0 modules that the units have
   converted. A 1.x partial that no unit has converted yet stays in
   `scss/core/`, but no entry loads it. Each unit adds its modules to
   `scss/alloy.scss` and deletes the 1.x partials that it replaces.
4. The 2.0 fixture pages load `dist/alloy.css`. After U7, no 1.x partial
   remains, and U7 deletes the empty `scss/core/` directory.

### 5.8 Page CSS

1.x rule 6 (`ai/alloy-css/SKILL.md:49-50`) says that page CSS starts every
selector at a data attribute on the root of the part, "so the rules reach
nothing else on the page". 2.0 keeps this rule. A page-owned attribute name must
not start with the name of a kit attribute, for example `data-tone-x`. The
checker reports such names, because they are probably typing errors.

Page CSS that has no layer wins over every kit rule, so a page does not need
extra specificity to override the kit. A page that wants its own layer adds it
after the kit layers.

## 6. Mapping from 1.x files and classes to 2.0

The "Unit" column names the unit that converts the file and deletes the 1.x
file. Section 12 defines the units.

| 1.x file                                                                              | 2.0 replacement                                                                                                                                                                      | Unit     |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `_tokens.scss`, `_variable.scss`, `_mixin.scss`                                       | `alloy.tokens`: three tiers and the tone tier; mixins become `@use` modules                                                                                                          | U1       |
| `_reset.scss`                                                                         | `alloy.reset` (element list, no `*` margin reset) and `alloy.base` (body, focus ring)                                                                                                | U1       |
| `_typography-component.scss`                                                          | `alloy.base`: headings, lists, `pre`, `code`, `hr`; `a` gets the link colour; `ul[role="list"]` and `ol[role="list"]` drop their markers (replaces `.ul-unstyled`)                   | U1       |
| `_typography-utility.scss`                                                            | text-level elements and component context (D7); `.h1` to `.h6` go away                                                                                                               | U1       |
| `_text-color.scss`, `_background-color.scss`, `_border.scss`                          | component rules and `data-tone`; no classes                                                                                                                                          | U1, U7   |
| `_scroll-locked.scss`                                                                 | unchanged in `alloy.base` (`html:has(dialog:modal)`)                                                                                                                                 | U1       |
| `_hidden.scss`                                                                        | native `hidden`; `data-hide`; `visually-hidden`, all in `alloy.utilities` (section 8)                                                                                                | U1, U3   |
| `_container.scss`                                                                     | `center` with `data-width="narrow"`                                                                                                                                                  | U3       |
| `_flex.scss`                                                                          | `stack`, `cluster` and `grid` with `--gap`                                                                                                                                           | U3       |
| `_spacing.scss`, `_size.scss`, `_border-radius.scss`, `_shadow.scss`, `_opacity.scss` | component rules and tokens; no classes                                                                                                                                               | U3 to U7 |
| `_positioning.scss`                                                                   | component rules (sticky header, sticky drawer column); no classes. The example uses `.sticky` for these two only, so 2.0 has no sticky table rule                                    | U3, U6   |
| `_overflow.scss`                                                                      | the table region and the drawer own their overflow; the table region gets `scrollbar-width: thin`                                                                                    | U3, U7   |
| `_scroll-snap.scss`                                                                   | removed; page CSS sets snap where a page needs it                                                                                                                                    | U3       |
| `_animate.scss`                                                                       | removed; components animate themselves with `@starting-style`                                                                                                                        | U3       |
| `_background-image.scss`                                                              | removed; page CSS sets a background image                                                                                                                                            | U7       |
| `_button.scss`                                                                        | `button`, `input[type=submit\|button\|reset]`, `a[data-variant]`; `data-variant`, `data-size`; `:disabled` and `[aria-disabled="true"]`                                              | U4       |
| `_form.scss`                                                                          | `input`, `select`, `textarea` by element; states by `:user-invalid`, `[aria-invalid="true"]`, `:disabled`, `:read-only`; native checkbox, radio and switch (D9); `float-label` stays | U4       |
| `_choice.scss`                                                                        | `fieldset.choices > label`                                                                                                                                                           | U4       |
| `_details.scss`                                                                       | `summary` draws its own chevron; `data-show="open"` and `data-show="closed"` replace `.show-when-open` and `.show-when-closed`; `.rotate-when-open` goes away                        | U5       |
| `_toggle.scss`                                                                        | `toggle` with `data-show="on"`, `"off"` and `"on-narrow"`                                                                                                                            | U5       |
| `_tabs.scss`                                                                          | `tabs` with a `[role="radiogroup"]` row and `section` panels                                                                                                                         | U5       |
| `_show-on-parent.scss`                                                                | `data-show="hover"` and `data-show="focus"`; header `search` replaces `.fullscreen-on-focus-sm`; a `button[data-show="focus"]` directly before it replaces `.close-fullscreen`; `.icon-until-focus-sm` is removed (section 8)               | U5       |
| `_dialog.scss`                                                                        | `dialog` by element; `data-placement="end"` replaces `.dialog-end`                                                                                                                   | U6       |
| `_drawer.scss`                                                                        | `.shell > :is(nav, aside)[popover]`; `data-placement="end"` replaces `.drawer-end`                                                                                                   | U6       |
| `_menu.scss`                                                                          | `:where([popover]:not([popover="manual"], [role="status"], [role="alert"], search, .shell > :is(nav, aside)))` is an anchored panel; `menu[popover]` adds list item styles (section 7.9)                                      | U6       |
| `_toast.scss`                                                                         | `[popover][role="status"]` and `[popover][role="alert"]`                                                                                                                             | U6       |
| `_tooltip.scss`                                                                       | `[data-tooltip]` with `::after` text (D8)                                                                                                                                            | U6       |
| `_table.scss`                                                                         | `table` by element; `data-variant`, `data-size`, `data-stack`, `data-hide="stacked"`, `details[data-fold]`; `[role="region"][tabindex]:has(> table)` scrolls                         | U7       |
| `_skeleton.scss`                                                                      | `[aria-busy="true"][inert]` region with `data-skeleton` (section 7.16)                                                                                                               | U7       |
| `themes/dark.scss`, `themes/midnight.scss`, `themes/_dark-extras.scss`                | token swaps in `alloy.tokens`, with the same `--tint-*`, `--tint-border-*` and `--ink-*` roles                                                                                       | U1       |

These 1.x classes need a mapping by use, not by file:

| 1.x class                                                                         | 2.0 replacement                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text-muted` on `span`, `p`, `div`                                                | `small`, or the muted part of a component (the head row of a table, the count in a tab label)                                                                                                                                |
| `text-muted` on `a`, `button`, `i`                                                | the component rule: a `ghost` button, a nav link and an icon inherit their colour                                                                                                                                       |
| `text-muted` on `tr`                                                              | the table rule for the head row, or page CSS; U8 records each case                                                                                                                                                       |
| `text-secondary` (42 uses: `span` 15, `td` 10, `i` 8, `p` 4, `div` 4, `button` 1) | the secondary part of a component, `small`, or page CSS; U8 records each case                                                                                                                                           |
| `font-weight-600`                                                                 | `b` for visual weight, `strong` for importance, or the component (a button, a tab label, the current nav link)                                                                                                                           |
| `text-nowrap`, `text-tabular`                                                     | `time` and `data`, which do not wrap and use tabular figures; a `badge` and a button do not wrap                                                                                                                        |
| `a`, `a-color-reset`                                                              | `a` has the link colour by default; nav links, menu items and button links reset it in their component rules                                                                                                            |
| `equal`                                                                           | `grid`, or the top line of a stacked row, which shares its width equally                                                                                                                                                |
| `ul-square`                                                                       | page CSS                                                                                                                                                                                                                |
| `overflow-scroll-hidden`                                                          | the tab row of `tabs` (U5), which scrolls and hides its scrollbar with `scrollbar-width: none`, as the 1.x rule does (`_overflow.scss:20-24`)                                                                           |
| `center`, `center-x`, `center-y`                                                  | page CSS: these 1.x classes centre an element with absolute position. The 2.0 `center` class is a centred column, so the checker accepts a 1.x `center` and the page changes. `docs/migration.md` warns about this (U9) |
| `table-border-none`                                                               | `data-variant="plain"`                                                                                                                                                                                                  |
| `table-hovered`                                                                   | removed; a body row that holds a link, a button or a form control highlights on hover                                                                                                                                   |
| `table-compact`                                                                   | `data-size="sm"`                                                                                                                                                                                                        |
| `error-message`                                                                   | any text element with `data-tone="danger"`, linked by `aria-describedby`                                                                                                                                                |
| `hidden`, `hidden-print`                                                          | the `hidden` attribute; `data-hide="print"`                                                                                                                                                                             |
| `hidden-sm`, `hidden-sm-greater` in a table                                       | `data-hide="stacked"`; the `details[data-fold]` cell rule (section 7.12)                                                                                                                                                |
| `hidden-xs`, `hidden-md-greater`                                                  | `data-hide="xs"`, `data-hide="md-up"` (section 8)                                                                                                                                                                       |
| the other five `hidden-*` classes                                                 | page CSS                                                                                                                                                                                                                |

U1 gives the text-level elements these base styles. `small` takes the muted text
colour and the `text-body-3` size (12px on 16px). In the 1.x example, 43
elements of type `span`, `p` or `div` carry `text-muted`, and 31 of them also
carry `text-body-3` (measured before U1). `b` and `strong` take weight 600.
`time` and `data` do not wrap and use tabular figures. `code`, `kbd` and `pre`
keep the 1.x rules only.

## 7. Component specifications

Each example shows 1.x markup first and 2.0 markup second. The 1.x side omits
some classes for brevity.

### 7.1 Buttons

```html
<!-- 1.x -->
<button
  class="button bg-primary-1 border-primary-1 text-white hover-bg-primary-2 hover-border-primary-2 active-bg-primary-3 active-border-primary-3">Save</button>
<span
  class="button button-sm bg-surface border-subtle text-muted cursor-not-allowed"
  aria-disabled="true">Previous</span>
<a href="#"
  class="button button-sm bg-raised border-subtle text-primary font-weight-600 padding-x-12 hover-bg-surface">Next</a>
<!-- 2.0 -->
<button data-variant="primary">Save</button>
<span data-variant="secondary" data-size="sm"
  aria-disabled="true">Previous</span>
<a href="#" data-variant="secondary" data-size="sm">Next</a>
```

A bare `button` has the secondary look: raised background, subtle border,
primary text. The primary variant takes the brand fill and its hover and active
steps. The `ghost` variant has no fill and no border. The `danger` variant keeps
the raised background and takes the text and border colours of the `danger`
tone, as the "Review them" button of the example does (`example.html:186`). A
link or a `span` that acts as a button carries a `data-variant`, because a bare
link must look like a link. A `data-size` alone does not make a link a button.
The danger variant reads its colours from the `danger` tone rule in
`alloy.tokens`, so the tone values have one source. `:disabled` and
`[aria-disabled="true"]` give one disabled look for every variant (section 9,
change 14).

The plan does not use `:default` to make the default button of a form primary. A
row action form with one "Delete" button would then turn primary, which is the
wrong signal.

### 7.2 Icon button with a tooltip

```html
<!-- 1.x -->
<button type="button"
  class="tooltip tooltip-up tooltip-end inline-flex flex-items-center flex-justify-center size-32px rounded-8 bg-transparent border-transparent text-muted cursor-pointer hover-bg-surface hover-text-primary"
  aria-label="Download INV-0149">
  <i class="material-icons" aria-hidden="true">download</i>
  <span
    class="tip bg-raised text-primary border border-subtle shadow-2 text-body-3 font-weight-500 padding-x-8 padding-y-4 rounded-4"
    aria-hidden="true">Download</span>
</button>
<!-- 2.0 -->
<button type="button" data-variant="ghost" data-tooltip="Download"
  data-placement="up end" aria-label="Download INV-0149">
  <i class="material-icons" aria-hidden="true">download</i>
</button>
```

A button with an `aria-label` and one icon child is square. The tooltip shows on
hover (inside the hover media query) and on `:focus-visible`. The rule is:

```css
[data-tooltip]::after {
  content: attr(data-tooltip);
  content: attr(data-tooltip) / "";
}
[data-tooltip=""]::after {
  content: attr(aria-label);
  content: attr(aria-label) / "";
}
```

The second `content` declaration uses the alt-text form. A browser that parses
it hides the generated text from assistive technology. A browser that does not
parse it keeps the first declaration. A `button` has presentational children in
ARIA, so its accessible name stays the `aria-label` in either case.

A link does not have presentational children. In a browser without the alt-text
form, a screen reader could read the tip text of a link in addition to its name.
1.x prevents this with `aria-hidden` on the `.tip` child (`_tooltip.scss:9`).
2.0 removes the tip from links in such a browser:

```css
@supports not (content: "" / "") {
  a[data-tooltip]::after {
    content: none;
  }
}
```

The link keeps its `aria-label` as its name, and only the visual tip is missing.
U0 confirms the `@supports` result per engine. U6 has a pass rule for every
tooltip control (section 12).

All tooltips have one look: the raised look with a border and a shadow, which 16
of the 19 example tips use. The 3 inverse tips in the header change. Section 9
lists this change.

### 7.3 Form field and error

```html
<!-- 1.x -->
<label class="block text-body-3 font-weight-600 text-primary margin-bottom-4"
  for="email">Email</label>
<input class="field" id="email" type="email" aria-invalid="true"
  aria-describedby="email-error">
<span class="error-message" id="email-error">Enter a valid email</span>
<!-- 2.0 -->
<label for="email">Email</label>
<input id="email" type="email" aria-invalid="true"
  aria-describedby="email-error">
<p id="email-error" data-tone="danger">Enter a valid email</p>
```

Text inputs, `select` and `textarea` get the field look by element. The selector
excludes the input types that are not text fields: checkbox, radio, range,
color, file, submit, button, reset, image and hidden. A `label` that does not
contain a checkbox or a radio is a block label. Inside a `form`, a `p` or
`small` directly after a control gets the spacing of a field note. A file input
keeps the browser look (section 9, change 15).

A focused field shows a darker edge and no outline. In forced colours, the
browser gives every border one colour, so that edge does not show. Measured in
U4: Firefox then showed no change on focus. So in forced colours, a focused
field gets a 2px `CanvasText` outline.

The error text keeps an explicit tone. CSS cannot follow `aria-describedby`. A
sibling rule such as `[aria-invalid="true"] ~ p` would also colour a hint after
an invalid field.

### 7.4 Checkbox, radio and switch

```html
<!-- 1.x -->
<label class="check-fill"><input type="checkbox"><i></i> Remember me</label>
<label class="switch"><input type="checkbox"><i></i> Email alerts</label>
<!-- 2.0 -->
<label><input type="checkbox"> Remember me</label>
<label><input type="checkbox" role="switch"> Email alerts</label>
```

The input has `appearance: none` and draws its box with `::before` and a mask
icon, as the `checkbox` guide shows. The selector
`input[type="checkbox"]:is([role="switch"], [switch])` draws a switch. The rules
cover `:checked`, `:indeterminate`, `:disabled`, `:focus-visible` and
`@media (forced-colors: active)`. The 1.x box is 20px (`_form.scss:308-313`),
and 2.0 keeps it. Measured in U4: a radio in a group with no checked radio
matches `:indeterminate` in the three bundled engines. So only a checkbox takes
the indeterminate look. In forced colours, the box has
`forced-color-adjust: none` and reads system colours. That property also keeps
the author colour of the focus ring, so the ring takes `CanvasText`. The switch
flow passes in WebKit (risk 5). With a coarse pointer, the label is at least
44px tall. The 1.x example switch has no label, so U8 adds one.

### 7.5 Choices

```html
<!-- 2.0 -->
<fieldset class="choices">
  <legend>Size</legend>
  <label><input type="radio" name="size" value="m" checked> M</label>
  <label><input type="radio" name="size" value="l"> L</label>
</fieldset>
```

The radio stays in the page, unseen, as in 1.x. The picked label reads
`--choice-picked`. In forced colours, the browser removes the inset shadow and
gives every border one colour. Measured in U4 in Chromium and Firefox: the
picked label then differed only by its font weight. So in forced colours, the
picked label takes `Highlight` and `HighlightText`. All three bundled engines
keep an author system colour in forced colours.

### 7.6 Badge, callout and tone

```html
<!-- 1.x -->
<span
  class="inline-flex flex-items-center text-nowrap height-24px padding-x-8 rounded-8 text-body-2 font-weight-500 bg-red-light-1 text-red-dark-1 border border-red-light-3">Overdue</span>
<!-- 2.0 -->
<span class="badge" data-tone="danger">Overdue</span>
```

The server template maps a domain status (overdue) to a tone (danger). The kit
knows tones only. A badge without `data-tone` has the neutral tone. An icon in a
badge is 12px, with 4px after it.

```html
<!-- 2.0 -->
<div class="callout" data-tone="danger">
  <i class="material-icons" aria-hidden="true">error_outline</i>
  <p><b>3 invoices are overdue</b>, $4,860 in total. A friendly reminder usually does it.</p>
  <label for="tab-overdue" data-variant="secondary"
    data-size="sm">Review them</label>
</div>
```

The callout text takes the tone colour (section 9, change 18). Its icon is 20px.
The `p` grows and wraps as the 1.x text `div` did (`flex-grow: 1`, not
`flex: 1`). The `p` is 14px on 20px. The callout box keeps the body font, as the
1.x banner, because the box line height sets the callout height. A `b` or
`strong` in a callout is 700, as in 1.x. A `label` with `data-variant` is a
button, so the callout can pick a tab, as the 1.x banner does. A secondary
button in a callout takes the text and border colours of the tone.

### 7.7 Card and stats

```html
<!-- 2.0 -->
<section class="card">
  <h2>Top clients</h2>
  ...
</section>

<dl class="stats">
  <div>
    <dt>Outstanding</dt>
    <dd><data value="18240">$18,240</data> <small>12 invoices</small></dd>
  </div>
  <div>
    <dt>Overdue</dt>
    <dd><data value="4860" data-tone="danger">$4,860</data> <small>3 invoices</small></dd>
  </div>
</dl>
```

A `card` has the raised background, a 1px subtle border, a 12px radius and 20px
padding. A card is not a query container (risk 2). A heading inside a `card`
takes the card title size: 16px on 24px, weight 700, with 16px under it. A
`header` in a card holds the heading and a note on one line, as the 1.x Top
clients card, and the 16px is under the header.

Each `div` in `dl.stats` is a stat card. HTML permits a `div` that groups each
`dt` and `dd` pair in a `dl`. The 1.x numbers row has 2 columns up to 992px and
4 columns from 993px, with 8px between the cards, and `dl.stats` keeps these
columns. A stat card has 16px padding up to 576px. The `dt` is 14px on 20px in
the secondary colour. The value `data` is a block, weight 700, 4px under the
`dt`: 20px on 24px up to 576px, and 24px on 28px from 577px. The `small` note is
4px under the value and lines up its icon (16px, 4px after it) with its text. In
1.x the danger colour is on the value, not on the note. A note with a tone is
600, as the 1.x trend note.

An `avatar` is a 40px circle: primary background, `--color-on-primary` text (as
the primary button), 14px on 20px, weight 700, no border and no padding.
`data-size="sm"` makes it 32px. `data-tone` gives it the background and text
colour of the tone. An icon in an avatar is 16px. A `button` can be an avatar,
for example the account button, and it keeps the avatar look on hover.

### 7.8 Share bars

```html
<!-- 1.x -->
<div class="rounded-4 bg-sunken">
  <div class="padding-y-2 rounded-4 bg-primary-1" style="width: 67%"></div>
</div>
<!-- 2.0 -->
<span id="client-2">Lumen Architects</span> ...
<meter min="0" max="14200" value="9450"
  aria-labelledby="client-2">$9,450</meter>
```

The `meter` replaces three inline widths in the example. The 1.x bar is
decorative, so 2.0 gives the meter an accessible name from the visible client
name.

Styling a `meter` differs between engines. Each engine has its own
pseudo-elements, and Chrome drops the bar under `appearance: none`. U0 builds a
prototype and measures whether the bar and its fill take the token colours in
all three engines, without script. If the prototype fails in any engine, 2.0
uses the fallback:
`<span class="share" style="--share: 67%" aria-hidden="true">`, a decorative bar
as in 1.x. The `share` class then becomes the 15th component noun. Result (U0):
the prototype passes in the three bundled engines with `appearance: auto` and
with `appearance: none`. The fill and the track take the token colours, and each
meter takes its name from `aria-labelledby`. Chromium 159 does not drop the bar
under `appearance: none`. 2.0 uses `meter`, and the fallback is not used. The
floor versions were not tested.

### 7.9 Shell, drawer and menu

```html
<!-- 2.0 -->
<div class="shell">
  <aside id="nav" popover aria-label="Main">
    <nav>
      <ul
        role="list"><li><a href="/invoices" aria-current="page">Invoices</a></li>...</ul>
    </nav>
  </aside>
  <header>
    <button type="button" popovertarget="nav" aria-label="Menu" data-tooltip data-hide="md-up">...</button>
    ...
  </header>
  <main>...</main>
</div>

<button type="button" popovertarget="export">Export</button>
<menu id="export" popover data-placement="end">
  <li><a href="?format=csv">CSV</a></li>
  <li><a href="?format=pdf">PDF</a></li>
</menu>
```

`.shell > header` is the sticky top bar. It takes the look of the 1.x header
(`example.html:60`) and the padding and gap of its 1.x inner row
(`example.html:61`), which 2.0 drops. `.shell > main` takes the block padding of
the 1.x page container (`padding-y-32 padding-y-20-xs`): 20px below 577px and
32px from 577px. In 2.0 markup, `center` goes on `main` itself.

A `nav` or `aside` with `popover`, as a direct child of `.shell`, is the drawer.
It docks beside `main` at 993px and wider, and stays visible there while it is a
closed popover. Below that width, it is a panel that slides in, and its closed
state hides it (section 5.1). A `nav` with `popover` in another place is not a
drawer.

Every popover that is not `manual`, not a toast, not a `search` and not the
drawer is an anchored panel. The selector is
`:where([popover]:not([popover="manual"], [role="status"], [role="alert"], search, .shell > :is(nav, aside)))`.
It weighs nothing, so a component rule overrides it. The selector excludes the
drawer, because the closed state of the panel would otherwise hide the docked
drawer. A
`menu` with `popover` adds list item styles. The `menu` element exposes the
`list` role, not the ARIA `menu` role, so the markup promises no keyboard
contract that the kit cannot keep. A popover that is not a list (the
notifications panel, a filter form) keeps the panel look without list styles.
Each item in a menu accepts `[aria-current]`.

Placement of an anchored panel:

1. Below 769px: a bottom sheet, in every engine.
2. 769px and wider, inside `@supports (position-area: block-end)`: below the
   button, with `position-area: block-end span-inline-end` and
   `position-try-fallbacks`. With `data-placement="end"`, the panel aligns to
   the end edge of the button (`block-end span-inline-start`). The rules that
   reset `inset` and `margin` stay inside the same `@supports` block, as the
   `viewport-aware-dropdowns` guide requires.
3. 769px and wider without anchor positioning: the default centred placement of
   the browser, with the panel look (D12).

From 769px, an anchored panel is `var(--popover-width, fit-content)` wide. It is
at least 220px wide, and with anchor positioning at least as wide as its button,
as in 1.x (`_menu.scss`). The example notifications panel sets
`--popover-width: 340px`, which replaces its 1.x inline width.

A link in the `nav` of the drawer is a row with 8px by 12px padding, an 8px
radius and 14px on 20px text. A navigation link with `aria-current="page"` shows
the current page, with the light primary background and the dark primary text of
the 1.x example (`example.html:46`). This replaces the 1.x practice of a server
that swaps utility classes for the current item. A menu item with
`[aria-current]` has weight 600 and the primary colour, as the picked item of
the 1.x range menu (`example.html:210`). An icon after the text of a menu item
goes to the end of the row. CSS cannot select a text node, so this text must be
in a `span`:
`<a><span>Last 90 days</span><i class="material-icons">check</i></a>`.

### 7.10 Tabs

```html
<!-- 2.0 -->
<div class="tabs">
  <div role="radiogroup" aria-label="Invoices">
    <label><input type="radio" name="tab" checked> All <span>24</span></label>
    <label><input type="radio" name="tab"> Overdue <span>3</span></label>
  </div>
  <section>...</section>
  <section class="toggle">...</section>
</div>
```

The mechanism is the 1.x one: panel n shows while radio n is checked, for up to
12 tabs. The radio row can be a direct child of `tabs` or sit deeper, as in 1.x
(`_tabs.scss:10-11`). The row can also be the horizontal scroll box. A label can
hold a count in a `span`. A panel can also be a `toggle`. The radios keep their
native semantics and arrow-key behavior. The plan does not use `role="tablist"`,
because radios cannot keep the tab keyboard contract without script.

### 7.11 Toggle and bulk bar

```html
<!-- 2.0 -->
<form class="toggle">
  <div role="status">
    <div class="cluster" data-show="on">... bulk actions ...</div>
  </div>
  <table>... <input type="checkbox" name="ids" value="149" aria-label="Select INV-0149"> ...</table>
</form>
```

### 7.12 Table

```html
<!-- 2.0 -->
<div role="region" aria-labelledby="inv-caption" tabindex="0">
  <table role="table" data-stack>
    <caption id="inv-caption" class="visually-hidden">All invoices</caption>
    <thead role="rowgroup">
      <tr role="row">
        <th role="columnheader"><span class="visually-hidden">Select</span></th>
        <th role="columnheader">Client</th>
        <th role="columnheader">Due</th>
        <th role="columnheader">Amount</th>
        <th role="columnheader"
          data-hide="stacked"><span class="visually-hidden">Actions</span></th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row">
        <td
          role="cell"><input type="checkbox" name="ids" value="149" aria-label="Select INV-0149"></td>
        <td role="cell" data-label="Client">Lumen Architects</td>
        <td role="cell"
          data-label="Due"><time datetime="2026-11-02">Nov 2</time></td>
        <td role="cell"
          data-label="Amount"><data value="14200">$14,200</data></td>
        <td role="cell" data-hide="stacked">... row action buttons ...</td>
        <td role="cell">
          <details data-fold>
            <summary><span class="visually-hidden">Details of INV-0149</span></summary>
          </details>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

The region is the accessible scroll container and the query container. A
`table[data-stack]` turns rows into cards when the region is narrower than
769px. 1.x did this at a viewport width of 768px or less. One container query
owns every stacked-mode rule:

1. Cells and headers with `data-hide="stacked"` hide.
2. A cell that holds `details[data-fold]` shows. In a wide region, that cell
   hides.
3. While the `details[data-fold]` of a row is closed, the cells with
   `data-label` in that row hide.

A `th` that holds only a `visually-hidden` span shrinks to its content:
`th:has(> .visually-hidden:only-child)`. A header with visible text and a
`visually-hidden` span would also match, because `:only-child` ignores text. For
sort state, a header uses `aria-sort`, so this case is rare. Section 13 records
it.

The markup keeps the explicit table roles, because Safari can drop table
semantics when `display` changes (`_table.scss:67-69`). U8 writes them in the
example. The checker reports a `table[data-stack]` without `role="table"`.

A body row that holds a link, a button or a form control highlights on hover.
`data-variant` takes one value: `striped`, `bordered` or `plain`.

The fold column has no header. Its cell shows only in a stacked table, where the
header row is hidden, so a header would show as an empty column in a wide table.
The fold summary holds only a `visually-hidden` name, and the `summary` chevron
(section 7.14) is its mark. The fold `details` has no box, and its `summary` has
no gap.

The 1.x example sets the table text with utilities on each of its three tables.
2.0 moves this look into the table rule (section 9, change 19): the head is 12px
on 16px in the muted colour, and the body is 14px on 20px. A `th` lines up at
the start. The first and the last cell of a row have 20px at the outer edge, so
the table lines up with the 20px padding of its card. A small table
(`data-size="sm"`) has 8px by 12px in every cell. A `small` element in a cell is
a line of its own, as the invoice date under the invoice number in the 1.x
example.

A cell that holds only a `data` element is a number: weight 700, at the end, on
one line, as every 1.x amount cell. CSS cannot select a column, so a header over
numbers needs page CSS to line up at the end. U8 records it in the mapping
ledger. A ghost button or link in a cell is muted, and primary on hover (section
9, change 12). The row actions sit in a `cluster` that keeps one line with 4px
between the buttons. A checkbox label in a cell has no end margin (section 14,
item 9).

In a stacked table, each labelled cell is a line of the card, as in 1.x. A
labelled cell that holds a value and a note wraps both in one `span`, as the 1.x
late due date, so the label stays at the start and the value at the end. The
other cells stay on the top line. On the top line, a cell grows to fill the room
(the 1.x `equal`) unless it holds a form control, a button, a `details`, or only
a `data` element.

### 7.13 Search

```html
<!-- 2.0 -->
<header>
  <button type="button" data-show="focus"
    aria-label="Close search"><i class="material-icons" aria-hidden="true">arrow_back</i></button>
  <search tabindex="-1">
    <form action="/invoices">
      <input type="search" name="q" aria-label="Search invoices and clients"
        placeholder="Search" autocomplete="off" enterkeyhint="search">
    </form>
    <div data-show="focus">
      <p>Recent searches</p>
      <a href="?q=overdue">overdue</a>
    </div>
  </search>
</header>
```

The full-screen rule applies to `.shell > header search` only. Below 769px,
while the search has focus, it fills the screen and the page behind it does not
scroll. `tabindex="-1"` keeps the search open when the user clicks inside it, as
in 1.x (`_show-on-parent.scss:22-23`). A `button[data-show="focus"]` directly
before the search is the close button, as `.close-fullscreen` is in 1.x
(`_show-on-parent.scss:27-38`). It shows only below 769px and only while the
search has focus. The hide rule is
`.shell > header button[data-show="focus"]:not(:has(+ search:focus-within))`. A
click on that button moves focus out of the search, so the search closes. The
search icon comes from a mask on the `form`, which removes the 1.x icon `span`.
The mask reads a new token, `--search-icon`, beside `--field-arrow` in
`_tokens.scss`.

A `search` element outside the shell header, for example a table filter, gets no
full-screen rule. The 1.x `.icon-until-focus-sm` mode is not in the example, and
2.0 removes it (section 8).

### 7.14 Accordion

```html
<!-- 2.0 -->
<details name="faq">
  <summary>How do refunds work?</summary>
  <p>...</p>
</details>
```

The `summary` draws its chevron with a mask in a 20px box, the size of the 1.x
`icon-20` chevron (`example.html:505`). The chevron turns while the element is
open. Content that differs between the open and closed states uses
`data-show="open"` and `data-show="closed"`. A summary with these parts draws no
chevron.

A `details` with a `name` is an accordion item. A subtle line separates it from
the next named `details`. A `details` without a `name` is a box with a subtle
border and an 8px radius, as `#open-details` in `components.html` is in 1.x.

### 7.15 Layout primitives

```html
<!-- 1.x -->
<div class="flex flex-column flex-gap-16">...</div>
<div class="flex flex-items-center flex-gap-4">...</div>
<!-- 2.0 -->
<div class="stack">...</div>
<div class="cluster" style="--gap: var(--space-1)">...</div>
```

Each primitive reads `--gap`. Each primitive also declares its own default at
zero specificity, so a nested primitive does not inherit the gap of its parent:

```css
@layer alloy.layout {
  :where(.stack) {
    --gap: var(--space-4);
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
  }
}
```

The default of each primitive is the gap that its 1.x pattern uses most often in
the example. U3 counted these gaps in `example.html`. The `stack` default is
`--space-4` (16px): 3 column rows use 16px and 1 uses 4px. The 3 column rows
without a gap are the drawer, the main column and an empty state, which the
shell and the components replace. The `cluster` default is `--space-3` (12px):
20 centred rows use 12px and 2 use 8px. The `grid` default is `--space-2` (8px):
both `flex-gutter-N` rows use 8px. The `grid` also reads `--grid-min`, the
minimum column width, with the default `24rem`. The comment in
`scss/layers/_layout.scss` gives the derivation. A component sets `--gap` on the
primitive element itself, for example `td > .cluster`, because a
value on an ancestor does not reach a primitive that declares its own default. A
one-off gap goes in page CSS or in an inline custom property. An inline `--gap`
is a presentation escape hatch, and the reference says so.

Spacing between siblings belongs to a layout primitive. Spacing inside a
component belongs to the component.

### 7.16 Skeleton

```html
<!-- 2.0 -->
<section class="card" aria-busy="true" inert>
  <h2 data-skeleton="none">Top clients</h2>
  <p>Lumen Architects</p>
  <span class="avatar"></span>
  <div data-skeleton="whole">...</div>
</section>
```

The loading state needs both `aria-busy="true"` and `inert`. 1.x already advises
both (`_skeleton.scss:52-54`). `aria-busy` alone does not trigger the skeleton,
because a region that refreshes its content can be busy and still usable.
`inert` removes the region from the keyboard order.

Each innermost element in the region becomes a bar. `data-skeleton="whole"`
fills an element as one block (replaces `.skeleton-whole`).
`data-skeleton="none"` keeps an element visible (replaces `.no-skeleton`).
Media, controls, `avatar` and `meter` fill as one block by default. A bar gets
the skeleton radius unless the element is a component or a control, which keeps
its own shape. This replaces the 1.x `.circle` and `[class*="rounded-"]`
exceptions.

A region without element children is itself the bar, so
`<span aria-busy="true" inert>` makes one line a bar. Apart from the names, the
2.0 rules are the 1.x rules: the same colours, the 4px radius, the same
`!important` declarations, and the same 0.7s pulse on the outermost region only,
which stops with reduced motion. As in 1.x, the skeleton never changes the
display, size or position of an element.

### 7.17 Dialog and toast

```html
<!-- 2.0 -->
<dialog id="new-invoice" closedby="any" aria-labelledby="new-invoice-title">
  <form method="dialog">
    <section>
      <header>
        <h2 id="new-invoice-title">New invoice</h2>
        <button type="button" commandfor="new-invoice" command="close"
          data-variant="ghost" data-size="sm" aria-label="Close" data-tooltip
          data-placement="end">...</button>
      </header>
      <div class="stack">...</div>
      <footer>...</footer>
    </section>
  </form>
</dialog>

<div id="sent" popover="manual" role="status">
  <i class="material-icons" aria-hidden="true">check_circle</i>
  <p>Reminder sent.</p>
  <button type="button" popovertarget="sent" popovertargetaction="hide"
    data-variant="ghost" data-size="sm" aria-label="Close">...</button>
</div>
```

The parts of a dialog are a `header`, one body element and a `footer` in a
`section`. The selector accepts `dialog > section` and
`dialog > form > section`. The `section` is necessary. Measured before U6 in the
three bundled engines: a `header` or a `footer` directly in `dialog > form`
becomes a banner or a contentinfo landmark. In an unnamed `section`, neither is
a landmark. The header holds the title and the close button. The body has 24px
padding. The footer aligns its buttons to the end.

Below 577px, the dialog fills the screen and has no radius. From 577px, the
dialog is centred, with a 12px radius and the width
`min(var(--dialog-width, 512px), 90%)`. 512px is the width of the 1.x example
dialog at 1280px (40%). With `data-placement="end"`, the dialog is a side panel
of full height, `var(--dialog-width, 400px)` wide, as in 1.x.

A popover with `role="status"` or `role="alert"` is a toast. It has the inverse
look and sits at the bottom end corner, 24px from the edges. Below 577px, it
fills the width of the bottom edge, 16px from the edges. A ghost button in a
toast takes the colour of the toast and has no hover background.

The motion stays as in 1.x. A dialog fades and moves up 12px in 0.2s, a menu
fades and moves 4px in 0.15s, and a toast fades and grows from 96% in 0.2s. The
drawer slides in 0.25s. With reduced motion, the dialog, the menu and the toast
fade only, and the drawer has no transition. Measured in U6: Chromium plays the
closing motion of each overlay. This includes the toast and the drawer, because
a running transition beats their important hiding rule (5.1). Bundled Firefox
159 and WebKit 27.2 play only the opening motion, and hide an overlay at once
when it closes.

## 8. What does not convert, and why

Some 1.x features have no semantic replacement. The kit keeps a small residue or
removes the feature.

`visually-hidden` stays a class. No element or attribute means "hidden on screen
but read by assistive technology".

Two viewport visibility hooks stay: `data-hide="xs"` and `data-hide="md-up"`.
The drawer button must hide where the drawer docks. A dialog footer button hides
on phones. CSS cannot link a button to the drawer that its `popovertarget`
names, so the hook stays. `_hidden.scss` generates 11 classes. Section 6 maps 6
of them to the `hidden` attribute, `data-hide` or the table rules. The other
five map to page CSS. In the example, 13 of the 15 `hidden-*` uses hide the
action columns of two tables. `data-hide="stacked"` replaces them, because it
follows the table state, not the viewport.

The skeleton keeps `!important`. A loading region must hide text and colours
from all page styles, and page CSS without a layer wins over the kit layers. An
important declaration in a layer beats normal page styles.

One-off sizes go to page CSS or to a component token. The example's 14 inline
styles hold widths, offsets, a `z-index`, `pointer-events` and one custom
property. U8 moves each one into a component rule, a component token or a
`meter`. The kit gives no general size classes.

Entrance animations go away. Dialogs, popovers, menus, drawers and toasts
animate themselves with `@starting-style`, and they keep the 1.x reduced-motion
rules. A page that needs another entrance writes it in page CSS.

Scroll snap utilities go away. The example does not use them.

`.icon-until-focus-sm` goes away. The example does not use it, and a page can
write it with a `:focus-within` rule.

Material Icons classes stay allowed. They belong to a third-party icon font.

Decorative identity colours, for example a violet avatar, have no tone. The
example uses hues for meaning only. A page can set `--tone-bg`, `--tone-fg` and
`--tone-border` on an element in page CSS. The palette tokens stay public for
this purpose.

## 9. Deliberate behavior changes

The parity suite permits only the differences in this list. Each item states
whether it is confirmed or probable.

1. Menu without anchor positioning. Defect in 1.x, confirmed by simulation:
   `_menu.scss:19-20` sets `margin: 0` at every width, and `_menu.scss:33-35`
   sets `position-area` inside a width query without `@supports`. A browser
   without anchor positioning then shows the menu at the top-left corner. All
   three bundled engines support anchor positioning, so U0 simulated its absence
   with `position-area: none`. The open 1.x menu then sat at (0, 4) in each
   engine, the top-left corner plus its 4px top margin. Its button was at (500,
   300). Per `@mdn/browser-compat-data`, `position-area` is missing in Chrome
   123 to 128, Firefox 125 to 146 and Safari 17.5 to 25. A run in one of these
   versions would observe the defect directly. 2.0 uses the placement in section
   7.9.
2. Reveal on parent hover. Defect in 1.x, confirmed with touch emulation in the
   three bundled engines: with `(hover: none)`, a `.show-on-parent-hover` part
   is hidden. A tap on its parent link shows the part and also follows the link,
   so a real address leaves the page. 2.0 hides these parts only inside the
   hover media query.
3. Focus ring colour. Confirmed in source: tabs (`_tabs.scss:39`) and label
   toggles (`_toggle.scss:40`) use `--color-primary-1` for the ring. Other parts
   use `--color-focus-ring`. 2.0 uses `--color-focus-ring` everywhere.
4. Link colour by default. Confirmed in source: 1.x resets every `a` to inherit
   its colour (`_reset.scss:41-44`) and needs the `.a` class for the link
   colour. 2.0 gives `a` the link colour by default. Component rules reset it.
5. Table stacking. Confirmed by design: stacking follows the width of the table
   region, not the viewport.
6. List markers. Confirmed by design: `ul` and `ol` keep their markers unless
   they have `role="list"` or sit in `nav`. A `menu` has no markers.
7. One tooltip look. Confirmed by design: the 3 inverse tips, 2 in the header
   and 1 on the dialog close button, take the raised look of the other 16 tips.
8. Row hover. Confirmed by design: rows that hold a link, a button or a form
   control highlight on hover without an opt-in class.
9. Coarse-pointer labels. Confirmed by design: with a coarse pointer, a label
   around a checkbox or a radio is at least 44px tall.
10. Hidden beats page CSS. Confirmed in source: 1.x has no `[hidden]` rule, so a
    page rule that sets `display` shows a hidden element. In 2.0, `hidden` and
    every kit hiding rule win over page CSS (section 5.1).
11. Link tips in old browsers. Confirmed by design: a browser without the
    alt-text form of `content` shows no tip on a link (section 7.2). 1.x shows
    the tip there.
12. Icon button box. Confirmed in the U0 baseline: the two 1.x header icon
    buttons (`example.html:62`, `:86`) have no `.button` class. They keep the
    browser default border (2px, `outset`, transparent), padding (1px or 2px by
    4px or 6px, by engine) and font weight (400). 2.0 draws them with the button
    rules. The change is not visible: the border is transparent, the box is 40px
    square, and the icon has its own font. The 32px close buttons of the dialog
    and the toast (`example.html:532`, `:614`) change in the same way. They are
    small 2.0 buttons, so their font is 14px on 20px, which is also not visible.
    The 1.x search close button (`example.html:69`) has an inline height of
    48px. 2.0 draws it with the icon button rule, so the box is 40px square.
    Measured in U8 in the three engines at 375px and 768px: the button is 8px
    shorter. Its icon is level with the centre of the 40px search field, and the
    1.x icon is 4px lower. One part of this change is visible: the dialog close
    button takes the ghost button colour (the primary text colour), not the
    secondary text colour. U7 keeps the muted colour of the 1.x table row
    actions (`example.html:245`): a ghost button or link in a table cell is
    muted, and primary on hover. Their box changes in the same way as the header
    icon buttons. The 1.x account button (`example.html:113`) has the browser
    default padding and border colour, and the 2.0 avatar button has no padding
    and no border, which is also not visible.
13. Button labels do not wrap. Confirmed by design (section 6, `text-nowrap`): a
    1.x button label wraps when its row is too narrow. A 2.0 button keeps one
    line. In the U0 baseline at 375px, "Export" and "New invoice" are 64px tall,
    and "Last 90 days" is 72px tall. Correction from U8: this wrap comes from
    the blocked icon font, which draws each icon as its name, for example
    "download". Measured in the three bundled engines with a 1em icon box: these
    1.x labels do not wrap at 375px. So the example page does not show this
    change.
14. One disabled look. Confirmed in source: a disabled 1.x button keeps its
    variant colours under a wash of the base colour (`_mixin.scss:22-26`). The
    example draws its disabled pagination `span` with utilities instead: surface
    background, subtle border, muted text. Every disabled 2.0 button takes the
    look of that `span`, with the same wash.
15. File input. Confirmed in source: 1.x gives `.field[type="file"]` the field
    look with 6px block padding (`_form.scss:100-104`). The 2.0 field selector
    excludes the file input (section 7.3), so the browser draws it.
16. Summary text. Confirmed in source: the 1.x example puts the summary text in
    a `span` with 14px on 20px, weight 600 (`example.html:504`). In 2.0 the text
    sits directly in `summary`, so `summary` carries this font, and the visible
    text keeps its look. The `data-show="open"` and `data-show="closed"` parts
    inherit this font instead of 16px on 24px, weight 400. A summary without the
    chevron, or the summary of a row fold, can be shorter than in 1.x. The
    parity entries record the measured values.
17. Toast text. Confirmed in source: the 1.x toast puts its text in a `span`
    with 14px on 20px (`example.html:613`). In 2.0 the toast itself carries this
    font, so its text needs no class. The visible text keeps its look.
18. Callout text. Confirmed in source: the 1.x banner (`example.html:184-185`)
    has the primary text colour, and its icon and its text `div` have the danger
    colour. In 2.0 the callout itself has the tone colour, so its parts need no
    colour. The visible text keeps its look.
19. Table text. Confirmed in source: 1.x `.table` sets no font, and the example
    sets 12px on 16px in the muted colour on each head row and 14px on 20px on
    each body with utilities (`example.html:226`, `:236`). 2.0 puts this look in
    the table rule, so a table without those utilities changes from 16px on 24px
    to these sizes. In the test fixture, the 1.x orders table
    (`test/fixtures/1x/components.html`) changes in this way.
20. Avatar font. Confirmed in source: the 1.x icon avatars (`example.html:475`)
    inherit 16px on 24px, weight 400, from their list item. The 2.0 avatar has
    14px on 20px, weight 700, the font of the 1.x initials avatar. The change is
    not visible: the icon has its own size.
21. Tabular figures. Confirmed by design: `time` and `data` use tabular figures
    (section 6), and the 1.x example uses none. In the invoices table, the
    columns change width by up to 1.8px at 1280px and by less than 0.8px at
    375px and 768px. The Status badges move by up to 1.5px at 1280px (measured
    in the three engines). The geometry entries list these values in
    `geometrySkip`.
22. Recent searches panel. Confirmed by design (D14 A, U11 in
    `docs/ux-fix-plan.md`): the 1.x example draws the `.show-on-parent-focus`
    part as an absolute raised panel with utilities (`example.html:75`). That
    panel covers the content below the field. 2.0 gives a `data-show="focus"`
    part no position and no surface, so the part shows in the flow. In the
    header below 769px, the open search gives the part 8px padding and an 8px
    top margin. From 769px the kit hides the part in the header (U10). In the
    parity state the part is hidden, so the change is not visible there. The
    `show-on-parent-focus` entry lists the measured values: transparent
    background, no border, no radius and no padding. The border colour is the
    text colour, because no rule sets it.

## 10. Checker, AI skill, documents and example

The checker (`bin/check.mjs`, per D10) reads `dist/alloy.css` once. It collects
the class names and every `data-*` attribute selector, with or without a value,
together with the element types of its compound selector, if any. A compound
inside `:not()` takes the element types of the compound that holds the `:not()`.
A small typed list in `bin/vocabulary.mjs` names the free-text attributes
(`data-tooltip`, `data-label`), the boolean attributes (`data-stack`,
`data-fold`) and the one permitted list (`data-placement="up end"`). The checker
then reports these problems in HTML and template files:

1. A class that is not in the vocabulary. For a known 1.x class, the report
   gives the 2.0 replacement from a hint table. Each conversion unit adds the
   hints for the 1.x classes that it replaces. U3 also adds the hints for the
   text families that U1 replaced: `font-family-*`, `font-style-*`,
   `font-weight-*`, `letter-spacing-*`, `line-height-*` and the responsive forms
   of `h1` to `h6`. U4 adds `cursor-*` and `icon-*`, U6 adds `tip`, and U7 adds
   `expand-row`.
2. A `data-*` value that is not in the list, or a value on an element where the
   stylesheet never uses it, for example `data-variant="stroke"` on a `button`.
   A free-text or boolean attribute on an element where the stylesheet never
   uses it is a problem too, for example `data-stack` on a `div`. A boolean
   attribute with a value is a problem, for example `data-stack="true"`.
3. A markup rule failure:
   - `data-tooltip` without `aria-label`.
   - A child of `menu[popover]` that is not `li`.
   - A `table[data-stack]` without `role="table"`.
   - A `[aria-busy="true"]` region with `data-skeleton` children but no `inert`.
   - A `data-show="focus"` element that is not inside a `search` and not a
     `button` directly before the shell header `search`.
   - A `style` attribute that sets a property other than a custom property.
   - A `button` or `input` outside a manual `role="status"` or `role="alert"`
     popover that toggles it without `popovertargetaction="show"` or `"hide"`.
   - A `td` or `th` with `data-hide="stacked"` that holds a `button` or an `a`.
4. A page-owned `data-*` name that starts with a kit attribute name, for example
   `data-tones`.

The checker keeps its 1.x options (`--css`, `--allow`), its skip of template
syntax and its zero-dependency design. A value that holds `{`, `<%` or `<?` is
template syntax. The checker reads each file that the command names, whatever
its extension. A folder walk reads the markup extensions only. A problem gives
exit code 1. A usage error, such as a path that does not exist or an option
without its value, gives exit code 2.

The AI skill gets new rules: elements first; ARIA for state; component nouns
only; `data-*` values only from the vocabulary; layout primitives for gaps; page
CSS for one-offs, with every selector started at a page-owned data attribute
(section 5.8); no script; mobile-first. The quick map from Tailwind names
becomes a map from intent to element, for example "muted note" to `small`,
"date" to `time` and "amount" to `data`.

U9 rewrites `README.md`, `ai/alloy-css/SKILL.md` and
`ai/alloy-css/reference.md`, and writes `docs/migration.md` from the tables in
section 6. U8 rewrites `example.html` in 2.0 markup. The page keeps its content
and its features.

The user confirmed two U9 decisions on 2026-12-01. First, the documents name the
package by the working name `semantic` (D3). The same name goes into the `name`
of `package.json` and `package-lock.json` and into the usage text of
`bin/cli.mjs`. The README says that the package is not published yet. It calls
the kit a semantic conversion of Alloy CSS 1.3.0 and names its author. Second,
the README drops its links to the upstream site: the docs, `llms.txt`, the
video, the theme builder, the templates and the live example. These describe the
1.x classes. One line links the upstream repository. `media/example.gif` stays
and links to the local `example.html`, because the 2.0 page passes the style and
geometry parity tests against 1.x.

The 2.0 vocabulary is small: 16 classes and 12 `data-*` attributes (measured in
`dist/alloy.css` before U9). Elements carry most of the look. So `reference.md`
describes elements, the classes of section 5.5 and the `data-*` values, by
topic. Its examples come from the 2.0 fixture pages and `example.html`, which
pass the checker and the parity tests.

`test/docs.test.mjs` checks the four documents through the checker command line.
A 1.x sample uses the info string `html 1.x`, and a 1.x class in prose is a bare
word, for example `text-muted`. The test skips both. It checks three things:

1. Each fenced block with the info string `html` is a 2.0 sample. The test
   writes the samples of one document to a temporary folder and runs
   `bin/check.mjs` on it. The output must be exactly `No problems found.`, with
   exit code 0.
2. Each inline code span that is an HTML start tag, for example
   `<span class="badge" data-tone="danger">`, passes the checker in the same
   way.
3. Each inline code span that is a class selector (`.card`) or a bare attribute
   (`data-tone="danger"`, `[data-tone="danger"]`) names a class or a value of
   `dist/alloy.css`, or a free-text, boolean or permitted-list attribute of
   `bin/vocabulary.mjs`.

## 11. Test strategy

### 11.1 Engines and evidence limits

All browser tests use Playwright with its bundled Chromium, Firefox and WebKit.
Each browser test runs once with JavaScript enabled and once with
`javaScriptEnabled: false`. The two runs must give the same results. U0 records
the engine versions in `docs/reports/u0-platform.md`. Measured before U1: with
`javaScriptEnabled: false`, page scripts do not run, and Playwright `evaluate`
still reads computed styles in all three engines. Correction from U1: only a
synchronous `evaluate` works in all three engines. Measured with a 3-second
limit in each engine: in Firefox, an `evaluate` that returns a promise does not
settle. In all three engines, a `<link>` added by script does not fire `load`,
and `page.addStyleTag` does not return. So the 2.0 specs use the helpers in
`test/support/styles.mjs`: `injectStyle`, `applyThemeFile` and `fontsReady`. The
baseline and platform specs record tracked fixture files, so they run in the
three JavaScript-on projects only. A normal run compares each result with its
tracked file and fails on a difference, so it writes no tracked file. A run with
`ALLOY_WRITE_BASELINE=1` writes the files (`test/support/record.mjs`). An engine
upgrade therefore needs one such run and a review of the diff.

The bundled engines are not the floor versions, and Playwright WebKit is not
Safari. U0 checks whether this machine can drive Chrome 123 and Firefox 125
builds. If it cannot, support at the floor rests on the support data in section
5.6, not on test runs. A real Safari 17.5 and VoiceOver on iOS are probably not
available here, because the machine runs Darwin 27. The reports state each such
limit. Measured in U4: with `forcedColors: 'active'`, the bundled WebKit matches
the media query but does not replace author colours. Chromium and Firefox
replace them. So a forced-colours test asserts the values of each engine.
Measured before U6: all three bundled engines support anchor positioning, so no
test run reaches the centred placement of D12. U0 simulated the 1.x case with
`position-area: none`.

### 11.2 Determinism

Both the baseline run and every later run block remote requests, including the
web fonts in `example.html:9-13`. Both runs then use the same fallback fonts.
Each run waits for `document.fonts.ready`, uses `reducedMotion: 'reduce'` during
capture, and stores one baseline file per engine.

### 11.3 Baseline (U0)

A script loads the 1.x `example.html` and a 1.x fixture page with the 1.x
`dist/alloy.css`. The fixture page `test/fixtures/1x/components.html` holds the
components that the example does not have: skeleton, `float-label`,
`expand-row`, `show-on-parent-hover` and `icon-until-focus-sm`.

The script records computed styles for a fixed list of elements. The list covers
at least one instance of every component. The file `test/fixtures/locators.json`
holds one entry for each element. U0 writes the key, the 1.x locator and the
owner unit of each entry. The owner unit adds the 2.0 locator when it writes its
fixture page. A locator can also name a pseudo-element in an optional `pseudo`
field, so the 1.x locator and the 2.0 locator each name their own. For example,
the 1.x tooltip is a `.tip` child element, and the 2.0 tooltip is `::after`. A
locator uses role and accessible name where the element has them, and a CSS
selector otherwise, for example for a card or a badge. The script runs at 375,
768 and 1280 pixels, in the light, dark and midnight themes. The result is a
committed JSON file per engine with literal values.

### 11.4 Parity

Each conversion unit writes a 2.0 fixture page for its components, for example
`test/fixtures/2x/controls.html`. The fixture holds the same content as the 1.x
elements in the locator map. The parity test compares properties that do not
depend on the page layout: colours, font, padding, border, radius, height and
gap. Each value must equal the baseline value exactly, except for the changes in
section 9. Geometry parity (position and size) runs only on the full example
page in U8. The parity test iterates the locator map, which is a census test and
is permitted.

U1 writes the parity test, `test/e2e/parity.spec.mjs`, and the shared reader,
`test/support/styles.mjs`, which the baseline spec also uses. An owner unit adds
a `v2` object to each of its entries: `page` (the fixture name in
`test/fixtures/2x/`), the locator (`css`, or `role` and `name`) and an optional
`pseudo`. Two optional fields hold the permitted differences. `changes` maps a
property to the number of its section 9 change and a literal value for each
theme. A change to `color` also changes each `border-*-color` that computes to
`currentcolor`, so `changes` lists those border colours under the same change.
`base-a` is the first example. `skip` maps a property to the reason that it
cannot be compared. Only `body` uses `skip`, for `height`, because the page
height depends on the page content. Any other `skip` needs the approval of Opus.
The parity test compares only entries that have a `v2` object.

Before U1, five U1 entries on the example page got their look from utility
classes, not from base element styles. U1 moves `h1`, `p`, `a` and
`a-color-reset` to U8, which writes the 2.0 example markup, and `ul-unstyled` to
U3, which owns the `stack` gap.

Before U3, 8 of the 14 U3 entries got their look from a component of a later
unit. U3 moves them to the owner of that component. `hidden-sm-cell`,
`hidden-sm-greater-header` and `visually-hidden` go to U7, because their padding
and font come from the table. `grid-numbers` and `grid-numbers-column` go to U7,
because the numbers row becomes `dl.stats` (section 7.7). `hidden-xs-button` and
`hidden-md-greater-button` go to U4, because their look comes from the button
rules. `overflow-scroll-hidden` goes to U5, because it is the tab row.

Before U4, Opus checked the 36 U4 entries. `field-sm` goes to U5, because its
32px start padding makes room for the search icon, and the search rule belongs
to U5 (section 7.13). Three entries keep no `v2`, because no 2.0 element can
give comparable values:

- `check-fill-input` and `switch-input` are 1.x inputs that sit hidden under a
  drawn `i`. The 2.0 input draws the box itself (D9), so `check-fill-box` and
  `switch-track` compare the 2.0 input.
- `share-fill` is the fill of the meter. Each engine draws it with its own
  pseudo-element. Measured before U4: `getComputedStyle` reads
  `::-moz-meter-bar` in Firefox. Chromium returns the style of the meter itself
  for `::-webkit-meter-optimum-value`, and WebKit returns empty values. The
  meter test in `test/e2e/controls.spec.mjs` reads the fill colour by pixel in
  each engine and theme, as the U0 prototype did.

Before U5, Opus checked the 28 U5 entries. `toggle-off-part` and
`toggle-on-part` go to U8. They are the toolbar and the bulk bar inside the
first tab panel, and their padding, gap and background are page layout. Eight
entries keep no `v2`:

- `details-chevron`: the 1.x chevron is an icon element. The 2.0 chevron is a
  mask on `summary::after`, and `test/e2e/disclosure.spec.mjs` asserts it.
- `search-close`: the 1.x close button gets its box from an inline style. The
  2.0 close button is a ghost icon button (U4).
- `toggle-label-on-part`: its red look comes from 1.x colour utilities and
  matches no 2.0 button variant.
- `show-on-parent-hover`: its only value that is not a default is a 4px top
  padding from a 1.x utility.
- `show-on-parent-hover-trigger`: a small button with the 1.x `padding-x-16`
  utility. The 2.0 small button has its own padding (U4).
- `icon-until-focus-sm`, `icon-until-focus-sm-input` and
  `icon-until-focus-sm-icon`: 2.0 removes this mode (section 8).

Opus approves two `skip` cases for U5. First, the height of `tabs` and
`tab-panel-shown` depends on the content of the panels. These two entries skip
`height`, and U8 compares their geometry. Second, the parity test blocks remote
fonts, so at 375px the 1.x baseline draws the chevron icon as the text
"expand_more" (118.7px wide in Chromium). The question then wraps to 3 lines,
and the 1.x summary is 84px tall. With the icon font, the 1.x summary is 64px
tall, the same as in 2.0 (measured). Correction from U8: the 1.x chevron is a
20px icon (`icon-20`), not a 24px one. At 768px and 1280px, the 24px chevron box
of U5 made each 2.0 summary 4px taller than the 1.x summary (48px against 44px).
U8 makes the box 20px (section 7.14). `details-summary` and `details-closed`
skip `height`, and `disclosure.spec.mjs` asserts the 2.0 heights at 375px as
literals.

Before U6, Opus checked the 12 U6 entries. `tooltip-host` goes to U7: its muted
colour and 32px box come from the table row actions, which U7 owns.
`dialog-close` and `toast-close` list their border, padding and font under
change 12, and `dialog-close` also lists its colour. `toast` lists its font
under change 17. `tooltip-tip-inverse` lists its colours and border under change
7: the values are those of `tooltip-tip`.

Opus approves one `skip` case for U6. The 1.x drawer is 900px tall below 993px
(`100dvh` of a closed popover) and 1668px tall at 1280px, where it stretches to
the height of the example page. The `drawer` entry skips `height`.
`overlays.spec.mjs` asserts the 2.0 drawer height as a literal. The U8 geometry
test skips the drawer height too.

Opus approves one `skip` case for U4. At 375px, the 1.x example squeezes
`button-default`, `button-primary` and `button-sm`, and their labels wrap to two
or three lines (64px and 72px tall). 2.0 button labels do not wrap (section 9,
change 13). These three entries skip `height`, and `controls.spec.mjs` asserts
the 2.0 heights as literals. Correction from U8: the 1.x labels wrap only
because the blocked icon font draws each icon as its name. The style baseline
keeps this condition, so the skip stays. The U8 geometry test uses an icon box.
`button-icon` and `hidden-md-greater-button` list their box under change 12.

Before U7, Opus checked the 36 U7 entries. Three entries keep no `v2`:

- `grid-numbers` and `grid-numbers-column`: the 1.x numbers row is a gutter row
  (-4px margins, 4px column padding). `dl.stats` has a gap and no such boxes, so
  U8 compares its geometry.
- `hidden-sm-greater-header`: 2.0 writes no header for the fold column (section
  7.12).

Seven entries list their differences under a change. `tooltip-host` lists its
border widths and styles, its padding and its font weight under change 12.
`avatar-initials` lists its border colours and its padding under change 12.
`callout` lists its colour under change 18. `expand-row` and `table-stack-label`
list their font size and line height under change 19. `expand-row-summary` lists
its font under change 16. `avatar-icon` lists its font under change 20.

Opus approves three `skip` cases for U7. First, the 1.x skeleton demo boxes
`skeleton-area` and `skeleton-whole` take an 8px radius and 16px padding from
utilities, and the 2.0 regions are cards. These two entries skip the four corner
radii, the four paddings and `height`. Second, `skeleton-leaf` and
`skeleton-area-bar` take 14px on 20px, weight 600, from utilities on a 1.x
wrapper. These two entries skip `font-size`, `line-height` and `font-weight`.
Third, the height of `card-section` comes from its share bars (U4) and, at
1280px, from the Recent activity card beside it. This entry skips `height`, and
U8 compares its geometry. The heights of `table`, `table-row`, `card-stat` and
`callout` depend on the content, so the U7 fixture copies the content of the 1.x
example for them: all eight invoice rows, the four stat cards and the banner,
with the same icon names.

The user approved a fourth `skip` case after the U7 build. The 2.0 table has the
visually hidden `caption` of section 7.12, and the 1.x table has none. Measured
at 1280px in the three bundled engines: with a caption, each engine puts the
collapsed border between the head and the body above the first body row box, not
in it. The top edge of that row is 0.5px lower in Chromium and Firefox, and 1px
lower in WebKit. The table height (600px) and every row bottom equal 1.x. So
`table-row`, `table-td`, `table-td-amount` and `hidden-sm-cell` skip `height`.
The `table` entry compares the table height, and `data.spec.mjs` asserts the
69px height of the second body row as a literal.

Opus approves two `skip` cases for U3. First, the `height` of `shell`,
`container`, `cluster-page-heading`, `stack-top-clients` and `ul-unstyled`
depends on the content of the full example page, so these entries skip `height`,
and U8 compares their geometry. Second, the 1.x shell header puts its padding
and gap on an inner row (`example.html:61`). 2.0 has no inner row, so
`sticky-header` skips its padding and gap, and `test/e2e/layout.spec.mjs`
asserts the 2.0 values as literals.

U8 moves the example entries to the full page. Each entry of page `example` with
a `v2` object gets a locator on the root `example.html`, and its `v2.page`
becomes `example`. The parity test and the geometry test open the root
`example.html` for this page name. U8 adds `v2` to its six entries. These
entries stay without `v2`: `grid-numbers` and `grid-numbers-column` (the stat
card entries carry the layout), `check-fill-input`, `switch-input`,
`share-fill`, `details-chevron` and `search-close`. After the move, U8 removes
each page-content `height` skip whose check passes on the full page: `body`, the
five U3 entries, `tabs`, `tab-panel-shown`, `drawer` and `card-section`. U8
keeps the others.

U8 adds geometry parity. `test/e2e/baseline.spec.mjs` also records the box of
each example entry whose 1.x locator has no `pseudo`, because a script cannot
read the box of a pseudo-element. The box is `x` and `y` in page coordinates,
`width` and `height`, at the three widths. The spec records the light theme
only, because the theme does not change the layout. It writes
`test/fixtures/baseline/geometry-<engine>.json`. `test/e2e/geometry.spec.mjs`
reads the same box on the 2.0 page in the six projects and compares each value
exactly. It compares each example entry with `v2` and no `pseudo` on either
locator. Both runs add an icon box rule in place of the blocked icon font: the
Google `.material-icons` rule plus `width: 1em`, `height: 1em` and
`overflow: hidden`. The 1.x run puts this rule first in `head` without a layer,
as the 1.x example links the sheet before the kit. The 2.0 run puts it first in
`head` in the `icons` layer (section 5.1). The style baseline keeps its U0
condition without the icon box. A geometry difference needs the same approval as
a `skip`. An entry lists each approved box value in `v2.geometrySkip`, with its
reason, and the geometry test does not compare that value at any width.

The user approves the U8 cases. First, at 375px the style baseline draws the
icons of the range button as their names, so the 1.x label wraps (change 13).
`toggle-off-part` skips `height` in the style test, and its box equals 1.x in
the geometry test. Second, three causes remain in the geometry test, measured in
the three engines. The tabular figures of change 21 move the invoice columns and
badges: `table-th`, `table-td`, `table-td-amount`, `hidden-sm-cell`, the four
badge entries and `tooltip-host` skip `x` or `width`. At 1280px, the visually
hidden caption (the fourth U7 case) moves the first body row 0.5px down, or 1px
in WebKit: `table-row`, `table-td`, `table-td-amount` and `hidden-sm-cell` skip
`y` and `height`. At 1280px, the 1.x first header cell keeps the browser centre
alignment, so `visually-hidden` skips `x`, and the 2.0 drawer is sticky at the
viewport height (the U6 case), so `drawer` skips `height`. Third, the 20px
chevron makes the summary of a row fold 20px tall, against the 24px text line of
the 1.x fixture. The difference exists only at 375px and 768px, because both
pages hide the fold cell at 1280px. `expand-row` and `expand-row-summary` skip
`height`, and `data.spec.mjs` asserts the 2.0 height at 375px and 768px as a
literal.

### 11.5 Behavior

Each user flow has one test with literal expected results. Where engines differ,
the test reads a literal table of expected results per engine. U0 fills that
table from measurement.

| Flow           | Expected result                                                                                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dialog         | opens from its command button and closes with Escape, then focus returns to the opener; in engines below the D13 exception, the test records the documented 1.x limit                                             |
| Menu           | 375px: bottom sheet; 1280px: below its button where anchor positioning is supported, centred where it is not (D12)                                                                                                |
| Drawer         | 1280px: docked and visible while it is a closed popover; 375px: hidden until its button opens it as a panel                                                                                                       |
| Tabs           | a click on tab 2 shows panel 2 and hides panel 1                                                                                                                                                                  |
| Bulk bar       | a checked row checkbox shows the bulk bar                                                                                                                                                                         |
| Tooltip        | shows the `data-tooltip` text on hover and on keyboard focus; the accessible name of each tooltip button and link equals its `aria-label`, and no node in the accessibility snapshot holds the tip text           |
| Accordion      | opening one item closes the other, in engines with exclusive `details`                                                                                                                                            |
| Search         | at 375px, focus fills the screen and the close button shows; a click on the close button returns the header; at 1280px, the close button stays hidden                                                             |
| Hover reveal   | with a mouse, a `data-show="hover"` part hides until its parent is hovered or holds the focus; with touch emulation, the part shows (section 9, change 2)                                                         |
| Hidden         | `hidden` on a `stack`, a `grid`, a `cluster` and a button keeps each element hidden; an unlayered page rule `display: flex` on a hidden element does not show it                                                  |
| Skeleton       | a region with `aria-busy="true"` and `inert` shows bars, and Tab skips it; `aria-busy="true"` alone shows the content                                                                                             |
| Table          | at a region width of 375px the rows stack, the `stacked` cells hide, and a closed fold hides labelled cells                                                                                                       |
| Controls       | 48px tall with a coarse pointer; 40px tall in the shell header                                                                                                                                                    |
| Reduced motion | the drawer appears in place without a transition (`_drawer.scss:87`); dialogs, menus and toasts fade only                                                                                                         |
| Forced colours | every focus ring and every checked state stays visible                                                                                                                                                            |
| Containment    | a card in a shrink-to-fit flex item keeps the width of its content; a table region in a `grid` column fills the column at 375px and 1280px; a menu opened from a row action shows outside the edges of the region |
| Nested gap     | a `cluster` inside a `stack` keeps its own default gap; an inline `--gap` on the `stack` does not change the gap of the `cluster`                                                                                 |

### 11.6 Contrast census

A browser script reads computed colours in each of the three themes. U1 runs the
census for token pairs: every pair of text and surface, and the background and
foreground of every tone. U4 adds the focus ring and the checked state, because
the controls do not exist before U4. Text pairs must reach 4.5:1. The focus ring
and the checked state must reach 3:1. The census must also reproduce the ratios
that the 1.x source records, for example 1.29:1 for the subtle border on the
raised surface. Per D14, a 1.x value below 3:1 that 2.0 keeps goes in
`docs/reports/contrast.md` as a known 1.x issue. The census test fails only on a
regression from the 1.x values or on a text pair below 4.5:1.

### 11.7 Checker

Node tests run through the CLI, as in 1.x. Each test runs in under one second.
U2 runs a mutation test with Stryker on `bin/check.mjs` and
`bin/vocabulary.mjs`. U2 gives each surviving mutant a test, or records in
`docs/reports/mutation.md` why no test can kill it.

### 11.8 Exploration

Bombadil (`@antithesishq/bombadil`, pinned dev dependency) explores a fixture
page at random: it clicks, scrolls, types, reloads and presses Tab. In every
state that it reaches, it checks the properties of a spec.
`npm run test:explore` runs each spec `test/explore/<name>.mjs` against
`test/fixtures/2x/<name>.html` for 60 s at 375px and at 1280px. The script stops
at the first violation and exits with code 2. `npm test` and `npm run test:e2e`
do not run it.

Each spec exports the Bombadil default properties and the `noHorizontalOverflow`
and `focusClearOfHeader` properties of `test/explore/layout.mjs`. Each unit adds
the properties of its own components. Before a unit uses a new property, a
broken copy of the fixture page must make that property fail. If no broken copy
can make a property fail, the browser enforces it, and the unit drops the
property (U5: one open `details` per name). A violation is a bug: a literal
Playwright test reproduces it first, then the fix follows. Bombadil drives only
the installed Google Chrome. The Playwright specs stay the evidence for each
engine. `docs/reports/exploration.md` records the pilot on the layout page and
the limits.

U6 adds two properties. `overlayInViewport`: each open popover and each open
modal dialog lies inside the viewport, with a tolerance of 1px. The check skips
an element with a running animation or transition, and an anchored panel whose
invoker is outside the viewport. `focusInModal`: while a modal dialog is open,
the focus is on the dialog, on an element inside it, or on `body`. Measured
before U6: a Tab past the last control of a modal dialog moves the focus to
`body`, and the next Tab moves it back into the dialog. The browser probably
enforces `focusInModal`. If no broken copy makes it fail, U6 drops it.

## 12. Units of work

Units run one at a time on local main, in the order of the table. Each executor
returns its changed files, its check results and its open issues. Opus reviews
each diff line by line and runs the checks itself before the commit. Each unit
gets its own commit after its acceptance check passes.

Every conversion unit (U3 to U7) has the same base acceptance check, in addition
to its own:

1. `npm run build` passes.
2. The unit's spec files pass in Chromium, Firefox and WebKit, with JavaScript
   on and off.
3. Parity passes for the unit's entries in the locator map.
4. The checker passes on the unit's 2.0 fixture page.
5. The 1.x partials that the unit replaces are deleted, and no other partial
   imports them.

| Unit                               | Model                                                                         | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Acceptance check                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Turn budget            |
| ---------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| U0 Import, baseline and prototypes | Opus                                                                          | upstream snapshot (D2 option B); `package.json` (add Playwright and `@mdn/browser-compat-data`); `playwright.config.mjs`; `test/e2e/baseline.spec.mjs`; `test/fixtures/1x/components.html`; `test/fixtures/1x/alloy.css` and the two theme copies; `test/fixtures/locators.json` (key, 1.x locator, owner unit); `test/fixtures/baseline/*.json`; `docs/reports/u0-platform.md`; `.gitignore` (`demos/`)                                                                                                               | build output equals the upstream `dist/` byte for byte; baseline written for 3 engines; changes 1 and 2 of section 9 confirmed or rejected; each "confirm" row of section 5.6 resolved, including the `@supports` result for the alt-text form of `content`; meter prototype result recorded; engine versions and floor limits recorded                                                                                                                                                                                         | 30                     |
| U1 Foundations                     | Sonnet                                                                        | `scss/alloy.scss`; `scss/layers/_reset.scss`, `_tokens.scss`, `_base.scss`, `_utilities.scss`; `scss/themes/*`; `build.mjs`; `test/fixtures/2x/foundations.html`; `test/e2e/foundations.spec.mjs`, `contrast.spec.mjs`, `parity.spec.mjs`; `test/support/styles.mjs`, `contrast.mjs`; `test/e2e/baseline.spec.mjs`; `test/fixtures/locators.json`; `playwright.config.mjs` (JavaScript-off projects); `test/check.test.mjs` (1.x checker tests read `test/fixtures/1x/alloy.css` until U2); `docs/reports/contrast.md` | base checks 1 to 3 and 5; contrast census of token pairs and tones passes in 3 themes; every 1.x `:root` custom property keeps its computed value in 3 themes; parity for body text, headings, links and lists; the 1.x baseline script still runs against `test/fixtures/1x/` and writes identical files; `npm test` passes                                                                                                                                                                                                    | 40                     |
| U2 Checker                         | Sonnet                                                                        | `bin/check.mjs`, `bin/cli.mjs`, `bin/vocabulary.mjs`, `test/check.test.mjs`, `stryker.conf.mjs`, `docs/reports/mutation.md`                                                                                                                                                                                                                                                                                                                                                                                            | node tests pass, each under one second; mutation report resolves each survivor                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 35                     |
| U3 Layout and visibility           | Sonnet                                                                        | `scss/layers/_layout.scss`, `_utilities.scss`; `test/fixtures/2x/layout.html`; `test/e2e/layout.spec.mjs`; `test/fixtures/locators.json`; `bin/vocabulary.mjs` and `test/check.test.mjs` (hints)                                                                                                                                                                                                                                                                                                                       | base checks; gap defaults recorded with their counts; flows for hidden and nested gap pass; each new hint has a test, and the mutation score of `bin/vocabulary.mjs` stays 100 %                                                                                                                                                                                                                                                                                                                                                | 30                     |
| U4 Controls                        | Sonnet                                                                        | `scss/components/_button.scss`, `_field.scss`, `_check.scss`, `_choices.scss`, `_float-label.scss`, `_meter.scss`; fixture and spec                                                                                                                                                                                                                                                                                                                                                                                    | base checks; flows for controls, coarse pointer and forced colours pass; contrast census for the focus ring and the checked state passes; WebKit result for the disabled-opacity `!important` recorded                                                                                                                                                                                                                                                                                                                          | 45                     |
| U5 Disclosure                      | Sonnet                                                                        | `scss/components/_details.scss`, `_toggle.scss`, `_tabs.scss`, `_show.scss`, `_search.scss`; `scss/alloy.scss`; `scss/layers/_tokens.scss` (`--search-icon`); `test/fixtures/2x/disclosure.html`; `test/e2e/disclosure.spec.mjs`; `test/explore/disclosure.mjs`; `test/fixtures/locators.json`                                                                                                                                                                                                                         | base checks; flows for tabs, bulk bar, accordion, search and hover reveal pass; `npm run test:explore` finds no violation, with the property that one tab panel shows at a time                                                                                                                                                                                                                                                                                                                                                 | 35                     |
| U6 Overlays                        | Sonnet                                                                        | `scss/components/_dialog.scss`, `_drawer.scss`, `_popover.scss`, `_toast.scss`, `_tooltip.scss`, `_button.scss` (icon links, small icon size); `scss/alloy.scss`; `test/fixtures/2x/overlays.html`; `test/e2e/overlays.spec.mjs`; `test/explore/overlays.mjs`; `test/fixtures/locators.json`                                                                                                                                                                                                                           | base checks; flows for dialog, menu, drawer, tooltip and reduced motion pass; the tooltip flow includes its accessibility pass rule for buttons and links in each engine; `npm run test:explore` finds no violation, with these properties: an open popover or menu stays inside the viewport, and the focus stays inside an open modal dialog                                                                                                                                                                                  | 40                     |
| U7 Data display                    | Sonnet                                                                        | `scss/components/_table.scss`, `_card.scss`, `_badge.scss`, `_avatar.scss`, `_callout.scss`, `_stats.scss`, `_skeleton.scss`; fixture and spec                                                                                                                                                                                                                                                                                                                                                                         | base checks; flows for table, skeleton and containment pass; `scss/core/` deleted                                                                                                                                                                                                                                                                                                                                                                                                                                               | 40                     |
| U8 Example page                    | Sonnet, in three parts: U8a test support, U8b page, U8c ledger                | U8a: `test/support/styles.mjs`, `test/e2e/parity.spec.mjs`, `baseline.spec.mjs`, `geometry.spec.mjs`, `test/fixtures/baseline/geometry-*.json`. U8b: `example.html`, `test/fixtures/locators.json`. U8c: `docs/reports/example-mapping.md`                                                                                                                                                                                                                                                                             | U8a: the style baseline files stay byte for byte the same, and the 1.x geometry files are written. U8b: zero 1.x classes; zero inline styles other than custom properties; the icon sheet loads into the `icons` layer; checker passes on `example.html`; parity and geometry pass in the six projects. U8c: the ledger records each of the 174 1.x uses of `text-muted` (65), `text-secondary` (42) and `font-weight-600` (67), the 14 inline styles, each page CSS rule (open item 3) and the class token count (open item 2) | U8a 20, U8b 45, U8c 20 |
| U9 Documents and AI skill          | Sonnet, in two parts: U9a skill and docs test, U9b README and migration guide | U9a: `test/docs.test.mjs`, `ai/alloy-css/SKILL.md`, `ai/alloy-css/reference.md`. U9b: `README.md`, `docs/migration.md`, `test/docs.test.mjs` (adds the two documents), `package.json` and `package-lock.json` (`name`), `bin/cli.mjs` (usage text)                                                                                                                                                                                                                                                                     | every code sample passes the checker; every class and `data-*` value in the documents exists in `dist/alloy.css` (section 10). U9a: `reference.md` names each class and each `data-*` value of `dist/alloy.css`. U9b: `docs/migration.md` covers each row of the section 6 tables, the section 8 items and the section 9 changes, and warns about the 1.x `center` name and the icon sheet layer (section 5.1)                                                                                                                  | U9a 30, U9b 25         |
| U10 Verification                   | Opus                                                                          | `docs/reports/verification.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | full suite in 3 engines; size of `dist/` measured; style recalculation measured (risk 3); diff reviewed line by line                                                                                                                                                                                                                                                                                                                                                                                                            | 25                     |

U2 needs only U0, because its tests use fixture CSS. It runs after U1 so that
units run one at a time on main. Units U3 to U7 touch separate files. A parallel
run in worktrees needs the user's agreement, because worktrees create branches.

When a unit reaches its turn budget, the executor stops and returns its status
and open items. When a check fails twice after fixes, Opus asks Fable or codex
astra for advice before the third attempt.

### 12.1 Fixes after U10

The user approved decisions 1A to 6A of the U10 report. The IDs (C, K, D, T) are
the finding IDs of `docs/reports/verification.md` section 5. U11 runs its parts
one at a time on local main, except U11e, which runs beside U11a.

Each bug fix starts with a test that fails for the reason of the bug. A new
fixture element goes at the end of its fixture page. It has a unique `id` and
accessible name, so no locator in `test/fixtures/locators.json` matches it. An
executor does not add a `skip`, a `changes` entry or a `geometrySkip`, and does
not edit a locator. Only the user approves these. When a fix needs one, the
executor stops that item and reports the measured values.

| Unit                            | Model  | Scope                                       | Files                                                                                                                                                                                                                                                                                  | Acceptance check                                                                                                                                                                                                                       | Turn budget |
| ------------------------------- | ------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| U11a Controls and disclosure    | Sonnet | C1, C6, C7, C8, C9, C10, C11                | `scss/layers/_tokens.scss`; `scss/components/_field.scss`, `_check.scss`, `_choices.scss`, `_meter.scss`, `_search.scss`; `test/fixtures/2x/controls.html`, `disclosure.html`; `test/e2e/controls.spec.mjs`, `disclosure.spec.mjs`; a new fixture page with `.shell` on `body` for C11 | each fix has a test that failed before it; `npm test` and `npm run test:e2e` pass; the checker passes on the changed fixtures                                                                                                          | 45          |
| U11b Overlays and data          | Sonnet | C2, C3, C4, C5                              | `scss/components/_popover.scss`, `_skeleton.scss`, `_tooltip.scss`, `_table.scss`; `test/fixtures/2x/overlays.html`, `data.html`; `test/e2e/overlays.spec.mjs`, `data.spec.mjs`                                                                                                        | as U11a                                                                                                                                                                                                                                | 35          |
| U11c Checker                    | Sonnet | K1, K2, K3, K4, K5, K7, K8, K9              | `bin/check.mjs`, `test/check.test.mjs`; the selectors of `_tooltip.scss`, `_table.scss`, `_callout.scss` for K2; `docs/reports/mutation.md`                                                                                                                                            | each fix has a node test through the CLI that failed before it; each test runs in under one second; a Stryker run on the changed lines gives each survivor a test or a reason in `mutation.md`; `npm test` and `npm run test:e2e` pass | 45          |
| U11d Test gaps                  | Sonnet | T1, T3, T4, T7, T8                          | `test/e2e/overlays.spec.mjs`, `controls.spec.mjs`, `disclosure.spec.mjs`, `layout.spec.mjs`, `baseline.spec.mjs`, `platform.spec.mjs`; `test/support/record.mjs`; `playwright.config.mjs`                                                                                              | each new assertion fails on a broken copy of its rule; `npm run test:e2e` writes no tracked file                                                                                                                                       | 30          |
| U11e Documents                  | Opus   | D1 to D4, D6 to D16                         | the files of section 5.4 of the report                                                                                                                                                                                                                                                 | `npm test` passes; D16 gives a measured width                                                                                                                                                                                          | 30          |
| U11f Stacked-cell selector      | Opus   | decision 5A                                 | `scss/components/_table.scss`; `README.md`; `docs/reports/verification.md`; this plan, risk 3                                                                                                                                                                                          | the new selector matches the same cells on `example.html` and `data.html` at 375px in the three engines; recalculation measured before and after with the U10 method; e2e passes                                                       | 20          |
| U11g Exploration and mutation   | Opus   | decision 6A                                 | `docs/reports/exploration.md`, `mutation.md`                                                                                                                                                                                                                                           | `npm run test:explore` finds no violation; the full Stryker run resolves each survivor                                                                                                                                                 | 15          |
| U12 Skeleton and icon selectors | Opus   | decision 1A after section 4.6 of the report | `scss/components/_skeleton.scss`, `_button.scss`; `test/e2e/data.spec.mjs`, `controls.spec.mjs`; `README.md`; `docs/reports/verification.md`; this plan, risk 3 and section 14                                                                                                         | new tests pass before and after the change in the 6 projects; each removed rule part fails a new test; recalculation measured before and after with the U10 method; e2e passes                                                         | 15          |

Design decisions for U11:

1. K2. A selector that limits a value to some elements names them in a
   zero-specificity `:where()`, for example
   `:where(button, a)[data-tooltip][data-placement~=up]::after`. U11c does this
   for the tooltip (`data-tooltip`, `up`, `end`), for `data-variant="secondary"`
   in the callout and for `data-hide="stacked"` (`td` and `th`, section 5.5).
   Three values stay open to any element on purpose. `data-placement="end"` on a
   popover panel can be on any element that has `popover`. `data-width="narrow"`
   goes with the `center` class, and `data-size` goes with the `avatar` class.
2. K1. The checker records the element types of a presence selector, such as
   `table[data-stack]`. A compound inside `:not()` takes the types of the
   compound that holds the `:not()`. `data-stack`, `data-fold`, `data-label` and
   `data-tooltip` then report an element that the kit does not style with them.
3. K5. The approved action was to exempt the cells that the top-line selector
   exempts. This is not sufficient. Section 7.12 keeps every cell without a
   label on the top line, including the title cell, so the warning would still
   fire on each row. U11c deletes the warning, and section 10 changes with it.
4. K6. After the K5 change, no rule depends on the cells of a table row, so no
   test through the CLI can show the defect. U11c records K6 as moot and does
   not change the parser.
5. K4. The checker checks a file that the command names, whatever its extension.
   A folder walk keeps the extension list.
6. K9. A usage error prints `alloy-check:` and the reason, then the usage line,
   to stderr, and exits with code 2. A problem still exits with code 1.
7. T3. Without `ALLOY_WRITE_BASELINE=1`, each writer spec compares its result
   with the tracked file and fails on a difference. With it, the spec writes the
   file. Section 11.1 changes with it.
8. K10 is not in scope, because no decision covers it. D5 waits for the package
   name.

### 12.2 Icon names that overflow

When the icon sheet or font does not load, each `.material-icons` element shows
the name of its icon, for example `visibility`. The kit sets only the font size
of an icon, so the name goes out of a fixed box and covers the next text.

A probe measured this on `example.html` and the 9 pages of `test/fixtures/2x`.
It blocked remote requests and ran at 375px, 768px and 1280px in Chromium. It
found 170 text nodes outside an ancestor box: in small avatars, icon buttons,
the drawer logo, the `.stats` trend line and the drawer links. `example.html`
also scrolled sideways: 18px at 375px, 10px at 768px and 1280px.

Decision: the kit gives `.material-icons` a 1em box that clips. The rule is
`display: inline-block; flex-shrink: 0; inline-size: 1em; block-size: 1em;
overflow: hidden`. With the rule, the probe found no overflow in the three
engines. With the real font, the 62 icons of `example.html` kept their boxes at
the three widths in the three engines. Without `flex-shrink: 0`, the trend icon
shrank from 16px to 12.67px at 375px.

| Unit         | Model  | Scope                                             | Files                                                                                                                                      | Acceptance check                                                                                                                        | Turn budget |
| ------------ | ------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| U13 Icon box | Sonnet | the icon rule, a test for text overflow, the docs | `scss/components/_icon.scss`; `scss/alloy.scss`; `dist/`; `test/e2e/overflow.spec.mjs`; `README.md`; `ai/alloy-css/reference.md` | the new test fails before the rule and passes after it in the 6 projects; `npm test` and `npm run test:e2e` pass; the 12.1 limits apply | 30          |

The rule changed four values that were measured with the icon names as text.
The export and range menu rectangles in `test/e2e/overlays.spec.mjs` take the
new measured values. The user approved a `skip` of `height` for `card-stat` and
`callout`, because a `changes` entry holds one value for each theme and these
heights change with the width.

### 12.3 Right-to-left sides

Section 5.3 asks for logical properties where a right-to-left layout must flip.
A probe with `dir="rtl"` found four rules that keep their left-to-right sides,
in Chromium, Firefox and WebKit. The toast stays in the bottom right corner.
The end dialog and the end drawer stay at the right edge. The start drawer
stays at the left edge. A bordered table has no line between its two leftmost
columns.

Decision: the owner chose logical sides on 2026-12-03.

- The toast uses `inset-block: auto 0` and `inset-inline: auto 0`.
- The end dialog uses `inset-block: 0` and `inset-inline: auto calc(100% - 100vw)`.
  Its 24px slide is negative in a `:dir(rtl)` rule, because `translateX` has
  no logical form.
- The drawer keeps the 1.x tokens `--drawer-inset` and `--drawer-from`. A
  `:dir(rtl)` rule gives them the mirrored values, so the drawer docks at the
  right and the end drawer at the left.
- A bordered table draws its column lines with `border-inline-end`.

Not measured: the side of a classic scrollbar in a right-to-left page.

| Unit          | Model  | Scope                                    | Files                                                                                                                                          | Acceptance check                                                                                                                                                                      | Turn budget |
| ------------- | ------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| U14 RTL sides | Sonnet | the four rules, browser tests in RTL     | `scss/components/_toast.scss`, `_dialog.scss`, `_drawer.scss`, `_table.scss`; `dist/`; `test/e2e/overlays.spec.mjs`, `data.spec.mjs` | the new tests fail before the rules and pass after them in the 6 projects; `npm test` and `npm run test:e2e` pass, and no tracked fixture or snapshot changes; the 12.1 limits apply | 30          |

## 13. Risks

1. Element defaults reach markup that the author did not write for Alloy, for
   example the tables of a Markdown renderer. Mitigation: page CSS without a
   layer wins, and shadow DOM content does not match document selectors. A full
   opt-out region (`@scope` with a limit) is out of scope, because `@scope` is
   above the Firefox floor.
2. Containment. `container-type: inline-size` stops an element from taking its
   width from its content. In some engines at the floor, a query container is
   also the containing block for fixed-position descendants (WebKit bug 277122,
   per the astra review). Mitigation: the table region is the only container,
   and it is a block that fills its column. Its menus and dialogs are in the top
   layer. Check: the containment flow in U7.
3. Style recalculation cost of `:has()`. The tabs use 12 `:has()` rules, and the
   toggle, table and fold rules add more. Check: U10 measures style
   recalculation time on a page with 1,000 table rows, for 1.x and for 2.0.
   Measured in U10: a full restyle costs 2.4 to 2.9 times the 1.x cost, and a
   Chromium checkbox change takes 55 ms against 23 ms. At 8 rows every median
   stays below 3.2 ms. U11f puts the element names of the costliest selector,
   the stacked top-line cell, in one `:is()`. Its Chromium match time falls by
   34 %, but each operation changes by less than 1 ms. Without the whole rule, a
   Chromium checkbox change still takes 47 ms. An invalidation trace measures
   the cause: one skeleton selector with `:has()` and `::placeholder`, and two
   more `:has()` rules in 2.0. U12 rewrites the skeleton selector and the icon
   rules without `:has()`. A Chromium checkbox change then takes 9 to 10 ms,
   against 23 to 26 ms in 1.x. Firefox and WebKit show no clear change. The
   README states the cost. Measured: `docs/reports/verification.md`.
4. Assistive technology and the CSS tooltip. Firefox 125 to 127 do not parse the
   alt-text form of `content` (`@mdn/browser-compat-data`, U0). Mitigation: a
   button is not affected, because its children are presentational, and a link
   shows no tip in such a browser (section 7.2). Check: the tooltip flow in U6
   asserts the accessibility snapshot in each bundled engine. If every bundled
   engine parses the alt-text form, no bundled engine runs the `@supports not`
   branch. U0 records whether this machine can drive Firefox 125 to test it. A
   VoiceOver check is manual and probably not available here.
5. `appearance: none` on a Safari `switch` input. Check: U4 runs the switch flow
   in WebKit.
6. Reset exception: `box-sizing` stays on `*`. A web component that sets another
   box model on `:host` loses. The README states this.
7. Header shrink rule. `th:has(> .visually-hidden:only-child)` also matches a
   header with visible text plus a `visually-hidden` span, and that column then
   shrinks. The reference documents the rule.
8. Upstream drift. Upstream 1.x continues. The fork does not merge upstream
   utility changes. Fixes to tokens and components need manual porting.
9. Agents invent vocabulary. The checker rejects unknown classes and values, and
   the AI skill lists the closed vocabulary.

## 14. Measurements and follow-up

This section records measurements from the conversion and the follow-up work.

1. Size of `dist/alloy.css`, expanded, minified and gzipped, after U10. Measured
   in U10: 75,627 bytes expanded, 62,871 minified, 11,066 and 10,388 with
   `gzip -9`. 1.x has 214,905, 167,840, 26,305 and 24,203. Measured:
   `docs/reports/verification.md`.
2. Count of class tokens in the 2.0 example, compared with the 2,242 class
   tokens in 1.x. Measured in U8: the 2.0 example has 123 class tokens of 15
   distinct classes. Without the icon font class `material-icons` (66 in 1.x, 61
   in 2.0), the counts are 62 and 2,176. Measured:
   `docs/reports/example-mapping.md`.
3. Count of page CSS rules that U8 needs for 1.x uses with no element or
   component mapping. Measured in U8: 73 rules, 68 at the top level and 5 inside
   `@media`. After U9, the page scrollbar rule makes 74 rules, 69 at the top
   level. Measured: `docs/reports/example-mapping.md`.
4. Style recalculation time for risk 3. Measured in U10, median ms at 1,000
   rows, 1.x against 2.0: full restyle 25.9 against 62.3 (Chromium), 17.7
   against 43.0 (Firefox), 56.0 against 163.0 (WebKit); checkbox change 23.4
   against 55.0, 4.0 against 4.7, 6.8 against 12.3. Measured again after U11f at
   a lower load: full restyle 23.1 against 57.5, 13.0 against 36.0, 57.0 against
   162.0; checkbox change 20.25 against 51.1, 2.67 against 4.1, 6.67 against
   11.25. Measured again after U12, at a load of 10.9 to 12.4: full restyle
   26.05 against 59.65, 15.33 against 41.5, 58.5 against 168.0; checkbox change
   23.15 against 9.28, 3.0 against 6.14, 7.83 against 13.25. Measured:
   `docs/reports/verification.md`.
5. Anchor positioning, `<search>`, `content: attr() / ""` and `meter` styling
   support per bundled engine, from U0. Measured: `docs/reports/u0-platform.md`.
6. U3 records the default gaps in section 7.15.
7. Turns used per unit compared with its budget, recorded for later planning.
   Recorded in U10: 10 of the 11 recorded units used more than the budget. Most
   executors reported tool calls, not turns, so the comparison is approximate.
   Recorded: `docs/reports/verification.md`.
8. Block label and a layout class. Measured in U4 in the three bundled engines:
   a block label has `display: block` in `alloy.components`, so it beats a
   layout class on the same label, for example `label.cluster`. The 1.x example
   has no such label. U5 or U8 sets the rule when a page needs one.
9. Checkbox margin in a table cell. A checkbox at the start of its label gets a
   12px end margin, also in a table cell. U7 resets it in the table rule.
10. U4 kept the 1.x hover border on invalid fields. The later
    [evidence review](reports/disagree-with-evidence.md) records the correction.

### Open items

This is the one list of open work. Each item links to its source.

- Provide the npm scope for `semantic` and verify publication access. Blocked
  on the owner. [Evidence review, item 15](reports/disagree-with-evidence.md#todo)
- Check the development dependency audit again when Stryker can resolve
  supported fixes. [Evidence review, item 19](reports/disagree-with-evidence.md#19-the-development-dependency-audit-needs-a-supported-upgrade)
- Evaluate visible labels as the script-free replacement where tips cover
  content. The prototype is measured. This changes a public interaction and
  needs approval. [Evidence review, owner decision 3](reports/disagree-with-evidence.md#owner-decisions-and-follow-up)
- UX11: under `(pointer: coarse)`, give `td > label` inline padding, and
  measure the result against the next target. [UX audit](reports/ux-audit.md#ux11-the-row-checkbox-label-is-20px-wide-on-a-touch-screen)
- UX13: use a toast text without a count, for example "Sent. You'll hear when
  it's opened." [UX audit](reports/ux-audit.md#ux13-the-toast-text-is-singular-and-the-toast-covers-the-activity-panel)
- UX16: a forced-colours fix for the primary button that keeps the height
  needs a prototype in forced colours. [UX audit](reports/ux-audit.md#ux16-in-forced-colours-the-primary-button-looks-like-the-others)
- UX19: delete the note at the foot of the sidebar if it repeats other
  content. Otherwise put the banner inside the shell header. [UX audit](reports/ux-audit.md#ux19-the-note-at-the-foot-of-the-sidebar-is-clipped-at-the-top-of-the-page)
- UX20: rename the submit button "Create invoice". [UX audit](reports/ux-audit.md#ux20-send-invoice-is-unclear-when-email-it-to-the-client-now-is-off)
- UX22: if the device check shows no feedback, add `:active` rules under
  `(pointer: coarse)`. [UX audit](reports/ux-audit.md#ux22-secondary-ghost-and-danger-buttons-have-no-press-state-on-touch)
- K10: check the inline tags of `test/docs.test.mjs` one by one. The CLI test
  of K10 exists in `test/cli.test.mjs`. [U10 report](reports/verification.md#53-checker-findings)
- RTL: with `dir="rtl"`, the toast stays in the bottom right corner, the end
  dialog and the end drawer stay at the right edge, the start drawer stays at
  the left edge, and a bordered table has no line between its two leftmost
  columns. Measured in Chromium, Firefox and WebKit on 2026-12-03. U14 gives
  these four rules logical sides. [Section 12.3](#123-right-to-left-sides)

## 15. Validation log

### Round 1

Fable and codex astra reviewed draft 1 independently, with the same brief. Fable
reported 16 findings (F1 to F16). Astra reported 20 findings (A1 to A20). Opus
checked each claim against the source before the resolution. "Accepted" means
the plan now does what the finding asks. "Partly" means the plan fixes the
problem in another way, and the reason is given. "Rejected" means the plan does
not change, and the reason is given.

| ID  | Severity | Finding                                                                                                                                                     | Resolution                                                                                                                                                                                                                                                                                                                                                   |
| --- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F1  | blocker  | Tooltip text differs from `aria-label` on 17 of 19 tips; 8 tips combine two placements                                                                      | Accepted. `data-tooltip` holds the tip text; empty uses `aria-label`. `data-placement="up end"` is the one permitted list (D8, 7.2, 5.5). One tooltip look: the raised look of 16 tips (section 9, change 7)                                                                                                                                                 |
| F2  | blocker  | No engine at the floor has anchor positioning                                                                                                               | Accepted. New D12 for the desktop fallback; per-engine expectations (7.9, 11.5)                                                                                                                                                                                                                                                                              |
| F3  | blocker  | 2.0 table sample drops the explicit table roles; the table unit owns SCSS only                                                                              | Accepted. Roles in 7.12; U8 writes them; checker rule added (section 10)                                                                                                                                                                                                                                                                                     |
| F4  | major    | `[popover]`, `nav[popover]` and `aside[popover]` have more than one meaning                                                                                 | Accepted. Drawer is `.shell > :is(nav, aside)[popover]`; panel is `:where([popover]:not([popover="manual"]))`; `menu[popover]` adds list styles (7.9)                                                                                                                                                                                                        |
| F5  | major    | Viewport `data-hide` disagrees with container stacking; `td > details` has two meanings                                                                     | Accepted. `data-hide="stacked"` and `details[data-fold]`; one container query owns them (7.12). `data-hide` reduced to `stacked`, `xs`, `md-up` and `print`                                                                                                                                                                                                  |
| F6  | major    | Search merges two 1.x opt-ins, omits `tabindex="-1"` and the recent panel, and matches every `header`                                                       | Accepted. Scoped to `.shell > header search`; full markup in 7.13; icon mode removed and recorded (section 8)                                                                                                                                                                                                                                                |
| F7  | major    | `meter` has no accessible name; styling differs per engine                                                                                                  | Accepted. `aria-labelledby`; U0 prototype; fallback `share` bar (7.8)                                                                                                                                                                                                                                                                                        |
| F8  | major    | Author display rules beat `[hidden]` and closed popovers; "only `!important`" is wrong                                                                      | Partly. Hiding rules go in `alloy.utilities`, the last layer, which beats component display rules without `!important` (5.1). Closed popover states restated. Two `!important` declarations listed (5.1)                                                                                                                                                     |
| F9  | major    | Plan drops `aria-disabled` and `aria-current="true"`                                                                                                        | Accepted (5.3, 7.1, 7.9)                                                                                                                                                                                                                                                                                                                                     |
| F10 | major    | `aria-busy` alone blanks refreshing content; whole and exempt modes missing                                                                                 | Accepted. `[aria-busy="true"][inert]`; `data-skeleton="whole"` and `"none"` (7.16)                                                                                                                                                                                                                                                                           |
| F11 | major    | Hooks that elements or states can replace: error tone, `data-shrink`, `data-gap`, `data-hide`, table variant list, second `role="search"`                   | Partly. `data-shrink` replaced by `th:has(> .visually-hidden:only-child)`; `data-gap` replaced by `--gap`; table variant single-valued; `data-hide` reduced; search scoped. Rejected for the error tone: CSS cannot follow `aria-describedby`, and a sibling rule would colour hints after an invalid field. The error element is now `p`, not `small` (7.3) |
| F12 | major    | Text mapping unsupported; `text-secondary`, `equal`, `ul-square`, `a-color-reset`, `overflow-scroll-hidden`, `table-border-none` unmapped; `strong` misused | Accepted. Class mapping table in section 6; U8 ledger; `b` for visual weight                                                                                                                                                                                                                                                                                 |
| F13 | minor    | Tabs nesting, count spans and `section.toggle` unstated                                                                                                     | Accepted (7.10)                                                                                                                                                                                                                                                                                                                                              |
| F14 | minor    | "Select all" checkbox needs script and triggers the bulk bar                                                                                                | Accepted. Removed from 7.12                                                                                                                                                                                                                                                                                                                                  |
| F15 | minor    | Example lacks several components; role locators cannot find cards; 2.0 changes roles                                                                        | Accepted. 1.x fixture page and locator map (11.3)                                                                                                                                                                                                                                                                                                            |
| F16 | minor    | Line count, element count and "44px hit area" claims inaccurate                                                                                             | Accepted. Section 4 corrected; 44px is now a stated 2.0 change (5.3, section 9 change 9)                                                                                                                                                                                                                                                                     |
| A1  | blocker  | Dialog commands and exclusive accordions exceed the floor                                                                                                   | Accepted. New D13 records the two 1.x exceptions; 2.0 adds none                                                                                                                                                                                                                                                                                              |
| A2  | blocker  | Conversion units need markup that the example unit creates; the example unit needs the checker unit                                                         | Accepted. Each unit builds its own 2.0 fixture; checker moved to U2 (section 12)                                                                                                                                                                                                                                                                             |
| A3  | major    | Bundled engines do not prove the floor; Playwright WebKit is not Safari                                                                                     | Partly. U0 checks which floor builds this machine can drive; reports state each evidence limit (11.1). Real Safari 17.5 runs are probably not possible here                                                                                                                                                                                                  |
| A4  | major    | Menu assertion contradicts the fallback; reduced-motion fade contradicts the drawer                                                                         | Accepted. Per-engine menu table; per-component motion (11.5)                                                                                                                                                                                                                                                                                                 |
| A5  | major    | Contrast census conflicts with exact parity (subtle border 1.29:1)                                                                                          | Partly. New D14; census fails only on regressions and text pairs; known 1.x issues recorded (11.6)                                                                                                                                                                                                                                                           |
| A6  | major    | Meter recipe unproven across engines                                                                                                                        | Accepted. U0 prototype and fallback (7.8)                                                                                                                                                                                                                                                                                                                    |
| A7  | major    | Alt-text `content` arrives in Firefox 128, above the floor                                                                                                  | Partly. Button children are presentational, so buttons keep their name. Links are a recorded risk with a per-engine check (risk 4). Rejected: keeping the 1.x `.tip` child, because D8 removes an element without meaning                                                                                                                                    |
| A8  | major    | Fold control visibility follows the viewport; table roles missing                                                                                           | Accepted. Same resolution as F3 and F5                                                                                                                                                                                                                                                                                                                       |
| A9  | major    | Containment creates containing blocks for fixed descendants                                                                                                 | Accepted. Containers only on dedicated wrappers; containment flow test (5.4, 11.5, risk 2)                                                                                                                                                                                                                                                                   |
| A10 | major    | Native `hidden` needs protection                                                                                                                            | Accepted. Same resolution as F8                                                                                                                                                                                                                                                                                                                              |
| A11 | major    | `aria-busy` does not replace the skeleton contract                                                                                                          | Accepted. Same resolution as F10                                                                                                                                                                                                                                                                                                                             |
| A12 | major    | Selectors cannot type boolean and free-text attributes                                                                                                      | Accepted. Typed list in `bin/vocabulary.mjs`; element context and list checks (section 10)                                                                                                                                                                                                                                                                   |
| A13 | major    | `td > details` is ambiguous                                                                                                                                 | Accepted. `details[data-fold]` (7.12)                                                                                                                                                                                                                                                                                                                        |
| A14 | major    | Verification files, configs and reports have no owner; overlays unit too large                                                                              | Accepted. Files named per unit; disclosure and overlays split into U5 and U6 (section 12)                                                                                                                                                                                                                                                                    |
| A15 | major    | Baseline lacks components; remote fonts make geometry unstable                                                                                              | Accepted. 1.x fixture page; blocked remote requests; font readiness; per-engine baselines (11.2, 11.3)                                                                                                                                                                                                                                                       |
| A16 | major    | Plan drops the 1.x page CSS scope rule for the wrong reason                                                                                                 | Accepted. Draft 1 was wrong: the rule limits reach, not priority. Kept in 5.8 and in the skill                                                                                                                                                                                                                                                               |
| A17 | minor    | Search markup incomplete; icon mode changes the example                                                                                                     | Accepted. Same resolution as F6                                                                                                                                                                                                                                                                                                                              |
| A18 | minor    | `accent-color` justification inaccurate                                                                                                                     | Accepted. D9 now rests on parity with the 1.x drawn controls; 5.6 row uses the guide data                                                                                                                                                                                                                                                                    |
| A19 | minor    | `data-gap` and `data-shrink` encode presentation; space scale unspecified                                                                                   | Accepted. Both removed; space token table in 5.2                                                                                                                                                                                                                                                                                                             |
| A20 | minor    | Inventory statements inaccurate                                                                                                                             | Accepted. Section 4 corrected: 1,960 lines; 525 elements with a class; 14 nouns plus 1 utility; inline style contents; protected states                                                                                                                                                                                                                      |

Opus found three more errors in draft 2 during the final source check, before
the commit. The tooltip look now follows the 16 raised tips, not the 3 inverse
tips. The `hidden-*` mapping now covers all 11 generated classes. The support
table now uses the guide data and Baseline dates, not remembered version
numbers.

### Round 2

Fable and codex astra reviewed draft 2 (commit `935578b`) with a narrower brief.
The brief asked for three checks. First, the plan body does what each round-1
resolution says. Second, the draft-2 changes have no new defects. Third, nothing
stops U0 or U1. The brief asked for blocker and major findings only. Fable
reported 8 major findings (F17 to F24). Astra reported 3 major findings (A21 to
A23). Neither reported a blocker. Opus checked each claim against the source
before the resolution.

| ID  | Severity | Finding                                                                                                                          | Resolution                                                                                                                                                                                                                                                                                                                       |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F17 | major    | `--gap` inherits, so a nested primitive takes the gap of its parent                                                              | Partly. The finding is right. The fix differs: each primitive declares its own default at zero specificity, and a component sets `--gap` on the primitive itself (7.15). Nested-gap flow added (11.5, U3)                                                                                                                        |
| F18 | major    | The panel rule `:where([popover]:not([popover="manual"]))` also matches the drawer, and its closed state hides the docked drawer | Accepted. The panel selector excludes `.shell > :is(nav, aside)` (7.9, section 6)                                                                                                                                                                                                                                                |
| F19 | major    | Containment on `card` contradicts the flow test that a card in a shrink-to-fit flex item keeps its width                         | Accepted. The table region is the only container (5.4, 5.6, 11.5, risk 2)                                                                                                                                                                                                                                                        |
| F20 | major    | Page CSS without a layer beats the kit `[hidden]` rule                                                                           | Accepted. Every `display: none` in `alloy.utilities` is `!important` (5.1). 1.x has no `[hidden]` rule, so this is change 10 in section 9. Hidden flow extended (11.5)                                                                                                                                                           |
| F21 | major    | The build during the conversion is unspecified: which entry builds, and what happens to unconverted 1.x partials                 | Accepted. Four build steps in 5.7; U0 keeps copies of the 1.x `dist/` files for the baseline                                                                                                                                                                                                                                     |
| F22 | major    | The tone table has no values; the U1 census needs controls that exist only after U4                                              | Accepted. Literal tone table from the 1.x example (5.2). `warning` removed, because 1.x has no source for it. U1 census covers token pairs and tones; U4 adds focus ring and checked state (11.6, section 12)                                                                                                                    |
| F23 | major    | U0 cannot write 2.0 locators, and the source for the floor rows is unnamed                                                       | Accepted. U0 writes the key, the 1.x locator and the owner unit; each unit adds its 2.0 locator and an optional `pseudo` field (11.3). Floor rows come from `@mdn/browser-compat-data`; bundled engines from `CSS.supports()` (5.6)                                                                                              |
| F24 | major    | "The button directly before the search" is not a selector, and the close button has no hook                                      | Accepted. `button[data-show="focus"]` directly before the shell header `search`, as `.close-fullscreen` in 1.x (`_show-on-parent.scss:27-38`). Vocabulary, search flow and checker rule updated (5.5, 7.13, 11.5, section 10)                                                                                                    |
| A21 | major    | The closed-state rule `aside[popover]:not(:popover-open)` hides the docked drawer                                                | Accepted. The drawer restates its closed state only below 993px, as 1.x does (`_drawer.scss:34`, `:65-66`). Drawer flow extended (5.1, 5.4, 7.9, 11.5)                                                                                                                                                                           |
| A22 | major    | `card` and `stats` stay query containers; Safari 17.5 makes a container the containing block for fixed descendants               | Accepted. Same resolution as F19. The Safari claim was not checked, because the fix removes the cause                                                                                                                                                                                                                            |
| A23 | major    | The link tooltip risk has no pass rule and no fallback                                                                           | Partly. The finding is right. The fix differs: astra asked to keep the 1.x `aria-hidden` tip child for links. Instead, `@supports not (content: "" / "")` removes the tip from links, and the `aria-label` still names each link (7.2, change 11). The tooltip flow asserts the accessibility snapshot in each engine (11.5, U6) |

During the round-2 source check, Opus found one more error. Draft 2 cited
`_drawer.scss:63-67` for a closed-state rule without a width condition. That
rule sits inside the 1.x `max-width: 992px` query. Section 5.1 now gives the
correct citation.

### Unchecked reviewer claims

Two statements in this log rest on the reviewers' sources and not on a check by
Opus: Firefox 128 for the alt-text form of `content` (A7, A23), and WebKit bug
277122 with its fix after Safari 17.5 (A9, A22). U0 confirmed the first from
`@mdn/browser-compat-data` 8.1.11. The second needs no action, because the table
region is now the only container and the containment flow covers it.
