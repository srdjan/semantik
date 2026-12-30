# Shorter markup and fewer classes

**Status:** On 2026-12-30 the owner chose the recommended options for decisions 1, 2 and 3, and rejected options B and D.
Option F (light DOM components) is open again: the owner can accept that scripts are required. The part
[If a script is required](#if-a-script-is-required) has the answer.

- Decision 1 (functions): the [proposal for components in HSX](2026-12-30-1045-hsx-components-proposal.md) replaces it, if
  the owner accepts that proposal.
- Decision 2 (table roles) waits for the owner's check with VoiceOver. The page is `demos/voiceover/table.html`.
- Decision 3 (icon) is built in `5928608`.
- Decision 5 (components with a script) is open. The proposal for HSX has new options for it.

The question of the owner: can pages use fewer classes, or only inside custom elements, and is a layer of
light DOM components on top of semantik the way to shorter markup?

## Answer

A layer on top is the way, but on the server and not in the browser. Pure functions that write the full HTML made
the test page 63% shorter for its author. The browser gets the same HTML as today, and scripts stay off.

Classes are not the main cause of long markup. They are 6% to 9% of it. The rest is tags, IDs that point to each other,
roles and `data-*` values. So a change that only removes classes cannot make the markup short.

## What the characters are spent on

The two pages are the finished page of the [book](../book.md) and [example.html](../../example.html). The numbers count
the tags and attributes in `body`, without text and without space between tags.

| Part | Book page | Example page |
| ---- | --------: | -----------: |
| Tag names | 34.5% | 31.5% |
| `data-*` of the kit | 14.2% | 13.7% |
| IDs and links to them, `popover*`, `command*` | 12.6% | 6.4% |
| `role` | 10.2% | 5.5% |
| `aria-*` | 7.2% | 11.8% |
| `class` | 6.4% | 9.0% |
| All other attributes | 14.8% | 22.2% |

The example page has 177 class attributes. Of these, 63 are icons, 68 are on a `div` or a `span`, and 46 are on an
element that has a meaning, for example `section` with `.card`.

## Options

Each option was a prototype. "Saved" is the change in markup characters, except for the functions. "Same look" means
no changed pixel in Chromium at 1280px and 390px, with the dialog closed and open.

| Option | Saved: book | Saved: example | Class attributes left (15 and 177) | Same look |
| ------ | ----------: | -------------: | ---------------------------------: | --------- |
| A. No roles in a stacked table | 8.7% | 4.9% | 15 and 177 | yes |
| B. Button defaults by place | 3.3% | 1.9% | 15 and 177 | book page only |
| C. An icon without a class | 0% | 4.0% | 15 and 114 | yes |
| D. Custom tags without a script | 2.3% | 1.5% | 6 and 117 | yes |
| A, B, C and D together | 14.4% | 12.3% | 6 and 54 | book page only |
| E. Functions on the server | 63% of the page source | not tested | 2, not tested | yes, the same HTML |
| F. Light DOM components with a script | as E | not tested | not tested | no, see below |

### E: functions on the server (recommended)

One file has functions such as `table`, `dialog`, `menu`, `toast` and `field`. The page calls them:

```ts
card("loans-title", "Tools on loan", table("loans-title", {
  Tool: (loan: Loan) => html`<b>${loan.tool}</b>`,
  Neighbour: (loan) => loan.neighbour,
  Status: (loan) => badge(...loan.status),
}, rows))
```

The result is equal to the finished page of the book, apart from the space between tags. The page source has 1,679
characters without the three loans, and the HTML has 4,568. The function file has 5,660 characters, one time for all pages. The page source
keeps 2 class attributes, `cluster` and `grid`.

This is the idea "classes only inside components", with a function in place of a tag. The functions also remove a kind of
mistake: the author writes an ID one time, and the function writes each reference to it. The table writes its roles and
its `data-label` values from the column names. Its source has the same length for 3 rows and for 100 rows.

It fits the stack of the owner, which already renders HTML with pure TypeScript functions. The checker does not read
`.ts` files, so a test must render each function and give the result to `checkHtml`.

The earlier [component plan](composite-components.md) kept such helpers in the application until a shared version had a
demonstrated benefit. This test shows the benefit for one page. It does not show it for a real application.

### A: no roles in a stacked table (recommended, after one check)

The checker requires `role="table"` on a stacked table, and the reference shows a role on each part. The reason in
`_table.scss` is that Safari can drop the table semantics when `display` changes.
[Adrian Roselli](https://adrianroselli.com/2018/02/tables-css-display-properties-and-aria.html) reports that Safari 17
corrected this, with a doubt only for `display: contents`. The kit uses that value for the row groups in the Compare
view. The floor of the kit is Safari 17.5.

A stacked table without roles kept its table, rows, headers and cells in Chromium 159, Firefox 159 and WebKit 27.2. The
Compare view kept them too. In the stacked table, the roles of `thead` and `tbody` were absent in Firefox and WebKit, as
in a plain table without the kit.

Not tested: Safari itself, its oldest supported version, and a screen reader. The automation of Safari did not start.
The check that can confirm this option is a stacked table without roles, also in the Compare view, in Safari with
VoiceOver.

### C: an icon without a class (recommended)

`<i aria-hidden="true">edit</i>` can carry the icon look, because an `i` that is hidden from assistive technology has no
other meaning in the kit. It removes 63 of the 177 class attributes of the example page. With the real icon font, no
pixel changed. The kit then sets the icon font itself, and `.material-icons` stays legal for old pages.

### B: button defaults by place (not recommended)

In a dialog footer, a toast or a callout, the place could select the variant of a button. This works for a `button`. It
fails for a link, because a link without `data-variant` must stay a link. 25 elements of the example page changed. The
rule is also invisible in the markup, and it changes the look of existing pages. Option E gives the same benefit
without a new rule.

### D: custom tags without a script (not recommended)

`<s-badge tone="danger">Late</s-badge>` works in CSS without a script. It saves only 1.5% to 2.3%, because most of the
length is in other parts. It adds a second way to write each part: `<s-stack>`, but still `<form class="stack">`. A
custom tag cannot replace an `li`, a `fieldset` or a `section`, so the classes stay beside it.

The [HTML standard](https://html.spec.whatwg.org/dev/custom-elements.html) permits attributes without `data-` on a custom
element. It does not say clearly that a page may use a custom element that no script defines.

### F: light DOM components with a script (not recommended)

A dialog component was served to Chromium in its short form. With scripts off, the form fields were open in the page, and
no button existed. With scripts on, the text below moved by 20px when the component started. When server HTML replaced
its children, the button was gone, so each HTMX swap needs care. This breaks the main promise of the kit. The lint rules of
the owner's stack also reject a custom element, because it needs a class and `this`.

Such a component is useful for behaviour that HTML does not have. No part of this question needs that.

### Other ideas

- **`data-ui="card"` in place of a class:** rejected as decision D1 of the first plan, because it only renames classes.
- **`<section card>`:** the shortest form, but it is not legal HTML. The kit promises legal HTML.
- **More styles by structure:** `main` could always be `.center`. For most classes the structure has two meanings: not
  each `section` is a card, and not each `dl` is a row of figures. The first plan permits a structural selector only if it
  has one meaning.

## If a script is required

There are two designs with the same name. Both were built and tested with HTMX 4.0.2 in Chromium 159, Firefox 159 and
WebKit 27.2.

### G: the browser writes the markup

The page has short tags, and each tag writes the full HTML when the script runs:

```html short-tags
<s-dialog key="lend" heading="Lend a tool" submit="Lend">
  <s-field label="Email of the neighbour" error="Enter an email like name@example.com.">
    <input name="email" type="email" required>
  </s-field>
</s-dialog>
```

The result in the browser was equal to the finished page of the book. The gain is a shorter source that works from each
server language and from a plain HTML file.

| Measure | HTML of today | G | Functions on the server |
| ------- | ------------: | -: | ----------------------: |
| Page source, characters | 4,569 | 2,864 with the three loans | 2,183 with the three loans |
| Page on the network, gzip | 1,552 bytes | 1,202 bytes and a script of 1,425 bytes | 1,552 bytes |

The costs:

- **The checker loses its sight.** It missed two typing mistakes in the short tags. It also reported a correct button,
  because the toast did not exist yet.
- **A morph swap broke the table.** After `innerMorph`, 0 of 8 cells had their label, and the region was gone. A plain
  `innerHTML` swap worked. A component that watches its content can repair this, but that version was not built.
- **The page changes in view.** With a script that arrives after 300 ms, 81% of the pixels changed at 312 ms. The page
  can stay hidden until then, and the first content is then late.
- **Large tables take time.** To write 1,000 rows took 33 ms in Chromium, 70 ms in Firefox and 104 ms in WebKit.

### W: the component adds behaviour to complete HTML (recommended)

The server sends the full HTML. A component goes around it and adds one behaviour that HTML does not have:

```html
<s-show>
  <div id="sent" popover="manual" role="status"><p>The ladder is on loan.</p></div>
</s-show>
```

Two components were built. The script has 720 bytes with gzip. The browser starts a component each time its HTML arrives,
so an HTMX response needs no more code.

| Limit of the kit today | With a component | Tested |
| ---------------------- | ---------------- | ------ |
| A toast in a response stays closed | `s-show` opens it on arrival | yes |
| A server cannot show a dialog again with its errors | `s-show` opens it, with the focus in the field | yes |
| No control selects all rows, and no count is in the text | `s-select` does both, also after a morph swap | yes |
| Esc does not hide a tooltip | possible | not built |
| Text that a person typed and then restored still counts as a change | possible | not built |

The page kept its base functions with scripts off: the dialog opened with its button, and the table was complete. So W does
not need the relaxed promise. The new promise is: the page works without a script, and a script adds comfort.

One trap appeared. HTMX restores the attributes of elements with the same `id` 1 ms after a swap. This removed `open`
from the dialog. The dialog was then modal but invisible, and the page did not react. The component must open its dialog after
that step. A delay of 20 ms worked, and so did `settle:0` on the swap. A real version needs a safer signal than a delay.

W fits the functions of option E. A function writes the HTML, for example `show(toast("sent", "The ladder is on loan."))`.
The checker reads the result as it does today. The kit has one small file with the only class. The applications do not
write a custom element, so their lint rule stays in force.

## Decisions

1. **Functions on the server.** (a) Build a pilot in this repository and use it in one real application (recommended).
   (b) Put the functions in the application only. (c) Do not build them. The pilot has only the functions that write IDs
   and roles: table, dialog with its button, menu, toast, field and choices.
2. **Roles in a stacked table.** (a) Make them optional in the checker after the owner's check with VoiceOver
   (recommended). (b) Keep them.
3. **Icon without a class.** (a) Add it, and keep the class legal (recommended). (b) Keep only the class.
4. **Options B, D and F.** (a) Reject them (recommended). (b) Name one to examine more.
5. **Components with a script.** (a) W, as an optional file beside the kit, with `s-show` and `s-select` in the pilot of
   decision 1 (recommended). (b) G in place of the functions of decision 1. (c) No components.

## Limits

The function test has one page. The look was compared in Chromium only. The custom tag prototype replaced selectors by
script and made the stylesheet 30% larger. A version written by hand was not measured. The scripts are in `demos/terse/` and
`demos/light-dom/`, which Git ignores. No screen reader was tested, so an announcement of a toast or a count is not
confirmed.
