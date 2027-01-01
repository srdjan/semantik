# semantik vocabulary reference

This file describes `dist/alloy.css`, the semantic conversion of Alloy CSS 1.3.0.
Elements carry most of the look. The kit has 23 classes and 14 data attributes.
Each topic below shows markup that passes the checker and lists the values that
the topic takes.

## Page setup

Link the kit and, if needed, a theme. Put the icon sheet in `layer(icons)`
before the kit link. Without the layer, the icon sheet sets every icon to 24px
and overrides the kit icon sizes.

```html
<style>
@import url("https://fonts.googleapis.com/icon?family=Material+Icons")
  layer(icons);
</style>
<link rel="stylesheet" href="/assets/css/alloy.css">
<link rel="stylesheet" href="/assets/css/themes/dark.css"
  media="(prefers-color-scheme: dark)">
```

The files are `dist/alloy.css` and the optional files in `dist/themes/`. Each file
has a minified copy with the extension `.min.css`. Omit the `media` attribute to make the page always dark. An icon is
an `i` element with `aria-hidden="true"` and no class. The class `.material-icons` gives the same icon.
The kit gives each icon a 1em square box that clips its content. Without the
icon font, the name of the icon stays in that box.

The kit keeps its small marks as `data:` images. If the page has a Content Security
Policy, permit them, for example with `img-src 'self' data:`. Without them, the
arrows of `details` and `select` and the check in a checkbox do not show. A done
step loses its check, or its whole marker. In Chromium, a date field and a time
field lose their icons.

## Tokens and themes

A theme sets the colours of surfaces, text and borders. The kit is light. The
files `dark.css` and `midnight.css` are the two themes. A theme of your own goes
after `dark.css`, so it keeps the tints, the shadows and the icons for dark
surfaces. One of them is `--tint-neutral`, the fill of the neutral tone. The token
`--color-border-invalid` is the edge of an invalid control: red in light, and a
lighter red in the dark themes.

A script that reads a colour token gets the text of the token: `oklch(...)` from the
kit, and `light-dark(...)` from a theme file. To get the colour that shows, set the
token as the `color` of an element and read its computed `color`.

```css
/* my-theme.css: link it after alloy.css and themes/dark.css. */
:root {
  --color-bg-base: oklch(26.15% 0.0055 286deg); /* the page and form fields */
  --color-bg-surface: oklch(13.44% 0 0deg); /* hover fills */
  --color-bg-raised: oklch(37.33% 0.0085 286deg); /* cards, buttons, panels */
  --color-border-subtle: oklch(42.6% 0.0098 285.9deg); /* dividers */
  --color-border-strong: oklch(63.5% 0.0074 286.2deg); /* field edges, checkboxes and off switches need 3:1 */
  --color-text-primary: oklch(96.74% 0.0013 286.4deg);
  --color-text-secondary: oklch(85.04% 0.0096 286.2deg);
  --color-text-muted: oklch(74.3% 0.0085 286.1deg); /* keep 4.5:1 on cards */
}
```

### A part in the other theme

A theme file holds the light and the dark value of each colour. With a theme file
linked, `data-theme="dark"` or `data-theme="light"` shows a part of the page in that
theme. The part gets the background and the text colour of a page in that theme. A
card, a header or a dialog gets its own background in that theme.

```html
<section class="card" data-theme="dark">
  <h2>Preview</h2>
  <p>This card is dark in a light page and in a dark page.</p>
</section>
```

On `html`, `data-theme` selects the theme of the page. The value `data-theme="auto"`
follows the device. It replaces the `media` attribute of the theme link. Omit that
attribute, because a dark part needs the file when the device prefers light too.

```html
<html lang="en" data-theme="auto">
```

A token that you set to one value has that value in both themes. Give it two values
with `light-dark()`, light first. A part sets `--color-border-default` and the icons of
the fields again, so set those on the part too. Without a theme file, `data-theme` does
not change the colours.

### Brand

A brand sets the product colour, the fonts and the corners of fields and
buttons. Link the brand file after alloy.css. One opaque colour in `--brand` on `:root`
gives each brand colour of the light and the dark themes:

```css
:root {
  --brand: #0d9488;
}
```

| Role | Colour | Contrast |
| ---- | ------ | -------- |
| A primary button and an avatar | `--brand` itself, with black or white text | text 4.5:1 or more |
| Hover and pressed | `--brand`, moved away from its text colour | text 4.5:1 or more |
| Links, tabs, the current menu item, the text on a tint | `--brand`, darker in light and lighter in dark, only as much as necessary | 4.5:1 or more on each surface |
| Picked boxes, switches, meters and the focus ring | the same as links | 3:1 or more on each surface |
| Tints | 5% of `--brand` in white, or the tint of the dark theme | - |

The contrast holds for each opaque colour. A button is not measured against the card
behind it. For a dark brand, give the dark themes a second value:
`--brand: light-dark(#1e1b4b, #a5b4fc)`. `--brand` needs Firefox 128 or Safari 18, and
an older browser keeps the violet of the kit. A token that you set yourself wins over the
value from `--brand`.

To choose each colour by hand, set the tokens below in place of `--brand`. Then you check
the contrast.

```css
/* my-brand.css */
:root {
  --brand-primary-1: oklch(54.66% 0.1178 161.12deg); /* fills, brand text */
  --brand-primary-2: oklch(49.52% 0.1067 161.13deg); /* hover */
  --brand-primary-3: oklch(44.28% 0.0955 161.12deg); /* pressed */
  --brand-primary-light-1: oklch(98.37% 0.0133 164.8deg); /* tints behind badges */
  --brand-primary-light-2: oklch(96.77% 0.0265 164.4deg);
  --brand-primary-light-3: oklch(94.68% 0.044 163.9deg);
  --brand-primary-dark-1: oklch(45.75% 0.099 161deg); /* brand text on a tint */
  --brand-primary-dark-2: oklch(37.38% 0.0808 161.28deg);
  --brand-primary-dark-3: oklch(31.42% 0.068 161.8deg);

  /* The dark themes: lighter, so brand text reads on dark cards. */
  --brand-dark-primary-1: oklch(73.86% 0.1405 163.94deg);
  --brand-dark-primary-2: oklch(78.64% 0.133 165.61deg);
  --brand-dark-primary-3: oklch(83.1% 0.1202 167.1deg);
  --brand-dark-on-primary: oklch(23.26% 0.0232 171.2deg); /* text on a brand fill */

  /* Links, the focus ring and brand text in tabs, menus and floating labels
     do not follow the brand on their own. light-dark() follows the active
     theme's color-scheme, whether dark mode uses a media query or stays always
     dark. */
  --color-link: light-dark(
    oklch(50.56% 0.1083 161.3deg),
    oklch(78.41% 0.1198 166.65deg)
  );
  --color-link-hover: light-dark(
    var(--brand-primary-dark-2),
    var(--brand-dark-primary-3)
  );
  --color-focus-ring: var(--color-link);
  --ink-primary-1: var(--color-link);
  --color-on-primary: light-dark(white, var(--brand-dark-on-primary));

  --font-family-heading: 'Merriweather', Georgia, serif;
  --font-family-base: 'Plus Jakarta Sans', system-ui, sans-serif;

  /* The corners of fields and buttons, and the fill of fields. */
  --control-radius: 0;
  --field-bg: var(--color-bg-base);
}
```

The dark link value has a contrast of 5.39:1 or more on every surface of the two
dark themes (computed). Using `light-dark()` keeps the light value on light pages
even when the device prefers dark, and the dark value on always-dark pages even
when the device prefers light. Without a dark value, the light link drops to
1.85:1 on a dark raised surface and 1.81:1 on a midnight raised surface.

Keep white button text at 4.5:1 or more against `--brand-primary-1`, and keep
`--ink-primary-1` at 4.5:1 or more on page, hover and field surfaces using
`light-dark()`. The kit does not load fonts. Add the `@font-face` rules of your
fonts in your own stylesheet.

The file `palette.css` is optional. It adds five hues that the kit does not use:
violet, amber, magenta, cyan and orange. Each hue has a background in three
steps, `--tint-violet-light-1` to `-3`, and a text colour,
`--ink-violet-dark-2`. Both follow the theme.

```css
/* Page CSS, with alloy.css and themes/palette.css linked. */
.badge[data-team="design"] {
  background-color: var(--tint-violet-light-1);
  color: var(--ink-violet-dark-2);
}
```

The spacing scale has nine steps. Use these tokens in page CSS and in `--gap`.

| Token | `--space-0` | `--space-1` | `--space-2` | `--space-3` | `--space-4` | `--space-5` | `--space-6` | `--space-7` | `--space-8` |
| ----- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| Value | 0           | 4px         | 8px         | 12px        | 16px        | 20px        | 24px        | 32px        | 40px        |

Three more scales are for page CSS: `--radius-0`, `--radius-4`, `--radius-8`,
`--radius-12`, `--radius-16` and `--radius-20`, the shadow `--shadow-1`, and the
10px text `--font-size-body-4`.

### Tokens by group

Set a token on `:root` to change the whole page. Set it on one element to change
that element and its content. A rule without a layer wins over the kit, also when
its file comes first.

```css
/* my-tokens.css */
:root {
  --surface-radius: 4px;
  --font-weight-semibold: 500;
}
.toolbar {
  --control-height: 2rem; /* lower buttons and fields in the toolbar only */
}
```

Colour:

| Token | Sets |
| ----- | ---- |
| `--color-bg-base` | the page |
| `--color-bg-surface` | hover fills |
| `--color-bg-raised` | cards, buttons, fields and panels |
| `--color-bg-sunken` | wells, the header search and disabled fields |
| `--color-bg-inverse`, `--color-text-inverse` | a toast and its text |
| `--color-text-primary`, `--color-text-secondary`, `--color-text-muted` | text, in three strengths |
| `--color-border-subtle` | the edges of cards and buttons, and dividers |
| `--color-border-strong` | the edges of fields and checkboxes |
| `--color-border-default` | table lines and `hr` |
| `--color-border-invalid` | the edge of an invalid control |
| `--color-primary-1`, `--color-on-primary` | a brand fill, and the text on it. Set the brand with `--brand` |
| `--color-link`, `--color-link-hover` | links |
| `--color-focus-ring` | the keyboard focus ring |
| `--color-overlay` | the veil behind a dialog, a drawer and a panel on a phone |
| `--skeleton-color` | the bars of a loading region |

A tone has three tokens: `--tone-bg`, `--tone-fg` and `--tone-border`. `--tone` gives
all three from one colour. See [Tones](#tones).

Type:

| Token | Default | Sets |
| ----- | ------- | ---- |
| `--font-family-base`, `--font-family-heading` | Plus Jakarta Sans | text and headings |
| `--font-size-h1` to `--font-size-h6` | 40, 32, 28, 24, 20 and 18px | headings, each with a `--line-height-*` token |
| `--font-size-body-1`, `--line-height-body-1` | 16px on 24px | body text, buttons and fields |
| `--font-size-body-2`, `--line-height-body-2` | 14px on 20px | tables, menus, notes and small controls |
| `--font-size-body-3`, `--line-height-body-3` | 12px on 16px | labels above a field, table heads and tooltips |
| `--font-weight-regular` | 400 | fields and menu items |
| `--font-weight-medium` | 500 | badges, tab counts and tooltips |
| `--font-weight-semibold` | 600 | buttons, labels, tabs, summaries and `strong` |
| `--font-weight-bold` | 700 | headings, table heads, avatars and figures |

Shape and elevation:

| Token | Default | Sets |
| ----- | ------- | ---- |
| `--control-radius` | not set: 4px | the corners of fields, buttons and chips |
| `--button-radius` | not set: `--control-radius` | the corners of buttons only |
| `--surface-radius` | 12px | cards, callouts, dialogs, panels and toasts |
| `--item-radius` | 8px | badges, menu items, accordion rows and icon buttons |
| `--border-width` | 1px | each border. The height of a control stays the same |
| `--shadow-2`, `--shadow-3`, `--shadow-4` | a light shadow, and a black one in the dark themes | tooltips, then panels and toasts, then dialogs |

Control size:

| Token | Default | Sets |
| ----- | ------- | ---- |
| `--control-height-sm`, `--control-height`, `--control-height-lg` | 32, 40 and 48px | the height of buttons and fields in each `data-size` |
| `--control-touch` | 8px | the height that a touch screen adds, except in the shell header |
| `--icon-size-1` to `--icon-size-4` | 12, 16, 20 and 24px | the icons that the kit sizes |

On a touch screen, the controls in the shell header keep the height that they have
with a mouse: 40px, or 32px with `data-size="sm"`. To make them 44px high on touch,
add this to your page CSS. The header becomes 4px higher. An avatar stays 40px.

```css
@media (pointer: coarse) {
  .shell > header {
    --control-height: 2.75rem;
    --control-height-sm: 2.75rem;
  }
}
```

Motion:

| Token | Default | Sets |
| ----- | ------- | ---- |
| `--duration-1` | 0.15s | fields, menus and panels |
| `--duration-2` | 0.2s | dialogs, toasts and the chevron |
| `--duration-3` | 0.25s | drawers |
| `--duration-4` | 0.3s | switches |
| `--busy-delay` | 0.25s | the time before a busy button shows its line |

Some components read a token that the kit does not set. Without a value, the part
follows the tokens above.

| Token | Sets |
| ----- | ---- |
| `--field-bg`, `--field-text`, `--field-placeholder` | the fill and the text of a field |
| `--field-border`, `--field-border-hover`, `--field-border-focus` | the edge of a field in each state |
| `--field-disabled-bg` | the fill of a disabled field |
| `--switch-off`, `--switch-off-knob` | a switch that is off |
| `--choice-picked` | the edge of a picked chip in `.choices` |
| `--dialog-width`, `--drawer-width`, `--popover-width` | the width of a dialog, a drawer and a panel |

Give each length a unit, also for zero, for example `0px`. A line height is a
length too, not a factor.

Text, controls and icons use `rem`, so they follow the font size that the visitor
sets in the browser. The pixel values here are for a font size of 16px. Spaces,
corners and borders stay in pixels. Do not set a font size in pixels on `html`.
At 200%, a long date, amount, badge or button in a stacked table can go out of its
row on a 375px screen, because each stays on one line. Use the opt-in page CSS
recipe under [Table](#table) when a stacked table holds long labels or values.

### Presets

A preset is an optional file that sets tokens only. Link it after `alloy.css`. It
works with each colour theme, and your own file can change its values.

| File | Effect |
| ---- | ------ |
| `dist/themes/compact.css` | Lower controls (28, 32 and 40px) and a tighter spacing scale, for a page with many rows. With a touch screen a control has 12px more |
| `dist/themes/round.css` | Round buttons and fields, and softer corners on cards, panels and menu items |

```html
<link rel="stylesheet" href="/assets/css/alloy.css">
<link rel="stylesheet" href="/assets/css/themes/compact.css">
<link rel="stylesheet" href="/assets/css/themes/round.css">
```

## Text elements

Use the element that has the meaning. The kit styles each element without a
class.

```html
<h1>Heading one</h1>
<p>Body text with <a href="#">a link</a> and <code>inline code</code>.</p>
<p>
  <small>Side note</small>
  <b>Bold text</b>
  <strong>Strong text</strong>
  <time datetime="2026-11-30">30 Nov 2026</time>
  <data value="1250">$1,250.00</data>
</p>
<p><span data-tone="danger">Payment failed</span></p>
<ul role="list">
  <li>A list without markers</li>
</ul>
```

Use `h1` to `h6` for headings, `small` for a muted note, `time` for a date and
`data` for an amount. A `ul` or `ol` keeps its markers. It loses them with
`role="list"`, in a `nav` or in a `menu`. A `time` and a `data` element use
tabular figures.

The `data-tone` attribute sets the text colour of a text element.

### Tones

A tone is the tint, the text colour and the border colour of a badge, a callout or an
avatar, and the text colour of a text element. The kit has five: `data-tone="accent"`,
`data-tone="info"`, `data-tone="success"`, `data-tone="danger"` and
`data-tone="neutral"`.

`--tone` makes a tone from one opaque colour, for the light and the dark themes. Set it
in page CSS on a name that you choose, or on a name of the kit to change that tone:

```css
[data-tone="warning"] {
  --tone: #b45309;
}
```

For a colour that comes from data, set it in a `style` attribute:

```html
<span class="badge" style="--tone: #0f766e">Design</span>
<div class="callout" style="--tone: #7c3aed">
  <p>Your trial ends on Friday.</p>
</div>
```

The text has a contrast of 4.5:1 or more on its tint and on each surface, for each
opaque colour. A tone applies to its element only. A part with a different tone in it
keeps its own colours.

`--tone` needs Firefox 128 or Safari 18. In an older browser a tone of the kit keeps its
colours, and a new tone is neutral. Give the checker your page CSS with `--css`, so
that it knows the new names.

## Layout primitives

A primitive lays out its children with one gap. Each primitive reads the `--gap`
custom property. Set it in a `style` attribute for a one-off gap.

```html
<div class="stack">
  <div class="cluster" style="--gap: var(--space-4)">
    <h1>Invoices</h1>
    <button type="button">Export</button>
  </div>
  <div class="grid">
    <section aria-label="Panel A">
      <p>Panel A</p>
    </section>
    <section aria-label="Panel B">
      <p>Panel B</p>
    </section>
  </div>
</div>
```

The class `.stack` is a vertical flow, and its default gap is `--space-4`. The
class `.cluster` is a wrapping row of centred items, and its default gap is
`--space-3`. The class `.grid` has auto-fit columns, and its default gap is
`--space-2`. The custom property `--grid-min` sets the minimum column width of a
grid. Its default is `24rem`.

In a `.cluster`, a `.callout` and a stacked table, a word that is wider than its box
breaks, for example a mail address. The label of a button or a badge stays on one line.

The class `.center` is a centred column. Its maximum width is 1320px. The value
`data-width="narrow"` makes the maximum 960px.

```html
<main class="center">
  <div class="center" data-width="narrow">A narrow column</div>
</main>
```

The class `.shell` is the frame of an app page. Do not put it in a card, a
section or another `main`. It holds a `header`, an optional drawer and a `main`.
The header sticks during scrolling. Keep it one line high, because a header that
wraps can cover the target of a link.
The drawer is a `nav` or an `aside` with `popover`, as a child of `.shell`. It
docks beside `main` at 993px and wider. To change its width, set `--drawer-width`
on `.shell` so the drawer and its column use the same width when you resize the
page with the drawer open.

```html
<div class="shell">
  <aside id="nav" popover>
    <nav aria-label="Main">
      <ul role="list">
        <li><a href="#" aria-current="page">Invoices</a></li>
        <li><a href="#">Clients</a></li>
      </ul>
    </nav>
  </aside>
  <header>
    <button type="button" popovertarget="nav" aria-label="Menu"
      data-variant="ghost" data-tooltip
      data-hide="md-up"><i aria-hidden="true">menu</i></button>
  </header>
  <main class="center">
    <h1>Invoices</h1>
  </main>
</div>
```

### List and detail view

Put the list first in `.reader`. Put each `article` directly after the list or
the previous article. Give the list and each article a unique `id` and
`tabindex="-1"` so links can move focus without adding a Tab stop.

```html
<div class="reader">
  <nav id="invoices" tabindex="-1" aria-label="Invoices">
    <a href="#inv-0149">INV-0149</a>
  </nav>
  <article id="inv-0149" tabindex="-1">
    <a href="#invoices">Back to invoices</a>
    <h2>INV-0149</h2>
    <p>Okafor Legal</p>
  </article>
</div>
```

By default, only the list appears. A link to an article shows it beside the
list. A link to an element inside the article also shows the article.
If the reader is narrower than `49rem`, the article replaces the list.
In a popover, or another parent that fits its content, the reader is `14rem`
wide. For a wider reader, give that parent a width in the page CSS.
No modal opens. Share the URL with its fragment to open the same article.
The return link shows the list alone. Browser Back and Forward follow the
history of visited links.

## Controls and forms

A `button` needs no class. Without `data-variant`, a button is secondary. A link
or a `span` that acts as a button needs a `data-variant`. Without it, a link
stays a link.

```html
<div class="cluster">
  <button type="button" data-variant="primary">Save</button>
  <button type="button" data-variant="ghost">Dismiss</button>
  <button type="button" data-variant="danger"
    data-size="sm">Review them</button>
  <button type="button" data-size="lg">Large</button>
  <button type="button" disabled>Disabled</button>
  <input type="submit" value="Save">
</div>
<nav aria-label="Pages" class="cluster" style="--gap: var(--space-2)">
  <span data-variant="secondary" data-size="sm"
    aria-disabled="true">Previous</span>
  <a href="#" data-variant="secondary" data-size="sm">Next</a>
</nav>
```

Set `aria-busy="true"` on a button while its action runs, and remove it when the result
is there. After `--busy-delay`, a line runs along the bottom edge of the button. An action
that ends sooner shows nothing. The button keeps its size and its label. The line takes the
place of a background image that your page gives the button. An `.avatar` button has no line.

```html
<button type="submit" data-variant="primary" aria-busy="true">Send invoice</button>
```

The attribute does not stop a second click, and a screen reader does not have to announce
it. Report the result in the page, for example with a [toast](#toast).

Values of `data-variant` on a button, a link or a `span`:
`data-variant="primary"`, `data-variant="secondary"`, `data-variant="ghost"` and
`data-variant="danger"`. Values of `data-size` on a button and a field:
`data-size="sm"` and `data-size="lg"`.

Text inputs, `select` and `textarea` have the field look without a class. A
`label` that holds no checkbox or radio is a block label. Link an error to its
field with `aria-describedby`, and mark the field with `aria-invalid="true"`.

```html
<form class="stack">
  <div>
    <label for="email">Email</label>
    <input id="email" type="email" value="alex@" aria-invalid="true"
      aria-describedby="email-error">
    <p id="email-error"
      data-tone="danger">Enter an email like name@example.com</p>
  </div>
  <div class="float-label">
    <input id="float-name" placeholder=" " autocomplete="name">
    <label for="float-name">Full name</label>
  </div>
  <input data-variant="bare" aria-label="Note"
    placeholder="A field without a box">
</form>
```

The class `.float-label` puts the label inside the field. The value
`data-variant="bare"` removes the box of an input, a `select` or a `textarea`.

A `textarea` grows with its text. The attribute `rows` sets the lines that an empty one
shows, for example `rows="1"` for a message field. Without `rows`, an empty one is 100px
high. An older browser than Chrome 133, Firefox 155 or Safari 27.3 ignores `rows`.

A checkbox, a radio and a switch are `input` elements in a `label`. A checkbox
with `role="switch"` is a switch. The value `data-variant="stroke"` draws a
checkbox or a radio as an outline. The default is a fill. With a coarse pointer,
the label is 44px tall or more.

```html
<div class="cluster" style="--gap: var(--space-6)">
  <label><input type="checkbox" data-variant="stroke" checked> Checkbox (stroke)</label>
  <label><input type="radio" name="docs-radio" checked> Radio (fill)</label>
  <label><input type="checkbox" role="switch" checked> Email alerts</label>
</div>
<fieldset class="choices">
  <legend>Payment due</legend>
  <label><input type="radio" name="terms" value="0">On receipt</label>
  <label><input type="radio" name="terms" value="30" checked>In 30 days</label>
</fieldset>
```

The class `.choices` goes on a `fieldset`. It shows radio options as chips.

An invalid checkbox or switch takes `aria-invalid="true"` itself. A set of
radios takes `role="radiogroup"` and `aria-invalid="true"` on its `fieldset`,
also with the class `.choices`. ARIA 1.2 does not permit `aria-invalid` on a
radio. Link the error note with `aria-describedby`. The same look appears after
the visitor leaves a `required` control empty and the browser rejects it.

```html
<form class="stack">
  <div>
    <label><input type="checkbox" name="accept" aria-invalid="true"
      aria-describedby="accept-error"> I accept the terms</label>
    <p id="accept-error"
      data-tone="danger">Accept the terms to continue</p>
  </div>
  <div>
    <fieldset class="choices" role="radiogroup" aria-invalid="true"
      aria-describedby="plan-error">
      <legend>Plan</legend>
      <label><input type="radio" name="plan" value="monthly">Monthly</label>
      <label><input type="radio" name="plan" value="yearly">Yearly</label>
    </fieldset>
    <p id="plan-error" data-tone="danger">Choose a plan</p>
  </div>
</form>
```

### Form state parts

The nearest `form`, `fieldset` or `details` item of [`.steps`](#steps) around a
part sets its state. Put the part inside a `fieldset` or a step item to report
on one section. Put it outside them but inside the form to report on the whole
form.

```html
<form class="stack" method="post">
  <fieldset>
    <legend>Contact</legend>
    <label for="contact-email">Email (required)</label>
    <input id="contact-email" type="email" name="email" required>
    <p data-show="incomplete">Email address incomplete.</p>
    <p data-show="complete">Email address complete.</p>
    <p data-show="invalid" data-tone="danger">Enter an email like name@example.com.</p>
  </fieldset>
  <label><input type="checkbox" name="alerts" checked> Email alerts</label>
  <p data-show="changed">Unsaved changes</p>
  <p data-show="unchanged">No changes</p>
  <button type="reset">Discard changes</button>
  <button type="submit" data-variant="primary">Save</button>
</form>
```

`data-show="incomplete"` shows as soon as a control fails a browser
constraint, even before the first edit. `data-show="complete"` shows when
all constraints pass. A fieldset checks its descendants. A form checks all
its controls, even those outside it. Set `form` on each external control
to the form ID. The `for` on an `output` alone does not connect the control
to the form.

```html
<form id="case" method="post">
  <output for="case-title" data-show="incomplete">Title missing</output>
  <output for="case-title" data-show="complete">Title complete</output>
  <button type="submit">Save case</button>
</form>
<label for="case-title">Title (required)</label>
<input id="case-title" form="case" name="title" required>
```

`data-show="invalid"` shows when a descendant matches `:user-invalid`
or the server sets `aria-invalid="true"` on it. If the server marks the
`fieldset` itself, put the `invalid` part after the fieldset inside the form.
A server error alone does not change browser validity. Thus `complete` and
`invalid` can show together.
Reset restores the HTML defaults but does not remove server errors.

`data-show="changed"` shows when a checkbox, radio or option differs from
its `checked` or `selected` attribute. In a single-choice menu without
`selected`, the first enabled option is the default. If an earlier enabled
`optgroup` contains only whitespace or only disabled options, the menu can
show a false change on load and after reset. Remove the empty group, set
`disabled` on the group or set `selected` on the default option.
`data-show="unchanged"` shows when the kit detects no change.

For text, the kit uses `:user-valid` and `:user-invalid`. No placeholder is
necessary. An edit counts when the field loses focus. Typing the original
text again does not clear the change. A rejected submission also counts as
a change. Chromium can miss a number changed only with the arrow keys.
Firefox can keep edited text on reload without showing a change.

A control outside the form element does not set `changed` or `invalid`. A
control with a `form` attribute does not set `changed`, also inside the form.
Use an empty one, `form=""`, for a control that only selects a view, for
example the radios of `.tabs`. The form then does not send it.

A hidden part leaves the layout, the Tab order and the accessibility tree.
Its controls can still block submission or send values. Keep the controls
that need correction visible.

A form or a fieldset that has the value itself reads its own state. A list of
forms with `data-show="incomplete"` thus shows only the forms with work to do.
To show a fieldset by the state of its form, put the value on an element
around the fieldset.

The first change in a form restyles the whole form. In a form with 1,000 table
rows and a state part, it took 33 ms in Chromium, 11 ms in Firefox and 115 ms in
WebKit. Each later change took 4 ms or less. Put a long table outside the form
or the fieldset that holds the part.

The parts work in all browsers that the kit supports, but only Chromium 159,
Firefox 159 and WebKit 27.2 were tested. No screen reader was tested. Page CSS
can set `display` on a visible part from Chrome 148, Firefox 150 and Safari 27.
In an older browser the part takes the `display` of the kit.

Values: `data-show="changed"`, `data-show="unchanged"`, `data-show="incomplete"`,
`data-show="complete"` and `data-show="invalid"`.

### Tally

Use `.tally` on a form or wrapper to count checked boxes, radio buttons and
completed fields with CSS. List the counter names in `--tallies`. Put `--tally`
on each control that you want to count. A label cannot set it for the control.

```html
<form class="tally" style="--tallies: parties seats">
  <fieldset>
    <legend>Who will attend?</legend>
    <label><input type="checkbox" style="--tally: parties seats" checked> Jo</label>
    <label><input type="checkbox" style="--tally: parties seats 2"> Sam and Lee</label>
  </fieldset>
  <label>Parties <output style="--tally: parties"></output></label>
  <label>Seats <output style="--tally: seats"></output></label>
  <button type="reset">Reset</button>
</form>
```

Each checked input adds one to each named counter. To change the amount,
put an integer after the name. Select Sam and Lee to see two parties and
three seats. Reset restores the initial selection.

A text field, a `select` or a `textarea` counts while it is `required` and its
value is valid. A field without `required` does not count. Write the total in the
text:

```html
<form class="tally stack" style="--tallies: done">
  <div>
    <label for="trip-city">City</label>
    <input id="trip-city" name="city" required style="--tally: done">
  </div>
  <div>
    <label for="trip-date">Date</label>
    <input id="trip-date" type="date" name="date" required style="--tally: done">
  </div>
  <label>Completed of 2: <output style="--tally: done"></output></label>
</form>
```

Put each labelled `output` after the controls. Leave it empty, without even
a space. If it has text, it keeps that text. Only enabled controls that the
browser renders count. Controls under `display: none` do not count.

For a table in a scrollable region, keep the `table` directly inside the
region. The region isolates its counters. Put `.tally` and `--tallies` on
the `table`. Put each `output` in a cell in the `tfoot`.

Keep tally wrappers separate. Do not nest them. Use distinct CSS counter
names. Avoid `list-item` and `alloy-picked`. Keep the selections in the HTML
controls. Do not rely on the visual counts for submitted data, money,
validation or required announcements.

In Ledger, select **Plan follow-ups** on the outstanding card. Choose
**Call**, **Write** or **Wait** for each of three overdue clients.
You can change or reset the choices. Ledger saves and sends nothing.

## Disclosure

### Accordion

A `details` element without a `name` is a box, except the fold of a table row
(`data-fold`). A `details` with a `name` joins an accordion: a line separates
the items, and one item opens at a time. In the `summary`, a part with
`data-show="open"` shows while the element is open. A part with
`data-show="closed"` shows while it is closed. A summary with these parts draws
no chevron. In print, a closed element also shows its content, in a browser that has
`::details-content`.

```html
<details name="faq">
  <summary>When does a client get a reminder on their own?</summary>
  <p>Three days before the due date, on the day, and every seven days after.</p>
</details>
<details open>
  <summary>An open row<span data-show="closed">Show</span><span data-show="open">Hide</span></summary>
  <div>Details of the open row.</div>
</details>
```

Values: `data-show="open"` and `data-show="closed"`.

### Tabs

Put the `role="radiogroup"` row first in `.tabs` or inside its first child.
Give all radios in the row the same nonempty `name` so the arrow keys work.
If one radio belongs to a form, all radios in the row must belong to that form.
Put each radio directly inside a `label` that is a direct child of the row.

The position of the checked radio's `label` selects the matching `section`
in `.tabs`. Every direct `label` counts, even one without a radio.
If no radio is checked, the first panel shows. Use up to 12 tabs.
A panel can also be a `.toggle`.

```html
<div class="tabs">
  <div role="radiogroup" aria-label="Invoices">
    <label><input type="radio" name="status" checked>All <span>24</span></label>
    <label><input type="radio" name="status">Overdue <span>3</span></label>
  </div>
  <section aria-label="All invoices">
    <p>All invoices.</p>
  </section>
  <section>
    <p>Three invoices are overdue.</p>
  </section>
</div>
```

On a page that a server renders for each tab, the URL holds the chosen tab. A
`nav` that is the first child of `.tabs` is a tab row. Each direct `a` child is
a tab. The tab with `aria-current="page"` is the chosen tab. No radio is
checked, so the first `section` shows. The server renders only the current list.

```html
<div class="tabs">
  <nav aria-label="Invoices">
    <a href="/invoices" aria-current="page">All <span>24</span></a>
    <a href="/invoices?status=overdue">Overdue <span>3</span></a>
  </nav>
  <section aria-label="All invoices">
    <p>All invoices.</p>
  </section>
</div>
```

### Toggle

The class `.toggle` shows parts by the state of a checkbox inside it. A part
with `data-show="on"` shows while the box is checked. A part with
`data-show="off"` shows while it is not checked. A part with
`data-show="on-narrow"` hides below 769px until the box is checked. Toggles do
not nest.

```html
<section class="toggle" aria-label="All invoices">
  <div class="cluster" data-show="off">
    <span>Filter the invoices</span>
  </div>
  <div role="status">
    <div class="cluster" data-show="on">
      <span>Selected invoices</span>
      <button type="button" data-size="sm">Remind</button>
    </div>
  </div>
  <label><input type="checkbox" name="ids" value="INV-0149">INV-0149</label>
</section>

<label class="toggle">
  <input type="checkbox" aria-label="Save">
  <span data-variant="secondary" data-show="off">Save</span>
  <span data-variant="primary" data-show="on">Saved</span>
</label>

<section class="toggle" aria-label="Contents">
  <label><input type="checkbox" name="contents">Contents</label>
  <div data-show="on-narrow">
    <p>The contents of this page.</p>
  </div>
</section>
```

Values: `data-show="on"`, `data-show="off"` and `data-show="on-narrow"`.

### Search

A `search` element holds a `form`. In the `header` of `.shell`, below 769px, the
search is a popover that fills the screen. The `button` directly before the
search opens it. The first `button` inside the search closes it. While the search
is open, the kit hides the rest of the shell except the opener. The popover uses
the browser's normal Tab order. Focus can leave the document before it returns
to the opener or search. If you widen the page while search is open, it stays
full screen until you close it. From 769px the closed search is inline, and the
kit hides the two buttons. A part with `data-show="focus"` inside the search shows
only while the search has focus. In the header, from 769px, the kit hides that
part, because Esc cannot hide it. Elsewhere the part shows in the flow, so it
covers no content.

The search field has no `autofocus`. From 769px the field is inline, so
`autofocus` puts the focus in it when the page loads. On a phone the open search
therefore shows no recent searches until the user taps the field.

```html
<header>
  <button type="button" popovertarget="search" aria-label="Search"
    data-variant="ghost"><i aria-hidden="true">search</i></button>
  <search id="search" popover tabindex="-1">
    <button type="button" popovertarget="search" popovertargetaction="hide"
      aria-label="Close search" data-variant="ghost"><i aria-hidden="true">chevron_left</i></button>
    <form action="/invoices">
      <input type="search" name="q" placeholder="Search"
        aria-label="Search invoices and clients" autocomplete="off"
        enterkeyhint="search">
    </form>
    <div data-show="focus">
      <p>Recent searches</p>
      <a href="?q=overdue">overdue</a>
    </div>
  </search>
</header>
```

### Reveal on hover

A part with `data-show="hover"` shows while its parent has hover or focus. On a
device without hover, the part stays visible.

```html
<div>
  <button type="button" data-size="sm">Sort: Latest</button>
  <div data-show="hover">
    <a href="#">Latest</a>
    <a href="#">Most read</a>
  </div>
</div>
```

### Parts by time

The server knows how long a statement is true: the age at which numbers are old, the usual
length of a job, the end of a session. Write that time in `--late`, in a `style` attribute on
the part or on a parent. A part with `data-show="late"` is absent until that time. A part
with `data-show="early"` is absent after it. An absent part has no place in the layout, the
Tab order or the accessibility tree.

In browsers without `content-visibility: hidden`, a direct child can still receive focus
if page CSS sets both `display` and `visibility: visible` on it. Wrap such a control in
an unstyled element.

```html
<section class="card" aria-labelledby="open-title" style="--late: 300s">
  <header>
    <h2 id="open-title">Open invoices</h2>
    <div role="status">
      <small data-show="early">Updated at 14:05</small>
      <span data-show="late"><small>Updated at 14:05. The numbers can be old.</small>
        <a href="/invoices">Load again</a></span>
    </div>
  </header>
</section>
<div role="alert">
  <div class="callout" data-tone="danger" data-show="late" style="--late: 1500s">
    <p><b>Ledger signs you out at 14:35.</b> Save your work before that time.</p>
    <a href="/session/extend" data-variant="secondary" data-size="sm">Stay signed in</a>
  </div>
</div>
```

The time starts when the browser renders the part, not when the server made the data. Use
seconds (`300s`) or milliseconds. Without `--late` the time is zero: a late part shows at once
and an early part is absent at once. Name the clock time in the text, and enforce the real
limit on the server. Nothing moves, so a visitor who reduces motion gets the same behaviour.

Limits:

- New HTML that replaces the part starts the time again. A swap that keeps the element does
  not. If such a swap sets a longer `--late`, the part follows the new value from the first
  start.
- A part that the browser does not render, for example in a closed `details`, differs by
  browser. In Chromium and Firefox its time starts when the `details` opens. In WebKit it
  starts at load.
- A page that the visitor loads again starts the time again. A page from the back-forward
  cache was not tested.
- In print, the part shows the state of the moment.
- The part takes the `animation` property. Do not put it on an element that has its own
  animation, such as a button with `aria-busy="true"`.
- No screen reader was tested. A part in a `role="status"` or `role="alert"` region appears
  in the accessibility tree at its time. A screen reader does not have to announce it.

The kit tested this in Chromium 159, Firefox 159 and WebKit 27.2. It did not test an older
browser. A browser that does not apply `position` in a keyframe keeps the absent part
invisible, with an empty place in the flow.

Values: `data-show="late"` and `data-show="early"`.

## Overlays

### Dialog

A modal is a `dialog`. A button opens it with `commandfor` and
`command="show-modal"`, and closes it with `command="close"`. Give the button that
opens it `aria-haspopup="dialog"`, so that a screen reader can say that a
dialog opens. A dialog holds a `header`, one body element and a `footer`, inside a
`section`. The value `data-placement="end"` makes the dialog a side panel. Below
577px, a dialog is a sheet at the lower edge, as tall as its content, and a side
panel fills the screen.

Dialog command buttons need Chrome or Edge 135, Firefox 144, or Safari 26.2.
If a project supports earlier versions, it needs another way to open and close
the dialog. A link to a server-rendered form page is a script-free option.

```html
<button type="button" data-variant="primary" aria-haspopup="dialog"
  commandfor="new-invoice" command="show-modal">New invoice</button>
<dialog id="new-invoice" closedby="any" aria-labelledby="new-invoice-title">
  <form method="post" action="/invoices">
    <section>
      <header>
        <h2 id="new-invoice-title">New invoice</h2>
        <button type="button" data-variant="ghost" data-size="sm"
          aria-label="Close" data-tooltip data-placement="end"
          commandfor="new-invoice"
          command="close"><i aria-hidden="true">close</i></button>
      </header>
      <div class="stack">
        <div>
          <label for="client">Client</label>
          <input id="client" name="client" placeholder="Brightline Studio" required>
        </div>
      </div>
      <footer>
        <button type="button" data-variant="ghost" commandfor="new-invoice"
          command="close">Cancel</button>
        <button type="submit" data-variant="primary">Send invoice</button>
      </footer>
    </section>
  </form>
</dialog>
```

After success, the server redirects, and the next page shows the result as
[Callout](#callout) describes. After an error, the server returns a normal page
with the form in `main`, the values and the linked error notes. It does not
return the dialog, because a server cannot open a modal dialog without a script.

### Menu and popover

A `menu` with `popover` is a menu. Each child is an `li`. A `div` with `popover`
is a panel with no list styles. A button opens either with `popovertarget`. The
value `data-placement="end"` aligns the panel to the end edge of the button. The
custom property `--popover-width` sets the width of a panel. A link with
`aria-current` shows the picked item. From 769px, if no position around the
button fits, the browser centres the panel in the viewport.

```html
<button type="button" data-size="sm" popovertarget="range">Last 90 days</button>
<menu id="range" popover data-placement="end">
  <li><a href="#">This month</a></li>
  <li><a href="#" aria-current="true"><span>Last 90 days</span><i aria-hidden="true">check</i></a></li>
</menu>
<div id="notifications" popover data-placement="end"
  style="--popover-width: 340px">
  <p>Notifications</p>
</div>
```

The kit styles `menu[popover] > li > a` as flat rows. For command buttons and
POST actions in the same menu, add opt-in page CSS with
`data-page-menu-actions`. Put a `<form method="post">` inside the `li` for a
standalone menu, or use `<button type="submit" form="id">` targeting an
external `<form id="...">` when the menu itself is inside a form (HTML forbids
nested forms). A button with `command="show-modal"` closes the menu and a POST
submission navigates, whereas a button with `popovertarget` that opens a
manual toast leaves the menu open.

```html
<style>
menu[popover][data-page-menu-actions] > li > form {
  margin: 0;
}
menu[popover][data-page-menu-actions] > li > button,
menu[popover][data-page-menu-actions] > li > form > button {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-3);
  inline-size: 100%;
  min-block-size: 0;
  padding-block: var(--space-2);
  padding-inline: var(--space-3);
  border: 0;
  border-radius: var(--item-radius);
  background-color: transparent;
  text-align: start;
  white-space: normal;
  font-size: var(--font-size-body-2);
  line-height: var(--line-height-body-2);
  font-weight: var(--font-weight-regular);
}
menu[popover][data-page-menu-actions] > li > button:not([data-variant="danger"], :disabled, [aria-disabled="true"]),
menu[popover][data-page-menu-actions] > li > form > button:not([data-variant="danger"], :disabled, [aria-disabled="true"]) {
  color: var(--color-text-primary);
}
menu[popover][data-page-menu-actions] > li > button > i,
menu[popover][data-page-menu-actions] > li > form > button > i {
  font-size: var(--icon-size-3);
  margin: 0;
  color: var(--color-text-secondary);
}
menu[popover][data-page-menu-actions] > li > button > i:last-child:not(:first-child),
menu[popover][data-page-menu-actions] > li > form > button > i:last-child:not(:first-child) {
  margin-inline-start: auto;
}
menu[popover][data-page-menu-actions] > li > button:is([data-variant="danger"], :disabled, [aria-disabled="true"]) > i,
menu[popover][data-page-menu-actions] > li > form > button:is([data-variant="danger"], :disabled, [aria-disabled="true"]) > i {
  color: inherit;
}
@media (hover: hover) and (pointer: fine) {
  menu[popover][data-page-menu-actions] > li > button:hover:not(:disabled, [aria-disabled="true"]),
  menu[popover][data-page-menu-actions] > li > form > button:hover:not(:disabled, [aria-disabled="true"]) {
    background-color: var(--color-bg-surface);
  }
}
@media (pointer: coarse) {
  menu[popover][data-page-menu-actions] > li > button:active:not(:disabled, [aria-disabled="true"]),
  menu[popover][data-page-menu-actions] > li > form > button:active:not(:disabled, [aria-disabled="true"]) {
    background-color: var(--color-bg-surface);
  }
}
</style>
<button type="button" data-size="sm" popovertarget="actions">Actions</button>
<menu id="actions" popover data-placement="end" data-page-menu-actions>
  <li><a href="#profile"><i aria-hidden="true">person_outline</i>Profile</a></li>
  <li><button type="button" aria-haspopup="dialog" commandfor="rename-item" command="show-modal"><i aria-hidden="true">edit</i>Rename</button></li>
  <li><form method="post" action="/logout"><button type="submit"><i aria-hidden="true">logout</i>Sign out</button></form></li>
  <li><button type="submit" form="archive-form" data-variant="danger"><i aria-hidden="true">delete</i>Delete</button></li>
  <li><button type="button" disabled><i aria-hidden="true">block</i>Unavailable</button></li>
</menu>
<form id="archive-form" method="post" action="/archive"></form>
<dialog id="rename-item" aria-labelledby="rename-item-title">
  <section><h2 id="rename-item-title">Rename item</h2></section>
</dialog>
```

### Tooltip

A button or a link with `aria-label` shows a tooltip when it has `data-tooltip`.
The attribute takes free text. An empty value shows the `aria-label` text. The
tooltip shows below the control. The value `data-placement="up"` puts it above.
The value `data-placement="end"` aligns it to the end edge. The list
`data-placement="up end"` does both.

The tooltip stays in the window and outside each scroll box. If it has no room, it shows
on the other side of the control. An older browser than Chrome 144, Firefox 148 or Safari 26
cuts a tooltip near an edge. There, select the placement that has room. Each browser
does the same if the control and the page have different text directions.

The CSS tooltip disappears when the pointer leaves the control. Esc does not
hide it while focus stays on the control. Put essential instructions in visible
text next to the control.

```html
<button type="button" data-variant="ghost" data-size="sm"
  aria-label="Edit INV-0149"
  data-tooltip="Edit"><i aria-hidden="true">edit</i></button>
<a href="#" data-variant="ghost" data-size="sm" aria-label="Download INV-0149"
  data-tooltip="Download"
  data-placement="up end"><i aria-hidden="true">download</i></a>
<button type="button" data-variant="ghost" data-size="sm"
  aria-label="Duplicate INV-0149"
  data-tooltip=""><i aria-hidden="true">content_copy</i></button>
```

### Toast

A popover with `role="status"` or `role="alert"` is a toast. A button with
`popovertarget` shows it. Use `popover="manual"` so that the toast stays until
the user closes it. Show one toast at a time, because all toasts have the same
place.

```html
<button type="button" popovertarget="sent"
  popovertargetaction="show">Send reminder</button>
<div id="sent" popover="manual" role="status">
  <i aria-hidden="true">check</i>
  <p>Reminder sent. You'll hear when it's opened.</p>
  <button type="button" data-variant="ghost" data-size="sm" aria-label="Close"
    popovertarget="sent"
    popovertargetaction="hide"><i aria-hidden="true">close</i></button>
</div>
```

A toast that arrives in a response, for example in an HTMX swap, stays closed. Only a
button or a script opens it. To show the result of a request without a page load, use
a [callout](#callout). Put an empty region with `role="status"` in the page from the
start, and swap the callout into it. A screen reader then reads the result.

```html
<!-- In the page from the start -->
<div id="result" role="status"></div>

<!-- The response, which goes into #result -->
<div class="callout" data-tone="success">
  <i aria-hidden="true">check</i>
  <p>Reminder sent.</p>
</div>
```

## Data display

### Table

A `table` needs no class. For a wide or stacked table, use a scrollable `div`
with `role="region"`, `aria-labelledby` and `tabindex="0"`. Put the table directly
inside this region. The kit uses this parent to measure the available width.
A popover, or another parent that fits its content, gets only 14rem from the
region. For a wider table, give that parent a width in the page CSS.
With `data-stack`, rows become cards when the region is no wider than
`max(768px, 48rem)`. Larger root text can make the table stack in a wider
region. The same limit applies to `data-hide="stacked"` and `data-fold`.
Except in a [packet preview](#packet), the printed table keeps its columns
and hides its fold cells.
Keep the column headers in `thead`. When the table stacks, screen readers
can still read the headers, but keyboard users cannot see the focus there.
Put sort controls outside the table. Keep links, form controls and
`details` elements out of `thead`.

A stacked table keeps its `role` attributes. In a stacked row, a `td` with
`data-label` is a line of the card, with the label at the start. In a region
narrower than 16rem, a value that does not fit beside its label goes below it. A `td` with
`data-hide="stacked"` hides. Keep links and form controls out of these cells.
Each other `td` stays on the top line, for example the checkbox, the title and
the amount. A top-line cell grows to fill the room, unless it holds a form
control, a button, a `details` or only a `data` element.

A `tfoot` stacks as the body does, so each of its rows is a card. A `th` with
`scope="row"` and `role="rowheader"` stays on the top line of its card, in bold.

```html
<div role="region" aria-labelledby="inv-caption" tabindex="0">
  <table role="table" data-stack>
    <caption id="inv-caption" class="visually-hidden">All invoices</caption>
    <thead role="rowgroup">
      <tr role="row">
        <th role="columnheader">Invoice</th>
        <th role="columnheader">Due</th>
        <th role="columnheader">Status</th>
        <th role="columnheader">Amount</th>
        <th role="columnheader"><span class="visually-hidden">Actions</span></th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row">
        <td role="cell"
          data-label="Invoice"><a href="#"><b>INV-0144</b></a> <small>Oct 28</small></td>
        <td role="cell"
          data-label="Due"><span><time datetime="2026-11-11">Nov 11</time> <small data-tone="danger">5 days late</small></span></td>
        <td role="cell"
          data-label="Status"><span class="badge" data-tone="danger">Overdue</span></td>
        <td role="cell"
          data-label="Amount"><data value="1980">$1,980.00</data></td>
        <td role="cell" data-label="Actions"><span class="cluster">
          <button type="button" data-variant="ghost" data-size="sm" aria-label="Edit INV-0144" data-tooltip="Edit" data-placement="up"><i aria-hidden="true">edit</i></button>
        </span></td>
      </tr>
    </tbody>
    <tfoot role="rowgroup">
      <tr role="row">
        <th role="rowheader" scope="row" colspan="3">Total</th>
        <td role="cell"
          data-label="Amount"><data value="1980">$1,980.00</data></td>
        <td role="cell" data-hide="stacked"></td>
      </tr>
    </tfoot>
  </table>
</div>
```

A cell that holds only a `data` element is a number. It is bold and lines up at
the end. A header that holds only a `visually-hidden` span shrinks to its
content. A row that holds a link, a button or a control highlights on hover.

To compare amounts, set `data-bars` on the table to a positive maximum.
All bars use this scale and appear below the amounts in both columns and
cards. In a `tbody` cell, put a single `data` element directly inside the `td`.
Put the raw number in `value` and the formatted amount in the text.

```html
<table data-bars="6400">
  <caption>Invoice amounts</caption>
  <tbody>
    <tr><th scope="row">INV-0149</th><td><data value="950">$950.00</data></td></tr>
    <tr><th scope="row">INV-0148</th><td><data value="1250">$1,250.00</data></td></tr>
  </tbody>
</table>
```

A negative, empty or nonnumeric value leaves the bar empty. A value above
the maximum fills the bar. If the `value` attribute is absent, no bar appears.
In print, in forced colors and in browsers without typed CSS `attr()` support,
the amounts stay visible without bars.

On a table, use `data-variant="striped"`, `data-variant="bordered"`,
`data-variant="plain"` or [`data-variant="packet"`](#packet). The value `data-size="sm"`
makes the cells compact. The `data-label` attribute takes free text. The
`data-stack` attribute takes no value. A striped table does not count a row with
`hidden`, so a filter keeps the stripes alternate.

A `th` with `aria-sort="ascending"` or `aria-sort="descending"` shows an arrow after
its text. A stacked table shows no headers, so it shows no arrow.

The `data-fold` attribute goes on a `details` in a cell of a stacked table. It
folds the row until the `details` opens. The fold cell shows only while the
table is stacked. Do not give the fold cell a `data-label`, because the closed
row hides each cell that has one. Keep the `summary` and fold content inside
`details[data-fold]`. For an action that must stay visible at all widths,
use a separate `td` without `data-label` or `data-hide`.

```html
<div role="region" aria-label="Orders" tabindex="0">
  <table role="table" data-stack data-variant="striped" data-size="sm"
    aria-label="Orders">
    <tbody role="rowgroup">
      <tr role="row">
        <td role="cell">HT-104820</td>
        <td role="cell" data-label="Total">$56.50</td>
        <td role="cell">
          <details data-fold>
            <summary><span class="visually-hidden">Details of HT-104820</span></summary>
          </details>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

When a stacked table holds long translated labels or values at 200% text size or
320px width, add page CSS to place each label above its value and allow wrapping:

```html
<style>
@container alloy-table (inline-size <= 24rem) {
  [data-page-reflow] > :is(tbody, tfoot) > tr > :is(td, th)[data-label] {
    flex-direction: column;
    align-items: start;
    gap: var(--space-1);
    text-align: start;
  }
  [data-page-reflow] > :is(tbody, tfoot) > tr > :is(td, th)[data-label] > * {
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  [data-page-reflow] > :is(tbody, tfoot) > tr > :is(td, th)[data-label] > .cluster {
    justify-content: start;
  }
  [data-page-reflow] > :is(tbody, tfoot) > tr > :is(td, th),
  [data-page-reflow] :is(time, data, .badge) {
    min-inline-size: 0;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  [data-page-reflow] .badge {
    block-size: auto;
  }
}
</style>
<div role="region" aria-label="Invoices" tabindex="0">
  <table role="table" data-stack data-page-reflow>
    <tbody role="rowgroup">
      <tr role="row">
        <td role="cell">INV-0144</td>
        <td role="cell" data-label="Payment deadline"><time datetime="2026-11-11">Nov 11</time></td>
        <td role="cell" data-label="Amount"><data value="1980">$1,980.00</data></td>
      </tr>
    </tbody>
  </table>
</div>
```

### Compare

Use `.compare` to show records side by side. Put the switch immediately before
a named, focusable region. Put one [table](#table) directly inside the region.
Use one header row and one cell per field in each body row.

```html
<label class="compare"><input type="checkbox" role="switch" aria-controls="routes">Compare routes</label>
<div role="region" aria-label="Walking routes" tabindex="0">
  <table id="routes">
    <thead>
      <tr><th scope="col">Route</th><th scope="col">Length</th><th scope="col">Terrain</th></tr>
    </thead>
    <tbody>
      <tr><td>Lake</td><td>3 km</td><td>Flat</td></tr>
      <tr><td>Ridge</td><td>5 km</td><td>Hilly</td></tr>
    </tbody>
  </table>
</div>
```

When the switch is on, read each route down a column on screen. In regions
at least `11.75rem` wide, field names stay at the inline start as you scroll
horizontally. In narrower regions, they scroll with the records. The wide table cells
stay visible and the fold cells stay hidden. Turn the switch off to restore
the original layout, including any stacking and folds.

The switch does not sort the rows. Screen readers, keyboard navigation and
form submission keep the source order. Print uses the ordinary table layout.
You need no script, second copy of the data or field count.

### Shortlist

Use `.shortlist` to review checked rows without a script or a server request.
Give the wrapper an `id` and `tabindex="-1"`. Put the table directly inside it
or inside a direct child with `role="region"`.

```html
<h2 id="all" tabindex="-1">Invoices</h2>
<a href="#selected">Review selection</a>
<section class="shortlist" id="selected" tabindex="-1" aria-label="Invoices">
  <a href="#all">Edit selection</a>
  <table>
    <thead>
      <tr><th scope="col">Select</th><th scope="col">Invoice</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><input type="checkbox" aria-label="Select INV-0143"></td>
        <td>INV-0143</td>
      </tr>
      <tr>
        <td><input type="checkbox" aria-label="Select INV-0149"></td>
        <td>INV-0149</td>
      </tr>
    </tbody>
  </table>
  <output aria-hidden="true"></output>
</section>
```

Reserve the first column for selection. In each `tbody` row, put one checkbox
directly in the first cell (`td`). If you use a `label`, put it directly in
that cell and put the checkbox directly in the label.

While the wrapper matches `:target`, the selection is read-only. The table
hides unchecked rows and the selection column, including its header. Other
cells and links work as before. Keep the edit link outside the table so it
works even when no rows are checked. Follow it to show all rows again.
The checkboxes stay in the document and keep their state. The URL does
not include the selection.

For a visual count of checked rows, put an empty `output` with
`aria-hidden="true"` immediately after the table. If you use a region, keep
the output inside it. This optional CSS counter does not change form data.
Do not rely on it for announcements.

### Packet

To print one sheet per selected record, set `data-variant="packet"` on a
[shortlist](#shortlist) table. When the link targets the shortlist, each
checked row becomes a sheet with its fields in a single column. In print,
each record starts on a new page. A long record can continue on more pages.
Outside the preview, the table keeps its usual screen and print layout.

Use one `tbody` with the same columns in each row. Omit the footer, folds
and Compare switch. Keep the column headers and the table roles shown below.
To show a field name on the sheet, add `data-label` to its cell.

```html
<h2 id="trips" tabindex="-1" data-hide="print">Field trips</h2>
<a href="#sheets" data-hide="print">Preview trip sheets</a>
<section class="shortlist" id="sheets" tabindex="-1" aria-label="Trip sheets">
  <a href="#trips" data-hide="print">Edit selection</a>
  <div role="region" aria-label="Field trips" tabindex="0">
    <table role="table" data-stack data-variant="packet">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Select</th>
          <th role="columnheader" scope="col">Trip</th>
          <th role="columnheader" scope="col">Note</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr role="row">
          <td role="cell"><input type="checkbox" aria-label="Select museum"></td>
          <td role="cell" data-label="Trip">Museum</td>
          <td role="cell" data-label="Note">
            <div contenteditable="plaintext-only" role="textbox"
              aria-multiline="true" aria-label="Museum note">Meet at the east gate.</div>
          </td>
        </tr>
        <tr role="row">
          <td role="cell"><input type="checkbox" aria-label="Select gardens"></td>
          <td role="cell" data-label="Trip">Gardens</td>
          <td role="cell" data-label="Note">Bring water.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

Use `data-hide="print"` on controls and other page content to keep them
off the printed sheets. Use your page CSS to hide fields in the list
that you want to show only in the preview.

In Ledger, open **Overdue**. Check the invoices. Select **Preview letters**.
If necessary, edit a note before you use the browser's **Print** command.
The optional plain text box grows as you type in the preview. Older browsers
can show the default note as read-only. Edits stay on the page. semantik
does not save, submit or send them.

### Card, badge and avatar

The class `.card` is a raised surface with padding. A heading that is a child of
the card, or of its `header`, has the card title size. The class `.badge` is a
short status label. A badge without a [tone](#tones) is neutral. The class `.avatar`
is a round picture or initials. The value `data-size="sm"` makes it smaller. A
`button` can be an avatar.

```html
<section class="card" aria-labelledby="top-clients">
  <header>
    <h2 id="top-clients">Top clients</h2>
    <small>Last 90 days</small>
  </header>
  <p>
    <span class="badge"
      data-tone="success"><i aria-hidden="true">check_circle</i>Paid</span>
    <span class="avatar" data-size="sm"
      data-tone="info"><i aria-hidden="true">visibility</i></span>
    <button type="button" class="avatar" aria-label="Account">AM</button>
  </p>
</section>
```

In a `.grid` with `data-variant="aligned"`, the parts of the cards in one row line up: the
titles, then the texts, then the footers. A part is an element that is a direct child of a
card. Do not put text in the card without an element, because it can cover another part.
Give the cards the same classes, and the same parts in the same order. A card shows its
parts in one column, also with the class `.cluster` or `.grid`.

A card can have six parts at most. If a card has more, the grid does not line them up. A
`footer` at the end of a card goes on the last row.

```html
<div class="grid" data-variant="aligned" style="--grid-min: 14rem">
  <article class="card">
    <h3>Solo</h3>
    <p>One seat.</p>
    <footer><a href="/solo" data-variant="secondary">Choose Solo</a></footer>
  </article>
  <article class="card">
    <h3>Team, with shared clients and invoices</h3>
    <p>Ten seats, and a monthly report for each client.</p>
    <footer><a href="/team" data-variant="primary">Choose Team</a></footer>
  </article>
</div>
```

### Callout

The class `.callout` is a notice in the page flow. It takes a [tone](#tones). A part with
`data-variant="secondary"` in a callout takes the text and border colours of the
tone.

```html
<div class="callout" data-tone="danger">
  <i aria-hidden="true">error_outline</i>
  <p><b>3 invoices are overdue</b>, $4,860 in total.</p>
  <a href="/invoices?status=overdue" data-variant="secondary"
    data-size="sm">Review them</a>
</div>
```

A callout can show the result of a form that the server receives. After the
redirect, the server puts the result in the page `title`. A screen reader reads
the `title` on each navigation. The server also renders a callout first in
`main`. Text that is present at load is not a status change, so this callout has
no `role="status"`.

```html
<title>INV-0150 sent | Invoices | Ledger</title>
...
<div class="callout" data-tone="success">
  <i aria-hidden="true">check_circle</i>
  <p><b>INV-0150 is sent</b> to Okafor Legal.</p>
</div>
```

### Stats and meter

The class `.stats` goes on a `dl`. Each `div` in it holds a `dt` and a `dd`.
By default, each `div` is one stat card. A row holds up to two cards, or four from 993px.
If the values need more space, cards move to the next row.
A `meter` is a share bar. Give it a name with
`aria-labelledby`.

```html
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
<span id="client-1">Lumen Architects</span>
<meter min="0" max="14200" value="14200"
  aria-labelledby="client-1">$14,200</meter>
```

To show how a few parts make up a whole, set `data-variant="split"` on the
`dl`. Put each part in a direct child `div`. Set `--share` to a whole number
of zero or more. Use the same unit for all parts. CSS divides the bar in
proportion to these numbers. You need no total or script.

Give each part a different `data-tone`. Put its name in one `dt` and its exact
value in one `dd`. Each part gets the same space for text, even if its share
is small. Below 14rem of available width, each name sits above its value in
a single column. A zero share leaves a gap but has no bar segment. In forced colours,
the bar can disappear. The labels and values stay visible.

```html
<dl class="stats" data-variant="split">
  <div data-tone="accent" style="--share: 13380">
    <dt>Current</dt>
    <dd><data value="13380">$13,380</data></dd>
  </div>
  <div data-tone="danger" style="--share: 4860">
    <dt>Overdue</dt>
    <dd><data value="4860">$4,860</data></dd>
  </div>
</dl>
```

To compare intervals on one scale, set `data-variant="timeline"` on the `dl`.
Set `--span` to a positive number (default 100). Use one direct child `div` per
row. Put the label in `dt` and the actual values in `dd`. The text must make
sense without lines or colour.

On the server, set `--start` (default 0), `--end` (default `--span`) and optional
`--mark` (default `--start`) on each row. Use numbers in the same unit as
`--span`. semantik does not parse dates. No script is required.

The line is thin from the start to the mark and thick from the mark to the end.
If you omit the mark, the whole line is thick. The line stops at the scale
limits. If the end precedes the start, the line has zero length. The mark
stays within the visible interval.

These room bookings use minutes after 09:00. The mark shows when setup ends.

```html
<dl class="stats" data-variant="timeline" style="--span: 120">
  <div style="--start: 15; --mark: 30; --end: 75">
    <dt>Room A</dt>
    <dd>09:15 to 10:15, setup until 09:30</dd>
  </div>
  <div style="--start: 60; --end: 120">
    <dt>Room B</dt>
    <dd>10:00 to 11:00, no setup</dd>
  </div>
</dl>
```

For a list of names and values inside a card, use page CSS on a plain `dl` with
`div` groups instead of `.stats`:

```html
<style>
[data-page-facts] {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  container-type: inline-size;
  /* Keep a width in a parent that fits its content, for example a popover. */
  contain-intrinsic-inline-size: 14rem;
}
[data-page-facts] > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1) var(--space-4);
  padding-block-start: var(--space-3);
  border-block-start: var(--border-width) solid var(--color-border-subtle);
}
@container (inline-size > 18rem) {
  [data-page-facts] > div {
    grid-template-columns: minmax(0, min(12rem, 40%)) minmax(0, 1fr);
  }
}
[data-page-facts] > div:first-child {
  padding-block-start: 0;
  border-block-start: 0;
}
[data-page-facts] dt {
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
}
[data-page-facts] dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
<dl data-page-facts>
  <div><dt>Start</dt><dd>Saturday 26 December at 22:00</dd></div>
  <div><dt>Time zone</dt><dd>Europe/London</dd></div>
</dl>
```

### Delta

Set `data-variant="delta"` on a `time` or `data` element to show a difference
from a reference date or value. Write the direction and units in the text.
Supply the signed difference as a number without units in `--delta`.
It defaults to zero. semantik does not calculate it from `datetime` or `value`.

Give the elements the same width and the same positive `--span`. This sets
the maximum on each side of zero and defaults to 100.

```html
<div class="stack" style="--span: 5">
  <p>The target temperature is 20 °C.</p>
  <data value="18" data-variant="delta" style="--delta: -2">
    <span>North lab 18 °C</span> <small>2 °C below target</small>
  </data>
  <data value="23" data-variant="delta" style="--delta: 3">
    <span>South lab 23 °C</span> <small>3 °C above target</small>
  </data>
</div>
```

The bar starts at the center mark and uses the text color. Negative values
extend toward the start of the line. Positive values extend toward the end.
These directions reverse in right-to-left text. At zero there is no fill.
Values beyond the scale stop at the edge.

In a table with `data-bars`, the delta replaces the amount bar for that cell.
The text remains readable if print or forced colors hide the scale.

### Week

Set `role="list"` and `data-variant="week"` on an `ol`. Give the list a name.
Supply seven consecutive days in order, one direct `li` per day. Start each
item with a `time` element with a `datetime` value. Put a link for each event
directly after the date. semantik does not parse dates or sort events.

If the list is narrower than 26rem, it shows only days with events. The
links sit beside the date. At 26rem or wider, all seven days appear. Days
with events get more space. A whole day can wrap onto the next line.
If the week has no events, use a sentence in place of the list.

```html
<ol role="list" data-variant="week" aria-label="Classes, 23 to 29 November 2026">
  <li><time datetime="2026-11-23">Mon 23</time></li>
  <li>
    <time datetime="2026-11-24">Tue 24</time>
    <a href="/classes/drawing">09:00 Drawing</a>
    <a href="/classes/painting">14:00 Painting</a>
  </li>
  <li><time datetime="2026-11-25">Wed 25</time></li>
  <li>
    <time datetime="2026-11-26">Thu 26</time>
    <a href="/classes/printing">10:00 Printing</a>
  </li>
  <li><time datetime="2026-11-27">Fri 27</time></li>
  <li><time datetime="2026-11-28">Sat 28</time></li>
  <li><time datetime="2026-11-29">Sun 29</time></li>
</ol>
```

### Steps

The class `.steps` goes on an `ol` with `role="list"`. It shows how far a process
is. Put `aria-current="step"` on the present step. The steps before it are done,
and the steps after it are later. Without a present step, each step is done. The
shape of the marker shows the state: a disc with a check, a ring with a dot, or an
empty ring.

```html
<ol class="steps" role="list">
  <li>Received <small><time datetime="2026-11-11">Nov 11</time></small></li>
  <li aria-current="step">Packed</li>
  <li>Sent</li>
</ol>
```

An item of `ol.steps` can also hold a `details` element to split one form into
steps that submit in one request. Give each `details` in the list the same
nonempty `name`. Do not put `aria-current="step"` on an item with a `details`.
A link to the first field of another step opens that step, closes the current
step and moves the focus.

The marker follows the fields of its step: a ring with a dot while it is open,
an empty ring while a constraint fails, a disc with a check when nothing is
missing, and a disc with an exclamation sign when a control is invalid. The
check means that nothing is missing, not that a person visited the step.

Each step item is a scope for [form state parts](#form-state-parts). Put a
`data-show="invalid"` part in each `summary` so the words state what the marker
shows; the `summary` keeps its chevron. Put a callout with `data-show="invalid"`
and links to the steps near the submit button, in a region with `role="alert"`
that is always on the page. The browser cannot show a validation prompt inside a
closed step, so without the callout nothing says why the form does not submit.

```html
<form class="stack" method="post" action="/invoices">
  <ol class="steps" role="list">
    <li>
      <details name="invoice-step" open>
        <summary>Client <span data-show="invalid" data-tone="danger">Needs correction</span></summary>
        <div class="stack">
          <div>
            <label for="step-client">Client</label>
            <input id="step-client" name="client" required>
          </div>
          <div>
            <a href="#step-service" data-variant="secondary" data-size="sm">Next: Service</a>
          </div>
        </div>
      </details>
    </li>
    <li>
      <details name="invoice-step">
        <summary>Service <span data-show="invalid" data-tone="danger">Needs correction</span></summary>
        <div class="stack">
          <div>
            <label for="step-service">Service</label>
            <input id="step-service" name="service" required>
          </div>
          <div>
            <a href="#step-note" data-variant="secondary" data-size="sm">Next: Note</a>
          </div>
        </div>
      </details>
    </li>
    <li>
      <details name="invoice-step">
        <summary>Note <span data-show="invalid" data-tone="danger">Needs correction</span></summary>
        <div class="stack">
          <div>
            <label for="step-note">Note (optional)</label>
            <input id="step-note" name="note">
          </div>
        </div>
      </details>
    </li>
  </ol>
  <div role="alert">
    <div class="callout" data-tone="danger" data-show="invalid">
      <p>Check the marked steps: <a href="#step-client">Client</a>, <a href="#step-service">Service</a>.</p>
    </div>
  </div>
  <div>
    <button type="submit" data-variant="primary">Send invoice</button>
  </div>
</form>
```

Closing one `details` when another opens needs Firefox 130; in Firefox 125 to
129, earlier steps stay open. Opening a closed `details` from a fragment link
works in Chrome 123 and in Chromium 159, Firefox 159 and WebKit 27.2. Older
Firefox and Safari releases at the floor do not open a closed `details` from a
link, but a person can always open the `summary`. In WebKit 27.2, a link to a
text input focuses the field without placing a typing caret until focus moves
by `Tab` or a click. The older supported versions and screen readers were not
tested.

### Revision views

The server marks the difference of two versions with `ins` and `del`. The class `.revisions`
goes on the element that holds the text and a `fieldset` of radios as its child. The radio
with `value="revised"` shows the new version: each `del` is absent and each `ins` loses its
mark. The radio with `value="original"` shows the old version. A radio with another value
shows both. An `ins` has a green underline and a `del` has a red line through it. The shape
of the line differs, so no mark depends on colour. In each view, the text that a person
copies and the accessibility tree hold only that version. In print the radios hide and the
chosen view stays.

```html
<form id="view" action="/agreements/7" method="get"></form>
<form action="/agreements/7/decision" method="post">
  <article class="revisions stack">
    <fieldset class="choices">
      <legend>View</legend>
      <label><input type="radio" name="view" value="changes" form="view" checked>Changes</label>
      <label><input type="radio" name="view" value="revised" form="view">Draft 3</label>
      <label><input type="radio" name="view" value="original" form="view">Draft 2</label>
    </fieldset>
    <p>The client pays each invoice in <del>30</del> <ins>45</ins> days.</p>
    <ins><p>The supplier can stop the services after 60 days.</p></ins>
    <ul>
      <li>Travel at cost.</li>
      <li><del>Software licences at cost plus 10%.</del></li>
      <li><ins>Training at cost.</ins></li>
    </ul>
    <table data-variant="striped">
      <thead>
        <tr><th>Service</th><th>Fee</th></tr>
      </thead>
      <tbody>
        <tr><td>Bookkeeping</td><td><del>$900</del> <ins>$950</ins></td></tr>
        <tr><td><del>Quarterly report</del></td><td>$300</td></tr>
        <tr><td><ins>Monthly report</ins></td><td>$150</td></tr>
      </tbody>
    </table>
  </article>
  <button type="submit" data-variant="primary">Approve draft 3</button>
</form>
```

The `form` attribute of the radios names another form, so the approval form does not send
the view. Put a space between a `del` and the `ins` that replaces it. Without it, the two
texts join in the view of the changes.

A table row or a list item cannot be inside an `ins` or a `del`. A row whose first cell has a
`del` child and no `ins` child is a removed row. A row whose first cell has an `ins` child and
no `del` child is an added row. A list item with a `del` child and no `ins` child is a removed
item, and the opposite is an added item. The line goes through the whole row, and the row is
absent in the other version. A striped table counts only the rows of the view.

Limits:

- Give the radios of each `.revisions` on a page their own `name`. If two documents share a
  `name` in one form, or outside a form, a choice in one changes the other. The checker
  reports it.
- Keep form controls out of an `ins` and a `del`, and out of an added or a removed row. A
  control that the view hides still submits. The checker reports the first case.
- The kit does not read the other text of a row or an item. To delete only a part of a first
  cell or of an item, put the `del` in a `span`. The row or the item then stays.
- Page CSS can set `display` on an `ins`, a `del`, or an added or removed row or item from
  Chrome 148, Firefox 150 and Safari 27. In an older browser the part takes the `display` of
  the kit.
- A view change restyles the text in `.revisions`. With 2,000 changed paragraphs it took 10
  to 24 ms in the three browsers. With a striped table of 1,004 rows more, it took 27 ms in
  Chromium, 18 ms in Firefox and 143 ms in WebKit.
- No screen reader was tested.

All parts are in the oldest browsers that the kit supports. The kit tested Chromium 159,
Firefox 159 and WebKit 27.2 only.

### Record range

Use `ol.interval` for a short list of records in a fixed order. Select A and B
in either order. Both ends and each row between them show the part with
`data-show="included"`. If both ends are in one row, only that row shows the
part. If either end is missing, no row shows it.

```html
<form action="/trace">
  <p>Select scans <b id="end-a">A</b> and <b id="end-b">B</b> in either order.</p>
  <ol class="interval" role="list" aria-label="Container scans">
    <li class="cluster">
      <span id="hold">Customs hold</span>
      <label><input type="radio" name="a" value="H2" required checked aria-labelledby="end-a hold"> A</label>
      <label><input type="radio" name="b" value="H2" required aria-labelledby="end-b hold"> B</label>
      <span data-show="included">Included</span>
    </li>
    <li class="cluster">
      <span id="release">Customs release</span>
      <label><input type="radio" name="a" value="R9" required aria-labelledby="end-a release"> A</label>
      <label><input type="radio" name="b" value="R9" required aria-labelledby="end-b release"> B</label>
      <span data-show="included">Included</span>
    </li>
    <li class="cluster">
      <span id="truck">Loaded on truck</span>
      <label><input type="radio" name="a" value="T3" required aria-labelledby="end-a truck"> A</label>
      <label><input type="radio" name="b" value="T3" required checked aria-labelledby="end-b truck"> B</label>
      <span data-show="included">Included</span>
    </li>
  </ol>
  <button type="submit">Trace scans</button>
</form>
```

Reserve two different, nonempty radio names for this list in the form. Put one
radio of each group in each `li`. Put each radio directly in the row or in a
`label` directly in the row. Give both radios the same record ID as their
`value`. Use a different ID for each record. The checker reports a row with
fewer or more than two radios, a pair with different values, or a list with
more than two radio names.

The form sends only the two ends. Here it sends `a=H2&b=T3`. To find the range
between those IDs, the server must use the same record order as the page.
If the order can change, send the list revision too. If the list is empty,
replace the form with a message. No radios remain to block submission.

The CSS has no row limit. Longer lists take more time to update. The test
kept A on the first row and moved B between the last and first rows. It read
the list height after each click to include layout time. Each of three runs
started with four warm-up clicks. The test then measured five sets of 20
clicks per run. The table gives the median of the 15 averages in milliseconds
per click. The times exclude paint and network time. The browsers shared a
test server, so the times varied between runs.

| Rows | Chromium 159 | Firefox 159 | WebKit 27.2 |
| ---: | ---: | ---: | ---: |
| 50 | 1.55 | 8.35 | 3.55 |
| 200 | 10.25 | 19.85 | 27.90 |
| 500 | 42.47 | 50.70 | 136.10 |

The range should work in Chrome 123, Firefox 125 and Safari 17.5. The test
did not run in those versions. Without `:has()`, the radios still submit but
the marks stay hidden. With [`revert-rule`](https://web-platform-dx.github.io/web-features-explorer/features/revert-rule/)
in Chrome 148, Firefox 150 and Safari 27 or later, a visible part keeps the
page's `display` value. Earlier versions use the kit or browser value instead.

### Skeleton

A region with `aria-busy="true"` and `inert` shows its content as bars. Both
attributes are necessary. The value `data-skeleton="whole"` fills an element as
one block. The value `data-skeleton="none"` keeps an element visible.

```html
<section class="card" aria-busy="true" inert>
  <h2 data-skeleton="none">Top clients</h2>
  <p>Lumen Architects</p>
  <span class="avatar"></span>
  <div data-skeleton="whole">
    <p>Alex Morgan</p>
  </div>
</section>
```

## Visibility

The `hidden` attribute hides an element. It wins over page CSS. The `data-hide`
attribute hides an element in a case. Use `data-hide="xs"` to hide at 576px and
narrower. Use `data-hide="md-up"` to hide at 993px and wider. Use
`data-hide="print"` to hide in print. Use `data-hide="stacked"` on a `th` or a
`td` in a stacked table. Keep links and form controls out of cells with
`data-hide="stacked"`.

The class `.visually-hidden` hides an element on screen. Assistive technology
still reads it.

```html
<div data-hide="xs">Hidden at 576px and narrower</div>
<div data-hide="md-up">Hidden at 993px and wider</div>
<div data-hide="print">Hidden in print</div>
<button
  type="button"><span class="visually-hidden">Cart</span><span aria-hidden="true">+</span></button>
```

A link with this class shows while it has the focus. Use it as the first link of a
page, so that a keyboard user can go directly to the content. Give the link a
`data-variant`, because a plain link has no background.

```html
<body>
  <a class="visually-hidden" href="#content" data-variant="secondary">Skip to content</a>
  <div class="shell">
    <header>...</header>
    <main id="content">...</main>
  </div>
</body>
```

## Page CSS

Use page CSS for a one-off that the kit does not have. Page CSS has no layer, so
it wins over each kit rule, except a rule with `!important`, such as `hidden`
and `data-hide`. Start every selector at a data attribute that the page owns. Do
not start a page attribute name with the name of a kit attribute. The checker
reports `data-tones`, for example. Use a `style` attribute only to set a custom
property.

```html
<style>
[data-page-heading] {
  justify-content: space-between;
  align-items: flex-end;
}
[data-page-heading] h1 {
  margin: 0;
}
</style>
<div class="cluster" data-page-heading style="--gap: var(--space-4)">
  <h1>Invoices</h1>
  <button type="button">Export</button>
</div>
```
