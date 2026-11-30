# Plan: convert Alloy CSS to semantic CSS

Status: draft 1, written by Opus. Fable and codex astra review this draft. Section 15 records their findings and the resolution of each finding.

Source: `https://github.com/alloyhtml/css` at commit `58eb5c16c478c5dad3c4c4773823e13a158cb2f9` (version 1.3.0, MIT, author Fandy Pradana). A read-only clone is in `/tmp/alloy-src/repo`.

House references: `/Users/srdjans/Code/_skills/skills/web-app-designer/SKILL.md` and `references/css-architecture.md` in the same directory. The `modern-web-guidance` guides `css`, `checkbox`, `switch`, `brand-consistent-forms`, `interest-triggered-tooltips`, `viewport-aware-dropdowns`, `accordion`, `branded-select-styling`, `dark-mode` and `size-aware-styling` supplied the browser support data in section 5.6.

## 1. Summary

Alloy CSS 1.3.0 is a utility-first kit. Its 2,937 classes mostly describe CSS values, for example `padding-20`, `flex-items-center` and `bg-red-light-1`. Its interactive parts already use the platform: `<dialog>`, `popover`, `<details name>`, radio inputs and `:has()`. These parts convert with little effort.

The converted kit keys styles on meaning. A selector names an element, a native state, an ARIA state, a component noun, or a value from a closed `data-*` vocabulary. No class or attribute names a CSS value. The plan replaces about 2,937 classes with 15 component nouns and 1 utility class (section 5.5). Every `data-*` attribute takes values from a closed list, and the checker enforces that list.

The work has ten units (section 12). Opus does the import, the baseline and the final verification. Sonnet subagents do the conversion units. A Playwright parity suite compares the converted example page with a baseline from 1.3.0. The suite also checks behavior with JavaScript off, in three browser engines.

## 2. Definition of semantic CSS in this project

A style rule selects an element by what the element is or by what state it is in. A style rule never selects an element by how it must look. The hook ladder below gives the order of preference. A rule uses the highest rung that can carry the meaning.

1. An HTML element: `button`, `table`, `dialog`, `menu`, `search`, `small`, `time`, `data`, `meter`.
2. A native attribute or state: `[popover]`, `[open]`, `:checked`, `:disabled`, `:user-invalid`, `[hidden]`.
3. An ARIA role or state: `[aria-current="page"]`, `[aria-invalid="true"]`, `[aria-busy="true"]`, `[role="switch"]`, `[role="status"]`.
4. A component class: one noun for a thing that has no element or role, for example `card` or `badge`.
5. A `data-*` attribute from a closed vocabulary: variants, sizes, tones, placements and visibility rules.

The kit forbids three things. It forbids a class or attribute value that names a CSS property or value. It forbids BEM-style modifier classes, because a class list can hold two conflicting modifiers at the same time. It forbids an inline `style` attribute that sets anything other than a custom property.

A structural selector (for example `td > details`) is permitted only when that structure has one meaning in the kit. When a structure can have two meanings, the kit uses an explicit hook from rungs 4 or 5.

## 3. Decisions

Each decision has options and one recommendation. The plan uses the recommended option until the user decides otherwise.

**D1. Hook vocabulary.** Option A: the five-rung hook ladder in section 2, with component nouns as classes and variants as `data-*` values (recommended). Option B: no classes at all, with `data-ui="card"` attributes for components. Option C: semantic class names with BEM-lite modifiers, as in the house `css-architecture.md` (`.button--primary`). Reason for A: option B renames classes and gains nothing. Option C allows `button--primary button--danger` together, and the `css` guide says to avoid BEM. A `data-variant` attribute holds one value, so a conflict cannot occur.

**D2. Repository and history.** Option A: fetch upstream into `/Users/srdjans/Code/alloy-sem` with full history at commit `58eb5c1`, keep the MIT notice, and add an `upstream` remote (recommended). Option B: copy a snapshot without history. Reason for A: history keeps attribution and lets the fork take upstream fixes.

**D3. Release identity.** Option A: a breaking major version (2.0.0) under a package name that the user chooses, with no 1.x compatibility file (recommended). Option B: ship the 1.x utilities as an optional `alloy-compat.css`. Option C: publish as `@alloyhtml/css`, which needs the upstream maintainer's agreement. Reason for A: 1.x stays on npm and on the CDN for users who do not migrate. A compatibility file doubles the maintenance work. Until the user decides, the working name is `alloy-sem` and nothing is published.

**D4. Build tool.** Option A: keep Sass and migrate `@import` to `@use` and `@forward` (recommended). Option B: plain CSS with Lightning CSS. Option C: plain CSS with concatenation only. Reason for A: Sass is already the one build dependency, and it already passes `@layer`, `@container` and `@starting-style` through. Dart Sass deprecates `@import`, so the migration is necessary in any case.

**D5. Responsive strategy.** Option A: intrinsic layouts first, container queries for components, and viewport media queries only for the app shell (recommended). Option B: keep viewport breakpoints but write them mobile-first. Option C: keep the 1.x `max-width` breakpoints. Reason for A: 1,753 of the 2,937 classes exist only to repeat a utility per breakpoint. Intrinsic layouts remove that need. Container queries let a component adapt in a sidebar and in a full-width column.

**D6. Token values and themes.** Option A: keep every 1.x palette value and both theme files, and add a semantic tier and a tone tier on top (recommended). Option B: convert the palette to OKLCH and move themes to `light-dark()`. Reason for A: the conversion is about selectors, not colour science. Unchanged values let the parity suite compare colours exactly. `light-dark()` holds two schemes only, and Alloy ships two dark themes.

**D7. Text styles.** Option A: map typography utilities onto text-level elements (`small`, `strong`, `b`, `time`, `data`, `code`, `kbd`) and onto component context (recommended). Option B: keep a small set of text classes, for example `.muted` and `.numeric`. Reason for A: the example page uses `text-nowrap` 63 times and `text-muted` 65 times. Most of these mark dates, amounts and side notes, which HTML already names.

**D8. Tooltip.** Option A: a CSS-only tooltip on `[data-tooltip]` that shows the element's `aria-label` through `content: attr(aria-label)` (recommended). Option B: native `interestfor` with `popover="hint"`. Option C: keep the `.tip` child element. Reason for A: option B works only in Chrome and Edge 149 and later, and needs a JavaScript polyfill elsewhere. Alloy has a no-JavaScript rule. Option A removes the duplicated text that option C needs.

**D9. Checkbox, radio and switch.** Option A: style the native input with `appearance: none` and a mask icon, and mark a switch with `role="switch"` (recommended). Option B: `accent-color` only. Option C: keep the hidden input and the `<i>` drawing element. Reason for A: per the guide data, Safari supports `accent-color` from 26.2 only, below the Safari 17.5 floor. Option C keeps a non-semantic element in every control.

**D10. Checker.** Option A: derive the allowed classes and `data-*` values from the attribute selectors in `dist/alloy.css`, add markup rules, and print a 2.0 replacement hint for each 1.x class (recommended). Option B: keep a separate hand-written vocabulary file. Option C: remove the checker. Reason for A: the stylesheet stays the single source of the vocabulary, as it is in 1.x for classes.

**D11. Migration tooling.** Option A: a migration guide plus the checker hints, and no codemod (recommended). Option B: a codemod for mechanical renames. Reason for A: most 1.x markup needs a human or agent decision about meaning, for example which tone a red pill has. A codemod handles only the easy part.

## 4. Alloy 1.3.0 today (measured)

These numbers come from the source clone and from `dist/` at commit `58eb5c1`.

`dist/alloy.css` is 214,905 bytes. The minified file is 167,840 bytes. The stylesheet defines 2,937 classes, and 1,753 of these have a breakpoint suffix. The largest families are margin and padding, `border-*`, `text-*` and `bg-*`, `width-*`, `flex-gutter-*` and `flex-gap-*`, and the `hover-*` and `active-*` variants.

The source has 35 SCSS partials in `scss/core`, 2,772 lines in total. The order in `_core.scss` is the cascade contract: foundations, then components, then utilities, then `hidden`. Components weigh one class or zero (`:where`), so any utility overrides them.

The example page `example.html` has 525 elements with 2,242 class tokens, which is about 4.3 classes per element, from 210 distinct classes. It has 14 inline `style` attributes. The most used classes are `text-primary` (104), `flex` (76), `flex-items-center` (75), `text-body-3` (68), `font-weight-600` (67), `material-icons` (66), `text-muted` (65), `text-nowrap` (63), `text-body-2` (61), `border-subtle` (55) and `a` (49).

The example uses palette hues for meaning only: red, green, blue and primary. It uses no decorative hue. Its ARIA attributes are `aria-hidden` (88), `aria-label` (39), `aria-labelledby` (4), `aria-current` (2) and `aria-disabled` (1).

The kit also ships `bin/check.mjs`, a linter that reports classes that are not in `dist/alloy.css`, with node tests in `test/check.test.mjs`. The AI skill is `ai/alloy-css/SKILL.md` (8 rules) and `ai/alloy-css/reference.md` (1,510 lines).

## 5. Target architecture

### 5.1 Cascade layers

The kit declares its layer order once, inside one outer layer:

```css
@layer alloy.reset, alloy.tokens, alloy.base, alloy.layout, alloy.components, alloy.utilities;
```

Page CSS that has no layer always wins over every Alloy rule. This replaces the 1.x rule "page CSS starts every selector at a data attribute". That rule was a specificity device to beat utilities, and it is no longer necessary.

Inside a layer, a selector competes only on meaningful signals. A rule wraps incidental parts in `:where()`. A state rule excludes what it does not apply to with `:not()`, for example `button:hover:not(:disabled)`, so that rule order cannot break it.

The reset does not put `margin` and `padding` on `*`. The `css` guide forbids global resets, because an outer-context rule on `*` overrides a web component's `:host` styles. The reset lists element types instead. The reset keeps `box-sizing: border-box` on `*, ::before, ::after`, because nearly every component depends on it. Section 13 records this exception.

### 5.2 Tokens

Tokens have three tiers. All existing 1.x token names stay unchanged, because brand overrides and page CSS use them.

1. Primitive tokens: the palette `--color-{hue}-{step}` (HSL values unchanged, per D6), a space scale `--space-1` to `--space-8` from the 1.x pixel sizes, radii, shadows, font sizes, font families and control heights.
2. Semantic tokens: the existing `--color-bg-*`, `--color-border-*`, `--color-text-*`, `--color-link`, `--color-link-hover` and `--color-focus-ring`. The new tone tier is also here.
3. Component tokens: the existing `--field-*`, `--control-radius`, `--button-radius`, `--choice-picked`, `--switch-off`, `--skeleton-color`, `--drawer-*`, `--dialog-width`, `--fullscreen-padding` and `--shell-top`. New components add their own tokens, for example `--card-padding`.

The tone tier gives each meaning three values: a background, a foreground and a border. The six tones are `accent`, `info`, `success`, `warning`, `danger` and `neutral`. The `[data-tone]` attribute sets `--tone-bg`, `--tone-fg` and `--tone-border` from its tone's tokens. Each component that supports a tone reads those three tokens. A plain element with `data-tone` reads only `--tone-fg` as its text colour.

The tone tokens use the dark-theme role variables when a theme defines them, as 1.x tabs already do. For example, `--tone-fg` for `danger` is `var(--ink-red-dark-1, var(--color-red-dark-1))`. U1 takes the exact steps for each tone from the Pill section in `reference.md` and from the example. The contrast census in section 11 confirms them.

### 5.3 Selector rules

Base styles select elements at zero extra weight. Components select one class, one element with an attribute, or one role. A variant adds one attribute. A state adds one pseudo-class or ARIA attribute. Nothing uses `!important`, with one exception: the skeleton state (section 8).

Hover rules go inside `@media (hover: hover) and (pointer: fine)`. Focus rings use `:focus-visible` and `--color-focus-ring` everywhere. Interactive targets keep the 1.x heights: 40px with a mouse and 48px with a coarse pointer. A control inside a `header` keeps the mouse height.

Properties use logical names where a right-to-left layout must flip them, for example `margin-inline-start`. Anchor positions use logical keywords only, for example `block-end span-inline-end`. The `viewport-aware-dropdowns` guide forbids a mix of physical and logical keywords.

### 5.4 Responsive strategy

Per D5, layout primitives wrap and resize intrinsically. An auto-fit grid and a wrapping cluster need no breakpoint. Components that change shape, for example a table that stacks into cards, use container queries. Viewport media queries remain for the app shell only: drawer docking at 993px and the menu bottom sheet at 768px and below.

The 1.x breakpoints were desktop-first (`max-width`). The new viewport queries are mobile-first (`min-width`), so the base rule is the phone layout. The breakpoint values stay: 576, 768, 992 and 1200 pixels.

A container query needs a query container. The `card`, `shell > main` and the table scroll region set `container-type: inline-size`. Section 13 records the sizing risk of containment.

### 5.5 Vocabulary

The table lists every component class. The checker allows these classes, the Material Icons classes and the user's `--allow` list. It allows no other class.

| Class | Element | Meaning | Replaces (1.x) |
| --- | --- | --- | --- |
| `shell` | `div` or `body` | App frame: `header`, drawer, `main` | app layout compositions, `--shell-top` |
| `center` | any | Centred column with a maximum width | `container-1320`, `container-960` |
| `stack` | any | Vertical flow with a gap | `flex flex-column flex-gap-*` |
| `cluster` | any | Wrapping row, centred items, with a gap | `flex flex-items-center flex-gap-*` |
| `grid` | any | Auto-fit columns with a minimum width | `width-50 width-100-md`, gutter rows |
| `card` | `section`, `article`, `div` | Raised surface with padding | `bg-raised border border-subtle rounded-12 padding-20` |
| `badge` | `span` | Short status label with a tone | the pill composition |
| `avatar` | `img`, `span` | Round picture or initials | `size-32px circle bg-*` |
| `callout` | `aside`, `div` | Notice inside the page, with a tone | the banner composition |
| `stats` | `dl` | Group of stat cards | the stat composition |
| `tabs` | `div` | Radio tabs with panels | `tabs`, `tab`, `panel` |
| `toggle` | `label`, area | Shows parts by a checkbox state | `toggle` |
| `choices` | `fieldset` | Radio options shown as chips | `choice` on each label |
| `float-label` | `div`, `p` | Field with a label inside it | `float-label` |
| `visually-hidden` | any | Hidden on screen, read by assistive tech | `visually-hidden` |

The `data-*` vocabulary is closed. The checker rejects any other value.

| Attribute | Values | Used on |
| --- | --- | --- |
| `data-variant` | `primary`, `ghost`, `danger` | button, link as button (the default is secondary) |
| `data-variant` | `stroke` | checkbox, radio (the default is fill) |
| `data-variant` | `bare` | input, select, textarea |
| `data-variant` | list of `striped`, `bordered`, `hover`, `plain` | table (the `~=` selector reads a list) |
| `data-size` | `sm`, `lg` | button, input, select, textarea, `choices`, table (`sm` is compact) |
| `data-tone` | `accent`, `info`, `success`, `warning`, `danger`, `neutral` | `badge`, `callout`, `avatar`, `small`, any text |
| `data-placement` | `up`, `end` | tooltip (the default is down); menu, dialog and drawer (`end` only) |
| `data-tooltip` | boolean | a button or link that has an `aria-label` |
| `data-show` | `open`, `closed`, `on`, `off`, `on-narrow`, `hover`, `focus` | a part inside `summary`, `toggle` or a row |
| `data-hide` | list of `xs`, `sm`, `md`, `lg`, `xs-up`, `sm-up`, `md-up`, `lg-up`, `print`, `screen` | any element |
| `data-gap` | `0` to `6` (steps of the space scale) | `stack`, `cluster`, `grid` |
| `data-width` | `narrow` | `center` (the default is 1320px, narrow is 960px) |
| `data-stack` | boolean | table: rows become cards in a narrow container |
| `data-label` | free text | table cell: the label of a stacked cell (kept from 1.x) |
| `data-shrink` | boolean | `th`: the column takes the width of its content |

### 5.6 Browser support floor

The 1.x floor stays: Chrome and Edge 123, Firefox 125 and Safari 17.5. A feature above the floor is progressive: without it, the page still works and looks correct. The data below comes from the retrieved guides unless a row says "confirm".

| Feature | Support data | Use in 2.0 |
| --- | --- | --- |
| Popover | Chrome 116, Firefox 125, Safari 17 | menu, drawer, toast |
| Anchor positioning | Limited; the guide lists no Firefox support | menu, gated by `@supports` with a bottom-sheet fallback |
| `interestfor`, `popover="hint"` | Chrome and Edge only | not used (D8) |
| `switch` attribute | Safari 17.4 only | matched when present, styled as `role="switch"` |
| `accent-color` | Chrome 93, Firefox 92, Safari 26.2 | not relied on (D9) |
| `appearance: base-select` | Chrome 135, Safari 27, no Firefox | optional enhancement under `@supports` |
| Exclusive `details` | Chrome 120, Firefox 130, Safari 17.2 | accordion (already used in 1.x) |
| Invoker commands | Chrome 135, Firefox 144, Safari 26.2 | dialog open and close (already used in 1.x) |
| Container size queries | Widely available | components |
| CSS masks | Widely available | checkbox and radio icons |
| `transition-behavior` | Chrome 117, Firefox 129, Safari 17.4 | overlay transitions (already used in 1.x) |
| `@layer`, `:has()`, `<search>` | confirm in U0 against current data | layers, state styles, search |
| `content: attr() / ""` alt text | confirm in U0 | tooltip text hidden from assistive tech |

### 5.7 Build

Per D4, Sass stays. U1 moves the partials to `@use` and `@forward`. The build keeps its three outputs: `alloy.css`, `themes/dark.css` and `themes/midnight.css`, each in an expanded and a minified file. The `$colors` map loop still writes the palette tokens. The tabs loop still writes 12 panel rules. All utility loops go away.

## 6. Mapping from 1.x files to 2.0

The "Unit" column names the unit that converts the file and deletes the 1.x file. Section 12 defines the units.

| 1.x file | 2.0 replacement | Unit |
| --- | --- | --- |
| `_tokens.scss`, `_variable.scss`, `_mixin.scss` | `alloy.tokens` layer: three tiers and the tone tier; mixins move to `@use` modules | U1 |
| `_reset.scss` | `alloy.reset` (element list, no `*` margin reset) and `alloy.base` (body, focus ring) | U1 |
| `_typography-component.scss` | `alloy.base`: headings, lists, `pre`, `code`, `hr`; links get the link colour by default; `ul[role="list"]` and `ol[role="list"]` drop bullets (replaces `.ul-unstyled`) | U1 |
| `_typography-utility.scss` | Text-level elements (D7): `small` is muted, `b` and `strong` are 600, `time` and `data` are tabular and do not wrap; heading sizes come from component context; `.h1` to `.h6` go away | U1 |
| `_text-color.scss`, `_background-color.scss`, `_border.scss` | Component rules and `data-tone`; no classes | U1, U5 |
| `_scroll-locked.scss` | Unchanged in `alloy.base` (`html:has(dialog:modal)`) | U1 |
| `_container.scss` | `center` with `data-width="narrow"` | U2 |
| `_flex.scss` | `stack`, `cluster`, `grid` with `data-gap` | U2 |
| `_spacing.scss`, `_size.scss`, `_border-radius.scss`, `_shadow.scss`, `_opacity.scss` | Component rules and tokens; no classes | U2 to U5 |
| `_positioning.scss` | Component rules (sticky header, sticky table head); no classes | U2, U5 |
| `_overflow.scss` | Table scroll region and drawer own their overflow; `scrollbar-width: thin` is on those parts by default | U2, U5 |
| `_hidden.scss` | Native `hidden` attribute; `data-hide` for viewport and print; `visually-hidden` stays | U2 |
| `_scroll-snap.scss` | Removed; page CSS sets snap where a page needs it | U2 |
| `_animate.scss` | Removed; components animate themselves with `@starting-style` (section 8) | U2 |
| `_background-image.scss` | Removed; the 1.x pattern positions a `div` behind content, and a `card` with a component token `--card-image` replaces it | U5 |
| `_button.scss` | `button`, `input[type=submit\|button\|reset]`, `a[data-variant]`; `data-variant`, `data-size` | U3 |
| `_form.scss` | `input`, `select`, `textarea` by element; states by `:user-invalid`, `[aria-invalid]`, `:disabled`, `:read-only`; native checkbox, radio and switch (D9); `small[data-tone="danger"]` replaces `.error-message`; `float-label` stays | U3 |
| `_choice.scss` | `fieldset.choices > label` | U3 |
| `_details.scss` | `summary` draws its own chevron with a mask; `data-show="open\|closed"` replaces `.show-when-open` and `.show-when-closed`; `.rotate-when-open` goes away | U4 |
| `_dialog.scss` | `dialog` by element; `data-placement="end"` replaces `.dialog-end` | U4 |
| `_drawer.scss` | `nav[popover]` and `aside[popover]`; `data-placement="end"` replaces `.drawer-end` | U4 |
| `_menu.scss` | `[popover]` is an anchored panel by default; `menu[popover]` adds list item styles; `@supports` fallback (section 9) | U4 |
| `_toast.scss` | `[popover][role="status"]` and `[popover][role="alert"]` | U4 |
| `_tooltip.scss` | `[data-tooltip][aria-label]` with `::after` text (D8) | U4 |
| `_toggle.scss` | `toggle` with `data-show="on\|off\|on-narrow"` | U4 |
| `_tabs.scss` | `tabs` with a `[role="radiogroup"]` row and `section` panels | U4 |
| `_show-on-parent.scss` | `data-show="hover\|focus"`; `search` replaces `.fullscreen-on-focus-sm`, `.close-fullscreen` and `.icon-until-focus-sm` | U4 |
| `_table.scss` | `table` by element; `data-variant`, `data-size`, `data-stack`, `data-shrink`; `td > details` folds a stacked row; `[role="region"][tabindex]:has(> table)` scrolls | U5 |
| `_skeleton.scss` | `[aria-busy="true"]` region (section 8) | U5 |
| `themes/dark.scss`, `themes/midnight.scss`, `themes/_dark-extras.scss` | Token swaps in `alloy.tokens`, with the same `--tint-*`, `--tint-border-*` and `--ink-*` roles | U1 |

## 7. Component specifications

Each example shows 1.x markup first and 2.0 markup second. Classes that only repeat a default are omitted from the 1.x side for brevity.

### 7.1 Buttons

```html
<!-- 1.x -->
<button class="button bg-primary-1 border-primary-1 text-white hover-bg-primary-2 hover-border-primary-2 active-bg-primary-3 active-border-primary-3">Save</button>
<!-- 2.0 -->
<button data-variant="primary">Save</button>
```

A bare `button` has the secondary look: raised background, strong border, primary text. The primary variant takes the brand fill and its hover and active steps. The `ghost` variant has no fill and no border. The `danger` variant uses the danger tone fill. A link that acts as a button carries a `data-variant`, because a bare link must look like a link.

The plan does not use `:default` to make the default button of a form primary. A row action form with one "Delete" button would then turn primary, which is the wrong signal.

### 7.2 Icon button with a tooltip

```html
<!-- 1.x -->
<button type="button" class="tooltip tooltip-up inline-flex flex-items-center flex-justify-center size-32px rounded-8 bg-transparent border-transparent text-muted cursor-pointer hover-bg-surface hover-text-primary" aria-label="Archive">
  <i class="material-icons" aria-hidden="true">archive</i>
  <span class="tip bg-inverse text-inverse text-body-3 padding-x-8 padding-y-4 rounded-4" aria-hidden="true">Archive</span>
</button>
<!-- 2.0 -->
<button type="button" data-variant="ghost" data-tooltip data-placement="up" aria-label="Archive">
  <i class="material-icons" aria-hidden="true">archive</i>
</button>
```

A button with an `aria-label` and one icon child is square. The tooltip shows on hover (hover devices only) and on `:focus-visible`. The text comes from `content: attr(aria-label)`, so markup does not repeat it. The rule declares `content: attr(aria-label)` first and `content: attr(aria-label) / ""` second. A browser that parses the alt-text form hides the generated text from assistive technology. The accessible name already comes from `aria-label`.

### 7.3 Form field and error

```html
<!-- 1.x -->
<label class="block text-body-3 font-weight-600 text-primary margin-bottom-4" for="email">Email</label>
<input class="field" id="email" type="email" aria-invalid="true" aria-describedby="email-error">
<span class="error-message" id="email-error">Enter a valid email</span>
<!-- 2.0 -->
<label for="email">Email</label>
<input id="email" type="email" aria-invalid="true" aria-describedby="email-error">
<small id="email-error" data-tone="danger">Enter a valid email</small>
```

Text inputs, `select` and `textarea` get the field look by element. The selector excludes the input types that are not text fields: checkbox, radio, range, color, file, submit, button, reset, image and hidden. A `label` that is not around a checkbox or radio is a block label. Inside a `form`, a `small` after a control is a block line.

### 7.4 Checkbox, radio and switch

```html
<!-- 1.x -->
<label class="check-fill"><input type="checkbox"><i></i> Remember me</label>
<label class="switch"><input type="checkbox"><i></i> Email alerts</label>
<!-- 2.0 -->
<label><input type="checkbox"> Remember me</label>
<label><input type="checkbox" role="switch"> Email alerts</label>
```

The input has `appearance: none` and draws its box with `::before` and a mask icon, as the `checkbox` guide shows. The selector `input[type="checkbox"]:is([role="switch"], [switch])` draws a switch. The rule covers `:checked`, `:indeterminate`, `:disabled`, `:focus-visible` and `@media (forced-colors: active)`. The label is the 44px hit area.

### 7.5 Choices

```html
<!-- 2.0 -->
<fieldset class="choices">
  <legend>Size</legend>
  <label><input type="radio" name="size" value="m" checked> M</label>
  <label><input type="radio" name="size" value="l"> L</label>
</fieldset>
```

The radio stays in the page, unseen, as in 1.x. The picked label reads `--choice-picked`.

### 7.6 Badge, callout and tone

```html
<!-- 1.x -->
<span class="inline-flex flex-items-center text-nowrap height-24px padding-x-8 rounded-8 text-body-2 font-weight-500 bg-red-light-1 text-red-dark-1 border border-red-light-3">Overdue</span>
<!-- 2.0 -->
<span class="badge" data-tone="danger">Overdue</span>
```

The server template maps a domain status (overdue) to a tone (danger). The kit knows tones only.

### 7.7 Card and stats

```html
<!-- 2.0 -->
<section class="card">
  <h2>Top clients</h2>
  ...
</section>

<dl class="stats">
  <div><dt>Outstanding</dt><dd><data value="48200">$48,200</data></dd></div>
  <div><dt>Overdue</dt><dd><data value="9450">$9,450</data> <small data-tone="danger">3 invoices</small></dd></div>
</dl>
```

A heading inside a `card` takes the card title size. Each `div` in `dl.stats` is a stat card. A `dl` that groups each `dt` and `dd` pair in a `div` is valid HTML.

### 7.8 Share bars

```html
<!-- 1.x -->
<div class="rounded-4 bg-sunken"><div class="padding-y-2 rounded-4 bg-primary-1" style="width: 67%"></div></div>
<!-- 2.0 -->
<meter min="0" max="14200" value="9450">$9,450</meter>
```

The `meter` element replaces three inline widths in the example. U3 styles its bar and its value with the vendor pseudo-elements.

### 7.9 Shell, drawer and menu

```html
<!-- 2.0 -->
<div class="shell">
  <header>...<button type="button" popovertarget="nav" aria-label="Menu" data-hide="md-up">...</button></header>
  <nav id="nav" popover aria-label="Main">
    <ul role="list"><li><a href="/invoices" aria-current="page">Invoices</a></li>...</ul>
  </nav>
  <main>...</main>
</div>

<button type="button" popovertarget="sort">Sort</button>
<menu id="sort" popover>
  <li><a href="?sort=date">Date</a></li>
  <li><a href="?sort=amount">Amount</a></li>
</menu>
```

A `nav` or `aside` with `popover` is a drawer. It docks beside `main` at 993px and wider. Below that width it is a slide-in panel. A `menu` with `popover` is an anchored list. The `menu` element exposes the `list` role, not the ARIA `menu` role, so the markup makes no keyboard promise that the kit cannot keep. A popover of another element (for example a filter `form`) gets the anchored panel look without list item styles.

A navigation link with `aria-current="page"` shows the current page. This replaces the 1.x practice of a server swapping utility classes for the current item.

### 7.10 Tabs

```html
<!-- 2.0 -->
<div class="tabs">
  <div role="radiogroup" aria-label="Invoices">
    <label><input type="radio" name="tab" checked> All</label>
    <label><input type="radio" name="tab"> Overdue</label>
  </div>
  <section>...</section>
  <section>...</section>
</div>
```

The mechanism is the 1.x one: panel n shows while radio n is checked, for up to 12 tabs. The radios keep their native semantics and arrow-key behavior. The plan does not use `role="tablist"`, because the radios cannot keep the tab keyboard contract without script.

### 7.11 Toggle and bulk bar

```html
<!-- 2.0 -->
<form class="toggle">
  <div role="status"><div class="cluster" data-show="on">... bulk actions ...</div></div>
  <table>... <input type="checkbox" name="ids" value="1" aria-label="Select INV-001"> ...</table>
</form>
```

### 7.12 Table

```html
<!-- 2.0 -->
<div role="region" aria-labelledby="inv-caption" tabindex="0">
  <table data-stack data-variant="hover">
    <caption id="inv-caption">Invoices</caption>
    <thead><tr><th data-shrink><input type="checkbox" aria-label="Select all"></th><th>Client</th><th>Due</th><th>Amount</th></tr></thead>
    <tbody><tr>
      <td><input type="checkbox" aria-label="Select INV-001"></td>
      <td data-label="Client">Lumen Architects</td>
      <td data-label="Due"><time datetime="2026-11-02">Nov 2</time></td>
      <td data-label="Amount"><data value="14200">$14,200</data></td>
    </tr></tbody>
  </table>
</div>
```

The region is the accessible scroll container and the query container. A `table[data-stack]` turns rows into cards when the region is narrower than 768px. The 1.x rule did this at a viewport width of 768px or less. U5 keeps the 1.x table roles in stacked mode, because Safari can drop table semantics when the display changes.

### 7.13 Search

```html
<!-- 2.0 -->
<header>
  <search>
    <form action="/invoices"><input type="search" name="q" aria-label="Search invoices" placeholder="Search"></form>
  </search>
</header>
```

In a `header`, below 769px, `search` shows as an icon until it has focus. While it has focus, it fills the screen. The close control is a button before the `search` element. When it gets focus, the focus leaves the search, so the search closes, as in 1.x.

### 7.14 Accordion

```html
<!-- 2.0 -->
<details name="faq"><summary>How do refunds work?</summary><p>...</p></details>
```

The `summary` draws its chevron with a mask, and the chevron turns while the element is open. Content that differs between the open and closed states uses `data-show="open"` and `data-show="closed"`.

### 7.15 Layout primitives

```html
<!-- 1.x -->
<div class="flex flex-column flex-gap-16">...</div>
<div class="flex flex-items-center flex-gap-8">...</div>
<!-- 2.0 -->
<div class="stack" data-gap="4">...</div>
<div class="cluster" data-gap="2">...</div>
```

Spacing between siblings belongs to a layout primitive. Spacing inside a component belongs to the component. Other one-off spacing goes in page CSS.

## 8. What does not convert, and why

Some 1.x features have no semantic replacement. The kit keeps a small residue or removes the feature.

`visually-hidden` stays a class. No element or attribute means "hidden on screen but read by assistive technology".

Viewport visibility stays as `data-hide`. Visibility at a viewport width is presentation, and the shell drawer button needs it. The attribute replaces 10 `hidden-*` classes.

The skeleton state keeps `!important`. A loading region (`[aria-busy="true"]`) must hide text and colours from all page styles, and page CSS without a layer wins over Alloy layers. An important declaration in a layer beats page styles. This is the only `!important` in the kit, and the source states the reason.

One-off sizes go to page CSS or to a component token. The example's 14 inline styles hold widths (480px, 340px, 320px, 112px, 88px, 40px, 32px), offsets and a padding token. U6 moves each one into a component rule or a component token. The kit gives no general size classes.

Entrance animations go away. Dialogs, popovers, menus, drawers and toasts animate themselves with `@starting-style` and keep the reduced-motion rules. A page that needs another entrance writes it in page CSS.

Scroll snap utilities go away. The example does not use them.

Material Icons classes stay allowed. They belong to a third-party icon font.

Decorative identity colours (for example a violet avatar) have no tone. The example uses hues for meaning only. A page can set `--tone-bg`, `--tone-fg` and `--tone-border` on an element in page CSS. The palette tokens stay public for this purpose.

## 9. Deliberate behavior changes

The parity suite permits only the differences in this list. Each item states whether it is confirmed or probable.

1. Menu without anchor positioning. Probable defect in 1.x: the rule sets `margin: 0` for all widths and `position-area` only, so a browser without anchor positioning shows the menu at the top-left corner. The guide data lists no Firefox support for anchor positioning. U0 confirms the defect in Playwright Firefox. 2.0 gates the anchored placement in `@supports (position-area: block-end)` and uses the bottom sheet as the fallback.
2. Reveal on parent hover. Probable defect in 1.x: on a touch screen, `.show-on-parent-hover` parts stay hidden until a tap. U0 confirms with touch emulation. 2.0 hides these parts only inside `@media (hover: hover)`.
3. Focus ring colour. Confirmed in source: tabs and label toggles use `--color-primary-1` for the ring, and other parts use `--color-focus-ring`. 2.0 uses `--color-focus-ring` everywhere.
4. Link colour by default. Confirmed in source: 1.x resets every `a` to inherit its colour and needs the `.a` class for link colour. 2.0 gives `a` the link colour by default. Navigation links, menu items, card links and button links reset it in their component rules.
5. Table stacking. Confirmed by design: stacking follows the width of the table's region, not the viewport.
6. List bullets. Confirmed by design: `ul` and `ol` keep bullets unless they have `role="list"` or sit in `nav` or `menu`.

## 10. Checker, AI skill, documents and example

The checker (`bin/check.mjs`, per D10) reads `dist/alloy.css` once. It collects the class names and every `[data-*="value"]` and boolean `[data-*]` selector. It then reports four kinds of problem in HTML and template files:

1. A class that is not in the vocabulary. For a known 1.x class, the report gives the 2.0 replacement from a hint table.
2. A `data-*` attribute from the vocabulary with a value that is not in the list.
3. A markup rule failure: `data-tooltip` without `aria-label`; a `menu[popover]` child that is not `li`; a `td` in `table[data-stack]` without `data-label` (warning only, because a checkbox cell needs none); a `style` attribute that sets a property other than a custom property.
4. An unknown `data-*` attribute name that starts with a vocabulary name, for example `data-tones`. This catches typing errors.

The checker keeps its 1.x options (`--css`, `--allow`), its skip of template syntax and its zero-dependency design.

The AI skill gets new rules: elements first; ARIA for state; component nouns only; `data-*` values only from the vocabulary; layout primitives for gaps; page CSS for one-offs; no script; mobile-first. The quick map from Tailwind names changes to a map from intent to element, for example "muted note" to `small` and "date" to `time`.

U8 rewrites `README.md`, `ai/alloy-css/SKILL.md` and `ai/alloy-css/reference.md`. U8 also writes `docs/migration.md` from the mapping table in section 6. U6 rewrites `example.html` in 2.0 markup. The page keeps its content and its features.

## 11. Test strategy

All browser tests use Playwright against the built `dist/` files, in Chromium, Firefox and WebKit. Each browser test runs once with JavaScript enabled and once with `javaScriptEnabled: false`. The two runs must give the same results.

Baseline (U0): a script loads the 1.x `example.html` with the 1.x local `dist/alloy.css`. It records computed styles and bounding boxes for a fixed list of elements. It finds each element by role and accessible name, for example `getByRole('button', { name: 'New invoice' })`. The list covers at least one instance of every component. It runs at 375, 768 and 1280 pixels, in the light, dark and midnight themes. The result is a committed JSON fixture with literal values.

Parity: the same locators run against the 2.0 example. Each recorded property must equal its baseline value exactly, except for the differences in section 9. A census test iterates the locator list, which the testing rules permit.

Behavior: one test per user flow, with literal expected results.

- The dialog opens from its command button, closes with Escape, and returns focus to the opener.
- The menu opens below its button at 1280px and as a bottom sheet at 375px.
- The drawer is docked at 1280px and opens as a panel at 375px.
- A click on tab 2 shows panel 2 and hides panel 1.
- A checked row checkbox shows the bulk bar.
- The tooltip shows the `aria-label` text on hover and on keyboard focus.
- Opening one accordion item closes the other.
- The search fills the screen on focus at 375px.
- A control is 48px tall with a coarse pointer and 40px tall in the header.
- Each motion runs as a fade only with reduced motion.
- Each focus ring is visible with forced colours.

Contrast census: a browser script reads the computed colours of every tone and every text and surface pair, in each of the three themes. Text pairs must reach 4.5:1. Non-text pairs (borders of controls, focus ring, checked state) must reach 3:1. The 1.x source comments give measured ratios, for example 4.61:1 for muted text on the sunken surface. The census must reproduce them.

Checker: node tests through the CLI, as in 1.x. Each test runs in under one second. U7 runs a mutation test (Stryker) on `bin/check.mjs`. U7 gives each surviving mutant a test, or records why no test can kill it.

## 12. Units of work

Units run in order on local main. Units U2 to U5 touch separate files and could run in parallel in worktrees. Worktrees create branches, so parallel runs need the user's agreement. Each executor returns its changed files, its check results and its open issues. Opus reviews each diff line by line and runs the checks itself before the commit.

| Unit | Model | Files | Acceptance check | Turn budget |
| --- | --- | --- | --- | --- |
| U0 Import and baseline | Opus | whole repo; `playwright.config.mjs`; `test/e2e/baseline.mjs`; `test/fixtures/baseline.json`; `.gitignore` (`demos/`) | build output equals the upstream `dist/` byte for byte; baseline fixture written; problems 1 and 2 of section 9 confirmed or rejected; feature rows marked "confirm" in 5.6 resolved | 25 |
| U1 Foundations | Sonnet | `scss/index.scss`; new `scss/layers/` reset, tokens, base; `scss/_variable.scss`; `scss/themes/*` | build passes; contrast census passes in three themes; parity passes for body text, headings, links and lists | 40 |
| U2 Layout and visibility | Sonnet | `scss/layers/_layout.scss`; delete utility partials per section 6 | parity passes for shell, centre, stack, cluster and grid at three widths; `data-hide` tests pass | 30 |
| U3 Controls | Sonnet | `scss/components/` button, field, choice, checkbox, meter, search | parity passes for buttons and fields; behavior tests for check, radio, switch, coarse pointer and forced colours pass | 45 |
| U4 Disclosure and overlays | Sonnet | `scss/components/` details, dialog, drawer, menu, toast, tooltip, toggle, tabs | behavior tests for dialog, menu, drawer, tabs, toggle, tooltip and accordion pass in three engines with JavaScript off | 45 |
| U5 Data display | Sonnet | `scss/components/` table, card, badge, avatar, callout, stats, skeleton | parity passes for tables (wide and stacked), badges, cards and stats | 35 |
| U6 Example page | Sonnet | `example.html` | zero 1.x classes; zero inline styles other than custom properties; checker passes; full parity suite passes | 40 |
| U7 Checker | Sonnet | `bin/check.mjs`, `bin/cli.mjs`, `test/check.test.mjs` | node tests pass, each under one second; mutation report with each survivor resolved | 30 |
| U8 Documents and AI skill | Sonnet | `README.md`, `ai/alloy-css/*`, `docs/migration.md` | every code sample passes the checker; every class and `data-*` value in the documents exists in `dist/alloy.css` | 40 |
| U9 Verification | Opus | none (review only) | full suite in three engines; size of `dist/` measured and reported; diff reviewed line by line | 20 |

Order: U0, then U1, then U2, U3, U4 and U5, then U6, then U7 and U8, then U9. U7 can start after U1, because its tests use fixture CSS. Each unit gets its own commit after its acceptance check passes.

When a unit reaches its turn budget, the executor stops and returns its status and open items. When a check fails twice after fixes, Opus asks Fable or codex astra for advice before the third attempt.

## 13. Risks

1. Element defaults reach markup that the author did not write for Alloy, for example a Markdown renderer's tables. Mitigation: layers let any page style win. A full opt-out region (`@scope` with a limit) is out of scope, because `@scope` is above the Firefox floor. This needs confirmation in U0.
2. `container-type: inline-size` adds size containment on the inline axis. An element with that property cannot take its width from its content. A card in a shrink-to-fit flex item can collapse. Check: U5 parity at three widths.
3. Style recalculation cost of `:has()`. The tabs use 12 `:has()` rules, and the toggle and table rules add more. Check: U9 measures style recalculation time on a page with 1,000 table rows, in 1.x and in 2.0. This needs measurement.
4. Assistive technology and the CSS tooltip. Generated text on a link can be read twice in some screen readers. Check: U4 tests with VoiceOver; the result goes in the U4 report.
5. `appearance: none` on a Safari `switch` input. Check: U3 runs the switch tests in WebKit.
6. Reset exception: `box-sizing` stays on `*`. A web component that sets another box model on `:host` loses. The kit accepts this, and the README states it.
7. Upstream drift. Upstream 1.x continues. The fork does not merge upstream utility changes. Fixes to shared parts (tokens, components) need manual porting.
8. Agents invent vocabulary. The checker rejects unknown classes and values, and the AI skill lists the closed vocabulary.

## 14. Measurements to take

Each item has no value yet. The plan does not estimate them.

1. Size of `dist/alloy.css`, expanded, minified and gzipped, after U9.
2. Count of class tokens in the 2.0 example, compared with the 2,242 class tokens in 1.x.
3. Style recalculation time for risk 3.
4. Turns used per unit compared with its budget, recorded for later planning.

## 15. Validation log

This section records the Fable and codex astra findings and the resolution of each finding. It is empty in draft 1.
