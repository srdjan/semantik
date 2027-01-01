# semantik

One stylesheet for HTML that a server renders. The elements carry the look: a
`button` is a button without a class. The kit adds a small vocabulary of 23
classes and 14 data attributes. Dialogs, menus, drawers, tabs, tooltips and
toasts work with scripts off.

semantik knows its own legal HTML. The [checker](#check-markup) tells you when a
name does not exist, when an attribute does nothing, and when the structure is
wrong. [A second stylesheet](#mark-faults-in-the-browser) marks faults in a live
page.

If you use semantik for the first time, read [Your first page with semantik](docs/book.md).
It is a short book in which you build one page.

semantik is a semantic conversion of Alloy CSS 1.3.0 by Fandy Pradana. The
upstream project is at
[github.com/alloyhtml/css](https://github.com/alloyhtml/css). The package is not
published yet.

[![An invoicing app built with semantik: its menus, dialog, toast and tabs open with JavaScript turned off](https://raw.githubusercontent.com/srdjan/semantik/main/media/example.gif)](example.html)

The page in the picture is [example.html](example.html): one HTML file, this
stylesheet and no script.

## Install

The package is not published. Take the files from a clone of this repository:

- `dist/alloy.css` is the readable kit. `dist/alloy.min.css` is the minified
  kit.
- `dist/themes/` holds the optional files: two dark themes, a palette of five more
  hues, and the presets `compact.css` and `round.css`.

Run `npm ci` in the clone before you rebuild or start the dev server. To
rebuild the files once, run `npm run build`. A Sass project can `@use` the entry
file `scss/alloy.scss`.

To see the example and the test pages, run `deno task dev` and open
http://localhost:8080. The home page lists the HTML pages it finds outside
dependency and hidden folders. It omits `reports/`, `demos/approval/`,
`demos/context-audit/blind-artifacts/` and `demos/gif/frame.html`. You can still
open these pages by URL. The task rebuilds `dist/` when a file in `scss/` changes.

## A first page

```html
<link rel="stylesheet" href="/assets/css/alloy.css">

<main class="center" data-width="narrow">
  <section class="card stack" aria-labelledby="settings-title">
    <h1 id="settings-title">Settings</h1>
    <p>Changes save when you press the button.</p>
    <button type="button" data-variant="primary" aria-haspopup="dialog"
      commandfor="saved" command="show-modal">Save</button>
  </section>
</main>

<dialog id="saved" closedby="any" aria-labelledby="saved-title">
  <form method="dialog">
    <section>
      <header>
        <h2 id="saved-title">Saved</h2>
      </header>
      <p>Your settings are saved.</p>
      <footer>
        <button type="button" commandfor="saved" command="close">Close</button>
      </footer>
    </section>
  </form>
</dialog>
```

The Save button opens the dialog. The Close button and the Esc key close it. The
page has no script. The [vocabulary reference](docs/reference.md) lists the full
vocabulary. For an AI tool, [llms.txt](llms.txt) is the short form of the reference.

## Make it yours

Put your brand in one file that the page links after the kit. One colour is enough.

```css
/* my-brand.css */
:root {
  --brand: #0d9488;
  --font-family-base: 'Inter', system-ui, sans-serif;
  --control-radius: 8px;
}
```

You can write the colour in any CSS notation, but it must be opaque. The kit makes the
fills with their hover and pressed colours, the links, the focus ring, the picked
controls, the tabs and the tints from it, for the light and the dark themes.

A button keeps your exact colour, with black or white text. Brand text has a contrast of
4.5:1 or more on each surface of the kit, and a mark such as a picked box has 3:1 or
more. A dark brand can be hard to see as a button on a dark card. Give it a lighter
second value for the dark themes, for example `--brand: light-dark(#1e1b4b, #a5b4fc)`.

A tone works in the same way. `--tone` gives one badge, callout or avatar its own colour.
On a name that you choose, it makes a new tone:

```css
[data-tone="warning"] {
  --tone: #b45309;
}
```

The section [Tones](docs/reference.md#tones) of the vocabulary reference tells you more.
`--brand` and `--tone` need Firefox 128 or Safari 18. An older browser keeps the violet
of the kit, and it shows a new tone as neutral.

Each token that you set yourself wins over the value from `--brand`. Each default below
is the value in `dist/alloy.css`.

| Custom property         | Default                                          | Sets                          |
| ----------------------- | ------------------------------------------------ | ----------------------------- |
| `--brand-primary-1`     | `oklch(54.14% 0.215 291.3deg)`                   | fills                         |
| `--brand-primary-2`     | `oklch(48.39% 0.242 286.03deg)`                  | hover                         |
| `--brand-primary-3`     | `oklch(43.82% 0.2384 282.56deg)`                 | pressed                       |
| `--font-family-base`    | `"Plus Jakarta Sans", system-ui, sans-serif`     | body text                     |
| `--font-family-heading` | the value of `--font-family-base`                | headings                      |
| `--control-radius`      | no declared value; each rule falls back to `4px` | corners of fields and buttons |
| `--color-link`          | `oklch(37.46% 0.1876 286.92deg)`                 | links                         |
| `--color-link-hover`    | `oklch(32.99% 0.1704 286.05deg)`                 | hovered links                 |
| `--color-focus-ring`    | `oklch(32.99% 0.1704 286.05deg)`                 | the keyboard focus ring       |

The dark themes set their own `--color-link`, `--color-link-hover` and
`--color-focus-ring`, and an unlayered `:root` rule in your CSS wins over a
theme. When you set these tokens alongside a dark theme, use
`light-dark(light-value, dark-value)`, so each colour follows the theme that shows.

The kit does not load fonts. The section [Brand](docs/reference.md#brand) of the
vocabulary reference lists the tokens of a brand that you set by hand.

You can also change the type, the corners, the border width, the control heights,
the icon sizes and the motion with tokens. See
[Tokens by group](docs/reference.md#tokens-by-group). Two
[presets](docs/reference.md#presets) set such tokens: `compact.css` for a page with
many rows, and `round.css` for round buttons and fields.

### Dark mode

Link a theme after the kit. The themes are `dist/themes/dark.css`, a soft
graphite, and `dist/themes/midnight.css`, a soft navy. Each file has a
`.min.css` copy.

To follow the device of the visitor:

```html
<link rel="stylesheet" href="/assets/css/alloy.css">
<link rel="stylesheet" href="/assets/css/themes/dark.css"
  media="(prefers-color-scheme: dark)">
```

To make the page always dark, omit the `media` attribute. A theme is a file of
custom property values. To make your own, copy one of these files and change the
values.

A theme file holds the light and the dark values. Put `data-theme="dark"` or
`data-theme="light"` on an element to show that part of the page in the other theme. On
`html`, `data-theme="auto"` follows the device without the `media` attribute.
See [A part in the other theme](docs/reference.md#a-part-in-the-other-theme).

### Icons

The kit includes no icons. A page that uses the Material Icons font imports its
sheet into `layer(icons)`, before the kit link:

```html
<style>
@import url("https://fonts.googleapis.com/icon?family=Material+Icons")
  layer(icons);
</style>
<link rel="stylesheet" href="/assets/css/alloy.css">
```

The layer is necessary. The sheet sets `font-size: 24px` on `.material-icons`. A
sheet without a layer beats every kit icon size.

An icon is an `i` element with `aria-hidden="true"` and no class. The text is the name of the
icon:

```html
<button type="button"><i aria-hidden="true">download</i>Export</button>
```

The class `.material-icons` gives the same icon, so older pages stay correct. An `i` with
another class keeps its own look.

The kit has no icon size classes. The parent of an icon sets its size:

- 12px in a `.badge`.
- 16px in a `.avatar`, in a small button, and in the small text of a `.stats`
  value.
- 20px in a button, in a `.callout` and in a menu item.
- 24px in a button with an `aria-label` that holds only an icon, and 20px when
  that button is small.

An icon in another place keeps the 24px of the sheet. Another icon font needs
`--allow` in the checker.

The kit gives each icon a 1em square box that clips its content. If
the icon font does not load, the name of the icon stays inside that box. The name
does not cover other text and does not widen the layout. With the font, the box
is the size of the glyph.

### Scrollbars

The browser draws its own scrollbars. The kit changes two. A table region has a
thin scrollbar. The tab row of `.tabs` scrolls without a scrollbar.

## Adding it to an existing app

Some of the kit applies before you write a class. In an app that has its own
CSS, these change:

- The reset: `body`, headings, paragraphs, figures, quotes and definition lists
  have no margin and no padding. Lists have no margin. All elements use
  `border-box` sizing. A `fieldset` has no border. Images and video are at most
  as wide as their box. Form controls inherit the font. Tables have collapsed
  borders.
- `body` takes the kit background, text colour and font. `h1` to `h6` take the
  kit sizes, so an `h1` is 40px.
- A heading that wraps gets lines of about equal length. Other text avoids a last
  line of one word in Chrome, Edge and Safari 26. Tables and text areas keep the
  normal line breaks.
- Links take the link colour. Links in paragraphs, quotes, definition descriptions
  and figure captions have an underline. Navigation, menu and button links
  keep their component styles.
- A `ul` or `ol` keeps its markers and a 20px start padding, except with
  `role="list"`, inside `nav`, and as `menu`.
- Keyboard focus shows the kit ring.
- The page stops scrolling while a modal `dialog` is open.
- A `summary` loses the browser marker. It draws a chevron, unless it holds a
  `data-show` part.
- The page uses the light colour scheme. A dark theme changes it.
- These elements have the kit look without a class: `button`, `input`, `select`,
  `textarea`, `label`, `table`, `details`, `summary`, `dialog`, `search`, `menu`
  and `meter`, and each element with the `popover` attribute, except a manual
  popover that is not a toast.
- An `i` with `aria-hidden="true"` and no class is an icon.
- The browser draws file, range and colour inputs and `progress`. The brand
  colours range inputs and `progress`.

Your own CSS without a layer wins over every kit rule, except a declaration with
`!important`. The rules that hide an element use `!important`, for example
`hidden` and `data-hide`. The opacity of a disabled button and the colours and
animation of a skeleton use it too. The kit puts
its rules in six layers, `alloy.reset`, `alloy.tokens`, `alloy.base`,
`alloy.layout`, `alloy.components` and `alloy.utilities`.

These names can collide with the names in your app:

- The classes `.avatar`, `.badge`, `.callout`, `.card`, `.center`, `.choices`,
  `.cluster`, `.compare`, `.float-label`, `.grid`, `.interval`, `.material-icons`,
  `.reader`, `.revisions`, `.shell`, `.shortlist`, `.stack`,
  `.stats`, `.steps`, `.tabs`, [`.tally`](docs/reference.md#tally), `.toggle` and `.visually-hidden`.
- The data attributes `data-bars`, `data-fold`, `data-hide`, `data-label`, `data-placement`,
  `data-show`, `data-size`, `data-skeleton`, `data-stack`, `data-theme`,
  `data-tone`, `data-tooltip`, `data-variant` and `data-width`.
- The custom properties that start with `--color-`, `--font-`, `--space-`,
  `--radius-`, `--shadow-`, `--line-`, `--tone`, `--tint-`, `--ink-`,
  `--brand`, `--control-`, `--field-`, `--check-`, `--switch-`, `--drawer-`,
  `--skeleton-`, `--search-`, `--popover-`, `--grid-`, `--gap`, `--dialog-`,
  `--dash-`, `--choice-`, `--button-`, `--surface-`, `--item-`, `--border-`,
  `--icon-`, `--duration-`, `--busy-`, `--late`, `--share`, `--tallies`, `--tally` or `--touch`.
- The keyframes `skeleton-pulse`, `button-busy`, `show-late` and `show-early`.

## Check markup

Run the checker from your project. Replace `/path/to/semantik` with the path to
your clone of this repository.

```
node /path/to/semantik/bin/cli.mjs check templates/
curl -fsS http://localhost:8080/invoices | node /path/to/semantik/bin/cli.mjs check -
```

The checker reads HTML and template files, or rendered HTML from standard input
with `-`. A complete scan exits with code 0 if it checks at least one file (or
non-empty input) and finds no problems. If it finds problems, it prints each
file, line and problem and exits with code 1.

From Node tests, import `checkHtml` from `bin/check.mjs`:

```js
import { checkHtml } from '/path/to/semantik/bin/check.mjs';

const problems = checkHtml(html, { css: [pageCss], allow: ['my-icon'] });
```

In a project without Node imports, copy `bin/rules.mjs`, `bin/vocabulary.mjs`,
`bin/selectors.mjs` and `dist/alloy.css`. Load the stylesheet once, then check:

```ts
import { checkHtml, loadKit } from './vendor/semantik/bin/rules.mjs';

loadKit(await Deno.readTextFile('vendor/semantik/dist/alloy.css'));
const problems = checkHtml(html);
```

Rendered HTML (`-` or `checkHtml`) parses attributes literally and does not skip
template expressions. The bundled stylesheet is cached for the lifetime of the
process; restart after a rebuild. Both entry points use the same static HTML
parser and named character reference subset below.

A usage error, empty standard input, or a scan that finds no markup files gives
exit code 2. If the scan finds no files, name a file directly or give a folder
that contains markup. The checker accepts an explicitly named file with any
extension. `-` cannot be repeated or combined with file paths.

A folder scan checks linked files and skips linked folders. To scan a linked
folder, give its path directly. If a link cannot be resolved during a scan,
the checker reports its path, checks the remaining files and exits with code 2.

The checker reports these problems:

- A class that the kit does not define. For a 1.x class, the report gives the
  semantic replacement.
- A kit class on an element that the kit does not style with it, for example
  `choices` on a `div`. Page styles and `--css` can add elements.
- A kit `data-*` value that is not in the vocabulary, or an attribute or value on an
  element that never uses it, for example `data-stack` on a `div`.
- A broken markup rule. Examples include `data-tooltip` without `aria-label`,
  a child of `menu[popover]` that is not an `li`, a skeleton region without
  `inert`, a `style` attribute that sets more than a custom property, a nested
  `.toggle`, a `.float-label` whose `label` does not directly follow its field,
  and the page frame `.shell` in a card, a section or another `main`.
- On a complete static or rendered page: a `popovertarget` or `commandfor` that
  names no `id` or targets a duplicate `id` in the same scope, a
  `popovertarget` that targets a unique HTML element without `popover`, a dialog
  `command` on a `button` targeting an element that is not a `dialog`, an
  unreachable `.tabs` panel or tab (including past the 12-tab limit), a row of
  tab radios without a shared nonempty `name` or with mismatched form owners, two
  `.tabs` or `.revisions` whose radios share a `name` and a form owner, or more
  than one `aria-current="step"` in `.steps`. Such a page is an HTML
  document with an `html` element and no server tag outside raw text.
- On a complete page, outside a `template`: a missing ancestor. An element with
  `data-show="focus"` is not in `search`. A form state part is not in a `form`,
  a `fieldset` or a step with `details`. An `ol` with `.steps` outside `nav`
  lacks `role="list"`. A fragment does not show its ancestors, so it gets no
  report without `--in`.
- An empty static `popovertarget` on a `button` or `input`, or an empty static
  `commandfor` on a `button`. Because `checkHtml` and stdin inspect markup
  snapshots, they cannot detect JavaScript-assigned `popoverTargetElement` or
  `commandForElement` properties when the content attribute is empty.
- A form-owned `button` with a static nonempty `popovertarget` or `commandfor`
  whose `type` is not `button` (case-insensitively). On a fragment, this
  applies to buttons inside a `form`; on a complete page, it also follows a
  static `form` attribute to a `form` in the same scope.
- A stacked table that hides a control or cannot stack. Its parent has no
  `role="region"` or no `tabindex`. A `data-hide="stacked"` cell holds a link, a control, or
  `details[data-fold]`. The cell of `details[data-fold]` has `data-label`.
  The `thead` hides a control when the table stacks. A fold cell hides a
  control outside `details[data-fold]` when the table is wide. These two
  checks include links, enabled form controls and the first `summary` of a
  `details` element. If there is no `summary`, they include the default
  control that the browser supplies.
- A page-owned data attribute whose name starts with the name of a kit
  attribute, for example `data-tones`.
- A kit `data-*` attribute that has no effect on its element, for example
  `data-size` on a link without `data-variant`, or a value that no rule names
  for its element, for example `data-variant="aligned"` on a link. A value that
  repeats a default, such as `data-tone="neutral"`, is legal. The CSS of the page counts.
  Give each external stylesheet with `--css`. A fragment has unknown ancestors,
  so the checker reports less there without `--in`.

A server tag inside a start tag (`<% %>`, `<? ?>`, `{{ }}` or `{% %}`) is one
opaque part. In a PHP file, a Blade directive or `{!! !!}` is one too. If it
stands between the attributes, the checker does not report a missing attribute
on that element. The checker skips each value that contains a server tag, also
the class names beside the tag.

For static attribute values, the checker decodes decimal and hexadecimal
character references. With a trailing semicolon, it also decodes
`amp`, `AMP`, `apos`, `gt`, `GT`, `lt`, `LT`, `quot`, `QUOT`, `nbsp`,
`NonBreakingSpace`, `Tab` and `NewLine`. Other names stay literal. The checker
does not compare an `id`, a reference to one, or a radio `name` that contains
another name.

Inline stylesheets and `--css your.css` can add classes and extend the values
and elements for kit attributes. For application attributes such as
`data-page-mode`, styling one state does not restrict other states.

The option `--allow name,name` skips the classes in a comma-separated list, such as the
classes of an icon font.

From your project folder, run `node /path/to/semantik/bin/cli.mjs skill`.
This command installs a short reminder in
`.claude/skills/alloy-css/SKILL.md`. The option `--to folder` sets its folder.
The reminder names the check command that works from your project folder. It also
names `llms.txt`, if the kit is in your project or is a clone. A new run replaces
an earlier reminder. If a different `SKILL.md` exists there, the
command stops without changing it.
The kit's working markup is in [example.html](example.html).

### Check a fragment in its page

A server often sends a fragment, for example the response to an HTMX request.
This button replaces the rows of a table:

```html
<button type="button" hx-get="/rows" hx-target="#rows">Refresh</button>
<table><tbody id="rows"></tbody></table>
```

The fragment does not show the element that receives it. Give the page and the
`id` of that element with `--in`:

```
curl -fsS http://localhost:8080/rows | node /path/to/semantik/bin/cli.mjs check - --in invoices.html#rows
```

The option `--in` applies to standard input and to each path. From Node, use
`checkHtml(fragment, { page: pageHtml, target: 'rows' })`.

A root element of the fragment with the `id` of a page element takes the place
of that element, as with `outerHTML`, a morph or an out-of-band swap. All other
root elements replace the content of the target, as with `innerHTML`. An element
with an `id` from the old content is then part of the new content.

The report shows each problem in the fragment with the line of the fragment. It
also shows page problems that appear after the swap, with the page file and line.
For example, a button in the page may name an `id` that the fragment removes.
Removing the last `:id` binding from an otherwise static page can also reveal an
already broken reference. In `checkHtml`, these page problems have `page: true`.

The checker has these limits. It reads appended content as a replacement. If each
root element has the `id` of a page element, the other content of the target
stays. An out-of-band swap with a selector, and `hx-partial`, have a different
target: check that part alone with its own `--in`.

The target `id` must be static and outside native `<template>` content. When a
fragment replaces the contents of a native `<template>` target, the checker keeps
the new content in that template's scope. A server tag in the page or in the
fragment hides ancestors, so the checker reports no missing ancestor. A fragment
with an `html` element or an unknown target gives exit code 2, and `checkHtml`
throws an error.

### Ask what an element accepts

Before you write an attribute, you can ask which kit attributes an element
accepts. Give the file and the line on which the start tag begins:

```
node /path/to/semantik/bin/cli.mjs check --options invoices.html:12
invoices.html:12  <td>
  data-hide="stacked|xs|md-up|print"
  data-label="text"
  data-show="hover|late|early"
  data-skeleton="none|whole"
  data-theme="light|dark|auto"
  data-tone="neutral|accent|info|success|danger"
```

This cell is in a stacked table. In a plain table, the list has no `data-label`
and no `stacked`. A `|` stands between two values. The words `text` and `number`
stand for a value that you write. If more than one element starts on the line,
the command lists each of them.

To ask before the markup exists, send a sample and name its place with `--in`:

```
echo '<td></td>' | node /path/to/semantik/bin/cli.mjs check --options -:1 --in invoices.html#row-1
```

The list has each attribute that causes no new problem on the element as it is
now. So an attribute that needs a different change first is not in the list. For
example, a button without `aria-label` does not get `data-tooltip`. A fragment
without `--in` has unknown ancestors, so its list is longer. The checker compares
selectors, not the cascade. So a different rule can win over a listed value, for
example `data-tone` on a danger button. The list has no classes.

### Mark faults in the browser

`dist/contract.css` shows illegal markup in a live page. Link it after the kit,
on a development page only:

```html
<link rel="stylesheet" href="dist/contract.css">
```

Each faulty element gets an outline. In the developer tools, `--rule` names the
fault and `--problem` tells you what to do. The file also marks content that
HTMX adds later. In a browser test, this line lists all marked faults:

```js
const faults = await page.evaluate(() => [...document.querySelectorAll('*')].map((element) => getComputedStyle(element).getPropertyValue('--problem')).filter(Boolean));
```

The file has limits. It holds 23 of the rules of the checker, so also run the
checker. CSS cannot compare values, so it does not find different `name` values
in `ol.steps`. It does not find an `aria-label` that has only spaces. It does not
read the content of a `template`. It shows one fault for each element. A hidden
element has no visible outline, for example an item in a closed menu. Look at a
page at a narrow and at a wide width. The test line also lists hidden faults.

## Migrating from Alloy CSS 1.x

semantik replaces the Alloy CSS 1.x utility classes with elements, a few
classes and data attributes. A 1.x page needs new markup. [docs/migration.md](docs/migration.md)
lists each change and tells you what to do.

## Browsers

The floor is Chrome and Edge 123, Firefox 125 and Safari 17.5, and every newer
version. Three features need newer versions:

- The buttons that open and close a dialog use `commandfor` and `command`. They
  need Chrome and Edge 135, Firefox 144 or Safari 26.2. In an older browser, a
  dialog needs another way to open and close.
- An accordion that opens one item at a time needs Firefox 130. In an older
  Firefox, each item opens on its own.
- The colours from `--brand` and `--tone` need Firefox 128 or Safari 18. An older browser
  keeps the colours of the kit.

Other features above the floor degrade to a working page. A menu at 769px and
wider uses anchor positioning from Chrome and Edge 144, Firefox 148 and
Safari 26. Without it, the browser centres the menu in the viewport.
A tooltip uses it too. Without it, a scroll box or the window cuts a tooltip near its edge.

## Performance

The kit uses `:has()` for tabs, toggles, folds and stacked tables. On a large
page, this makes a full style update slower than in Alloy CSS 1.x. In a table of 1,000
rows, a full style update takes 2.3 to 2.9 times as long as in 1.x. In
`node test/performance.mjs --rows 1000`, a checkbox change takes 4 ms in Chromium,
1 ms in Firefox and 2 ms in WebKit. A fold that opens takes 7 ms, 3 ms and 12 ms.

At the 8 rows of the example page, each measured update takes less than 3.4 ms.
All times come from one shared machine.
The archived verification report gives the method and the results.
[Verification report](https://github.com/srdjan/semantik/blob/bfb1435b54cb42c925e4561672555dbeeeec81c1/docs/reports/verification.md)

The archived conversion plan records design decisions and open work.
[Conversion plan](https://github.com/srdjan/semantik/blob/bfb1435b54cb42c925e4561672555dbeeeec81c1/docs/plan.md#open-items)

## Licence

MIT. See [LICENSE](LICENSE).
