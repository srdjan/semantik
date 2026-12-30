# Migrating from Alloy CSS 1.x to semantik

This guide is for the author of a page that uses Alloy CSS 1.x. semantik
replaces the utility classes with elements, 23 classes and 14 data attributes.
semantik has no 1.x compatibility file. A 1.x page needs new markup.

The [vocabulary reference](reference.md) lists the full semantik
vocabulary. This guide does not repeat it.

A 1.x class appears in this guide as a code span without a dot, for example
`text-muted`. A sample of 1.x markup has the label "1.x" in its code fence.

## Warning: the center classes

In 1.x, the classes `center`, `center-x` and `center-y` centre an element with
absolute position. semantik has a `.center` class with another meaning: a centred
column with a maximum width. The checker accepts `center`, so a 1.x page changes
without a report.

Search your pages for `center` before you switch. Replace each 1.x use with page
CSS:

```html 1.x
<div class="absolute center">Loading</div>
```

```html
<style>
[data-page-loading] {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  transform: translate(-50%, -50%);
}
</style>
<div data-page-loading>Loading</div>
```

## Steps

1. Link the semantik sheet. Replace the 1.x link with `dist/alloy.css`, and link a
   theme after it if you use one.
2. Import the icon sheet into `layer(icons)`, before the kit link. The sample is
   below.
3. Run `node /path/to/semantik/bin/cli.mjs check templates/` from your project.
   Replace `/path/to/semantik` with the path to your clone. The checker lists
   each 1.x class with its semantic replacement.
4. Replace each class that the checker lists. Use the tables below to choose
   between an element, a class and a data attribute.
5. Move each one-off look to page CSS. Start every selector at a data attribute
   that your page owns, for example `data-page-quiet`. Do not start that name
   with the name of a kit attribute. The sample is below.
6. Read the section "Deliberate changes". Check each page that one of the
   changes can affect.

Step 2 needs the layer because an icon sheet without a layer sets
`font-size: 24px` on `.material-icons`. That rule beats every kit icon size.

```html
<style>
@import url("https://fonts.googleapis.com/icon?family=Material+Icons")
  layer(icons);
</style>
<link rel="stylesheet" href="/assets/css/alloy.css">
```

A page rule for step 5:

```html
<style>
[data-page-quiet] {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-muted);
}
</style>
<ul role="list">
  <li data-page-quiet>Overview</li>
</ul>
```

## An example

A 1.x card with a button:

```html 1.x
<div class="bg-raised border border-subtle rounded-8 padding-24">
  <h1 class="h4 font-weight-700 text-primary margin-bottom-8">Settings</h1>
  <p
    class="text-body-2 text-secondary margin-bottom-20">Changes save when you press the button.</p>
  <button type="button"
    class="button bg-primary-1 border-primary-1 text-white hover-bg-primary-2 hover-border-primary-2">Save</button>
</div>
```

The same card in semantik:

```html
<section class="card stack" aria-labelledby="settings-title">
  <h1 id="settings-title">Settings</h1>
  <p>Changes save when you press the button.</p>
  <button type="button" data-variant="primary">Save</button>
</section>
```

## Mapping by 1.x file

The first column names a file of the Alloy CSS 1.x Sass source. The second column names
the semantic replacement.

| 1.x file                                                                              | semantik                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_tokens.scss`, `_variable.scss`, `_mixin.scss`                                       | Custom properties in the `alloy.tokens` layer, in three tiers and a tone tier. The mixins are internal. Use the tokens in page CSS.                                                                        |
| `_reset.scss`                                                                         | The `alloy.reset` layer resets margins by element type, not on every element. The `alloy.base` layer holds the body and the focus ring.                                                                    |
| `_typography-component.scss`                                                          | The `alloy.base` layer styles headings, lists, `pre`, `code` and `hr`. A link has the link colour. A list with `role="list"` has no markers: this replaces `ul-unstyled`.                                  |
| `_typography-utility.scss`                                                            | Text-level elements and component context. The `h1` to `h6` classes go away: write the element.                                                                                                            |
| `_text-color.scss`, `_background-color.scss`, `_border.scss`                          | Component rules and `data-tone`. There are no colour classes. Pick the tone by meaning.                                                                                                                    |
| `_scroll-locked.scss`                                                                 | No change. The page stops scrolling while a modal `dialog` is open.                                                                                                                                        |
| `_hidden.scss`                                                                        | The `hidden` attribute, `data-hide`, and `.visually-hidden`. See the class table below.                                                                                                                    |
| `_container.scss`                                                                     | `.center`. Add `data-width="narrow"` for the 960px column.                                                                                                                                                 |
| `_flex.scss`                                                                          | `.stack`, `.cluster` and `.grid`. Set the gap with the custom property `--gap`.                                                                                                                            |
| `_spacing.scss`, `_size.scss`, `_border-radius.scss`, `_shadow.scss`, `_opacity.scss` | Component rules and tokens. There are no classes. Write a one-off in page CSS.                                                                                                                             |
| `_positioning.scss`                                                                   | Component rules for the sticky header and the sticky drawer column. There are no classes. semantik has no sticky table header.                                                                             |
| `_overflow.scss`                                                                      | A table region owns its overflow and has a thin scrollbar. The tab row of `.tabs` hides its scrollbar. The class `scrollbar-thin` is removed.                                                              |
| `_scroll-snap.scss`                                                                   | Removed. Page CSS sets scroll snap where a page needs it.                                                                                                                                                  |
| `_animate.scss`                                                                       | Removed. Dialogs, popovers, menus, drawers and toasts animate themselves with `@starting-style`.                                                                                                           |
| `_background-image.scss`                                                              | Removed. Page CSS sets a background image.                                                                                                                                                                 |
| `_button.scss`                                                                        | The `button` element, `input` of type submit, button or reset, and a link with `data-variant`. Use `data-variant` and `data-size`. Use `disabled` to prevent activation. The state `aria-disabled="true"` changes the appearance and exposes the state to assistive technology. The application must still prevent activation. |
| `_form.scss`                                                                          | `input`, `select` and `textarea` by element. States come from `aria-invalid="true"`, `:user-invalid`, `disabled` and `readonly`. A checkbox, a radio and a switch are native inputs. `.float-label` stays. |
| `_choice.scss`                                                                        | `.choices` on a `fieldset`, with one `label` for each option.                                                                                                                                              |
| `_details.scss`                                                                       | A `summary` draws its own chevron. `data-show="open"` and `data-show="closed"` replace `show-when-open` and `show-when-closed`. The class `rotate-when-open` goes away.                                    |
| `_toggle.scss`                                                                        | `.toggle` with `data-show="on"`, `data-show="off"` and `data-show="on-narrow"`.                                                                                                                            |
| `_tabs.scss`                                                                          | `.tabs` with a `role="radiogroup"` row and `section` panels.                                                                                                                                               |
| `_show-on-parent.scss`                                                                | `data-show="hover"` and `data-show="focus"`. The shell header `search` replaces `fullscreen-on-focus-sm`. The first `button` inside it, with `popovertargetaction="hide"`, replaces `close-fullscreen`. `icon-until-focus-sm` is removed.                                         |
| `_dialog.scss`                                                                        | The `dialog` element. `data-placement="end"` replaces `dialog-end`.                                                                                                                                        |
| `_drawer.scss`                                                                        | A `nav` or `aside` with `popover`, as a child of `.shell`. `data-placement="end"` replaces `drawer-end`.                                                                                                   |
| `_menu.scss`                                                                          | A `menu` with `popover` is a menu. A `div` with `popover` is a panel. Each child of a menu is an `li`.                                                                                                     |
| `_toast.scss`                                                                         | A popover with `role="status"` or `role="alert"`.                                                                                                                                                          |
| `_tooltip.scss`                                                                       | `data-tooltip` on a button or link that has an `aria-label`. The `tip` child element is removed.                                                                                                           |
| `_table.scss`                                                                         | The `table` element. Use `data-variant`, `data-size`, `data-stack`, `data-hide="stacked"` and `details` with `data-fold`. A `div` with `role="region"` and `tabindex` scrolls the table.                   |
| `_skeleton.scss`                                                                      | A region with `aria-busy="true"` and `inert`. Use `data-skeleton` on its children.                                                                                                                         |
| `themes/dark.scss`, `themes/midnight.scss`, `themes/_dark-extras.scss`                | The files `dist/themes/dark.css` and `dist/themes/midnight.css`. They swap tokens. The roles of `--tint-*`, `--tint-border-*` and `--ink-*` stay.                                                          |

A short sample of three 1.x parts and their semantic form follows. The 1.x disclosure
row:

```html 1.x
<details id="open-details" open class="border border-subtle rounded-8">
  <summary class="flex flex-items-center flex-justify-between padding-12">
    <span class="text-body-2 font-weight-600 text-primary">An open row</span>
    <span class="show-when-closed">Show</span>
    <span class="show-when-open">Hide</span>
  </summary>
  <div
    class="padding-x-12 padding-bottom-12 text-body-2 text-secondary">Details of the open row.</div>
</details>
```

The semantik disclosure row:

```html
<details open>
  <summary>An open row<span data-show="closed">Show</span><span data-show="open">Hide</span></summary>
  <div>Details of the open row.</div>
</details>
```

The 1.x toggle button:

```html 1.x
<label class="toggle">
  <input type="checkbox" aria-label="Save">
  <span
    class="show-when-off button flex flex-items-center bg-raised border-subtle text-primary font-weight-600 padding-x-16">Save</span>
  <span
    class="show-when-on button flex flex-items-center bg-red-light-1 border-red-light-3 text-red-1 font-weight-600 padding-x-16">Saved</span>
</label>
```

The semantik toggle button:

```html
<label class="toggle">
  <input type="checkbox" aria-label="Save">
  <span data-variant="secondary" data-show="off">Save</span>
  <span data-variant="primary" data-show="on">Saved</span>
</label>
```

The 1.x orders table:

```html 1.x
<table class="table table-stack-sm" role="table" aria-label="Orders">
  <thead role="rowgroup">
    <tr role="row">
      <th role="columnheader">Order</th>
      <th role="columnheader">Total</th>
      <th role="columnheader"
        class="hidden-sm-greater"><span class="visually-hidden">Details</span></th>
    </tr>
  </thead>
  <tbody role="rowgroup">
    <tr role="row">
      <td role="cell" class="equal">HT-104820</td>
      <td role="cell" data-label="Total">$56.50</td>
      <td role="cell" class="hidden-sm-greater">
        <details class="expand-row">
          <summary><span class="visually-hidden">Details of HT-104820</span><span class="rotate-when-open" aria-hidden="true">v</span></summary>
        </details>
      </td>
    </tr>
  </tbody>
</table>
```

The semantik orders table:

```html
<div role="region" aria-label="Orders" tabindex="0">
  <table role="table" data-stack aria-label="Orders">
    <thead role="rowgroup">
      <tr role="row">
        <th role="columnheader">Order</th>
        <th role="columnheader">Total</th>
        <th
          role="columnheader"><span class="visually-hidden">Details</span></th>
      </tr>
    </thead>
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

## Mapping by 1.x class

These 1.x classes need a mapping by use, not by file.

| 1.x class                                                                                                         | semantik                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `text-muted` on `span`, `p` or `div`                                                                              | `small`, or the muted part of a component, for example the head row of a table or the count in a tab label.                                                |
| `text-muted` on `a`, `button` or `i`                                                                              | Nothing. A ghost button, a nav link and an icon inherit their colour from the component rule.                                              |
| `text-muted` on `tr`                                                                                              | The table rule for the head row, or page CSS.                                                                                               |
| `text-secondary`                                                                                                  | The secondary part of a component, `small`, or page CSS. In the example page, the uses were on `span`, `td`, `i`, `p`, `div` and `button`. |
| `font-weight-600`                                                                                                 | `b` for visual weight, `strong` for importance, or the component, for example a button, a tab label or the current nav link.                                           |
| `text-nowrap`, `text-tabular`                                                                                     | `time` and `data`. They do not wrap and use tabular figures. A `.badge` and a button do not wrap.                                          |
| `a`, `a-color-reset`                                                                                              | Nothing. A link has the link colour. Nav links, menu items and button links reset it in their component rules.                             |
| `equal`                                                                                                           | `.grid`, or the top line of a stacked table row, which shares its width equally.                                                           |
| `ul-square`                                                                                                       | Page CSS.                                                                                                                                  |
| `overflow-scroll-hidden`                                                                                          | The tab row of `.tabs`. It scrolls and hides its scrollbar.                                                                                |
| `center`, `center-x`, `center-y`                                                                                  | Page CSS. See the warning at the top of this guide.                                                                                        |
| `table-border-none`                                                                                               | `data-variant="plain"`.                                                                                                                    |
| `table-hovered`                                                                                                   | Removed. A body row that holds a link, a button or a form control highlights on hover.                                                     |
| `table-compact`                                                                                                   | `data-size="sm"`.                                                                                                                          |
| `error-message`                                                                                                   | A text element with `data-tone="danger"`, linked to its field with `aria-describedby`.                                                     |
| `hidden`, `hidden-print`                                                                                          | The `hidden` attribute. `data-hide="print"`.                                                                                               |
| `hidden-sm`, `hidden-sm-greater` in a table                                                                       | `data-hide="stacked"`. The cell with a `details` that has `data-fold`.                                                                     |
| `hidden-xs`, `hidden-md-greater`                                                                                  | `data-hide="xs"`. `data-hide="md-up"`.                                                                                                     |
| The other `hidden-*` classes: `hidden-screen`, `hidden-md`, `hidden-lg`, `hidden-xs-greater`, `hidden-lg-greater` | Page CSS.                                                                                                                                  |

The element rules in semantik give `small` the muted colour and the 12px size. They
give `b` and `strong` the weight 600. They give `time` and `data` no wrapping
and tabular figures. A `code`, a `kbd` and a `pre` keep the 1.x rules.

## What semantik does not have

| 1.x feature                                              | semantik                                                                                                                                                                                                                         |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visually-hidden`                                        | Stays as the class `.visually-hidden`. No element means hidden on screen and read by assistive technology.                                                                                                                       |
| Viewport hide classes                                    | Two stay: `data-hide="xs"` and `data-hide="md-up"`. The drawer button must hide where the drawer docks, and a dialog footer button hides on phones. In a table, `data-hide="stacked"` follows the table state, not the viewport. |
| The loading look of `skeleton`                           | The skeleton rules keep `!important`. A loading region must hide text and colours from all page styles.                                                                                                                          |
| One-off sizes, for example a width or an offset          | Page CSS, or a component token. semantik has no general size classes. A share bar is a `meter`.                                                                                                                                  |
| Entrance animations (`animate-*`)                        | Removed. Dialogs, popovers, menus, drawers and toasts animate themselves and keep the reduced-motion rules. Write another entrance in page CSS.                                                                                  |
| Scroll snap classes                                      | Removed. Page CSS sets snap.                                                                                                                                                                                                     |
| `icon-until-focus-sm`                                    | Removed. Write it in page CSS with a `:focus-within` rule.                                                                                                                                                                       |
| Material Icons classes                                   | Stay allowed. They belong to the icon font.                                                                                                                                                                                      |
| Decorative identity colours, for example a violet avatar | No tone. Set `background-color` and `color` on the element in page CSS. The palette tokens of violet, amber, magenta, cyan and orange are in the optional file `dist/themes/palette.css`.                                         |

## Deliberate changes

Each change below differs from 1.x on purpose. The number is the number in
section 9 of the archived [conversion plan](https://github.com/srdjan/semantik/blob/bfb1435b54cb42c925e4561672555dbeeeec81c1/docs/plan.md#9-deliberate-behavior-changes).

1. Menu without anchor positioning. In Alloy CSS 1.x, a browser without anchor positioning
   shows an open menu at the top-left corner of the page. In semantik, a menu is a
   bottom sheet below 769px. At 769px and wider, it is below its button, or
   centred in the viewport when the browser has no anchor positioning. You do
   not need to act.
2. Reveal on hover. In 1.x, a `show-on-parent-hover` part is hidden on a touch
   device. A tap on the parent link shows the part and also follows the link. In
   semantik, a `data-show="hover"` part is hidden only where hover exists. On a touch
   device it stays visible. Check each page that uses it.
3. Focus ring colour. In 1.x, tabs and label toggles draw the focus ring in the
   primary colour. In semantik, every part uses `--color-focus-ring`. To follow your
   brand, set that token.
4. Link colour by default. In 1.x, a link inherits the text colour, and the `a`
   class gives the link colour. In semantik, a link has the link colour. Remove the
   `a` and `a-color-reset` classes. Check links inside coloured blocks.
5. Table stacking. In semantik, a table with `data-stack` stacks when its region
   is no wider than `max(768px, 48rem)`. Check tables in narrow columns on wide
   screens. Check them again with larger root text.
6. List markers. In semantik, a `ul` or `ol` keeps its markers unless it has
   `role="list"` or sits in `nav`. A `menu` has no markers. Add `role="list"` to
   a list that must have no markers.
7. One tooltip look. In semantik, every tooltip has the raised look. The 1.x example
   had 3 inverse tips: 2 in the header and 1 on the dialog close button. They now
   match the other tips. Use page CSS if you need another look.
8. Row hover. In semantik, a table row that holds a link, a button or a form control
   highlights on hover. 1.x needed `table-hovered`. Remove that class.
9. Coarse-pointer labels. With a coarse pointer, a `label` around a checkbox or
   a radio is at least 44px tall. You do not need to act.
10. Hidden beats page CSS. In 1.x, a page rule that sets `display` shows an
    element that has `hidden`. In semantik, `hidden` and every kit hiding rule win
    over page CSS. To show the element, remove the attribute.
11. Link tips in old browsers. A browser without the alt-text form of `content`
    shows no tooltip on a link: Firefox 125 to 127. 1.x shows the tip there.
    Keep an `aria-label` on each link with a tip, because the label is the name
    of the link.
12. Icon button box. semantik draws the header icon buttons, the dialog close button
    and the toast close button with the button rules. Most of the change is not
    visible. Two parts are visible. The dialog close button has the ghost button
    colour (the primary text colour), not the secondary text colour. The search
    close button is a 40px square. It is 8px shorter than the 1.x button. Its
    icon is level with the centre of the search field. A ghost button or link in
    a table cell stays muted and turns primary on hover, as in 1.x.
13. Button labels do not wrap. A semantik button keeps its label on one line. Shorten
    a long label, or write a page rule.
14. One disabled look. Every disabled button has the same look: no fill, a
    subtle border and muted text. 1.x kept the variant colours under a wash.
    Check disabled primary and danger buttons.
15. File input. semantik does not give `input` of type file the field look. The
    browser draws it.
16. Summary text. Put the text directly in `summary`. The `summary` carries the
    font (14px on 20px, weight 600). The `data-show` parts inherit this font. A
    `summary` without a chevron can be shorter than in 1.x.
17. Toast text. The toast carries the font (14px on 20px). Its text needs no
    class.
18. Callout text. The `.callout` carries the tone colour. Its icon and text need
    no colour classes.
19. Table text. The table rule sets 12px muted text on the head and 14px on the
    body. A 1.x table without text utilities changes from 16px to these sizes.
20. Avatar font. The `.avatar` has 14px on 20px, weight 700. An icon avatar does
    not change in a visible way.
21. Tabular figures. `time` and `data` use tabular figures. A column of dates or
    amounts can change width by up to 1.8px at 1280px.
22. Recent searches panel. In 1.x, a `show-on-parent-focus` part is a raised
    panel that covers the content below the field. In semantik, a
    `data-show="focus"` part has no position and no surface, so it shows in the
    flow. From 769px, the kit hides the part in the shell header search, because
    Esc cannot hide it. You do not need to act.

Five later changes are not in that plan. In the dark themes the edge of an invalid
field is a lighter red, so that it has a contrast of 3:1 on a card. The dark themes
have black shadows, because the light shadow of 1.x looks like a glow there. Text, controls
and icons use `rem`, so they follow the font size that the visitor sets in the
browser. At 16px the sizes are the same as in 1.x. A picked option in `.choices` is not
bold, so a pick moves no other option. Below 577px, a dialog is a sheet at the lower
edge, as tall as its content. In 1.x it fills the screen.
