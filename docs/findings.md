# Findings

Findings from real work with this kit. An agent adds an entry when it uses the kit in a project and
one of these is true:

- The checker reported correct markup, or its message did not help.
- The project needed page CSS for a part that the kit lacks.
- A page passed the checker but failed for a user.

Add the entry and commit only this file. Do not change the kit. The user approves each change by the
number of the entry.

## Entry format

Each entry has a heading with the next number and a short title. These fields follow:

- **Status:** `proposed`, `approved`, `declined`, or `released` with the version or commit.
- **Seen:** the date, the project, and the kit commit. Add a line for each later project instead of a
  new entry. Write `private project A` for a private repository, with one letter for each.
- **Observed:** the smallest markup that shows the problem, and the result. Write a new example, and do
  not copy project code.
- **Expected:** what the kit should do.

## Review

A review happens on request. Propose a change when an entry has two projects, or when the user asks for
it. An approved change follows "Changing a contract" in [DESIGN.md](../DESIGN.md). It starts with a
failing public case.

## Entries

### 1. A control in the shell header is small on touch

- **Status:** `released` in `cb730e6`. The kit keeps its heights. The reference has the page CSS for 44px.
- **Seen:** 2026-12-26, the gotai skills, `1074a96`.
- **Observed:** with `pointer: coarse`, a button is 48px high, and a button with `data-size="sm"` is
  40px. In `.shell > header`, the two heights are 40px and 32px.
- **Expected:** a decision. The gotai interface skill asks for 44px on touch. The kit can raise these
  heights, or the reference can name the parts that are smaller.

### 2. A toast stays closed after an HTMX swap

- **Status:** `released` in `e5cfd42`. The reference recommends the callout in a status region.
- **Seen:** 2026-12-26, a test page with HTMX 4.0.2, `e310873`, in Chromium 159, Firefox 159 and
  WebKit 27.2. The toast also stays closed at `1074a96` in Chromium 151.
- **Observed:** a response adds this element to the page. It stays closed, because a manual popover
  opens only from a button or a script.

  ```html
  <div id="sent" popover="manual" role="status"><p>Saved.</p></div>
  ```

- **Expected:** the reference says which part shows the result of a request without a page load. A
  `.callout` inside a `role="status"` region of the first page works in the three browsers.

### 3. The dialog trigger of the example has no popup hint

- **Status:** `released` in `85cae52`. The checker has no rule for it.
- **Seen:** 2026-12-26, the gotai disclosure checker, `1074a96`.
- **Observed:** the New invoice button of `example.html` has `command="show-modal"` and no
  `aria-haspopup`. The accessibility tree of Chromium 159 then has no popup value for the button.
- **Expected:** the example and the reference add `aria-haspopup="dialog"` to a button that opens a
  dialog.

### 4. Breadcrumbs and a skip link need page CSS

- **Status:** `released` in `1e9d802` for the skip link: a link with `.visually-hidden` shows on
  focus. `declined` for breadcrumbs, which stay page CSS.
- **Seen:** 2026-12-26, the gotai skills, `1074a96`.
- **Observed:** the kit has no separator for a breadcrumb list and no link that shows only on focus. The
  gotai recipes add page CSS for both.
- **Expected:** a decision. Both occur on most application pages, so the kit can own them. The other
  option is to keep them as page CSS.

### 5. The label of a primary button is not readable in forced colours

- **Status:** `released` in `62448e6`
- **Seen:** 2026-12-26, a dev-team trial application, `62aba6d`, in Chromium with emulated forced
  colours, light and dark. Real Windows high contrast is not tested.
- **Observed:** a blank box covers the label of this button. A button without the variant is readable.

  ```html
  <button type="button" data-variant="primary">Next step</button>
  ```

  The kit sets the text to `HighlightText`, and the browser paints its own background behind the text
  in the page colour. The two colours are the same in both schemes.
- **Expected:** a readable label. With `forced-color-adjust: none` on this button, the label is readable
  in the light scheme.

### 6. A list of steps needs page CSS

- **Status:** `released` in `5258a05`. The class `.steps` reads `aria-current="step"`, so a page needs no
  `data-step`.
- **Seen:** 2026-12-26, a dev-team trial application, `62aba6d`.
- **Observed:** the kit has no part for a process with done, present and later steps. The application
  wrote 58 lines of page CSS for this markup.

  ```html
  <ol role="list" data-timeline>
    <li data-step="done">Received</li>
    <li data-step="present" aria-current="step">Packed</li>
    <li data-step="later">Sent</li>
  </ol>
  ```

- **Expected:** a decision. The kit can own a list of steps, where the marker shows the state without
  colour. The other option is to keep it as page CSS.

### 7. The label of a picked option is not readable in forced colours

- **Status:** `released` in `38d9f05`. The focus ring of the picked option was also not visible.
- **Seen:** 2026-12-26, the fixture `controls.html`, `62448e6`, in Chromium with emulated forced
  colours, light. Found during the work on entry 5.
- **Observed:** a blank box covers the label "In 30 days". The cause is the one of entry 5: the option
  sets `HighlightText` on `Highlight`, and the browser paints its own box behind the text.

  ```html
  <fieldset class="choices">
    <legend>Payment due</legend>
    <label><input type="radio" name="terms" value="0">On receipt</label>
    <label><input type="radio" name="terms" value="30" checked>In 30 days</label>
  </fieldset>
  ```

- **Expected:** a readable label, with the fix of entry 5.

### 8. A strict content policy hides the images of the kit

- **Status:** `released` in `5abaaff`. The reference says that a page needs `img-src data:`. The styles
  do not change.
- **Seen:** 2026-12-26, private project A, `8a27d96`, in Chromium.
- **Seen:** 2026-12-30, private project C, `574142f`, in Chromium, with `default-src 'none'` and no `img-src`. A test
  of that project fixes the exact policy.
- **Observed:** with `Content-Security-Policy: img-src 'self'`, this `details` has no arrow, because the
  stylesheet holds the arrow as a `data:` image. The arrow of a `select` and the check in a checkbox
  disappear too, in Chromium, Firefox and WebKit.

  ```html
  <details>
    <summary>Why</summary>
    <p>No key</p>
  </details>
  ```

- **Expected:** a decision. The reference can say that a page needs `img-src data:`. The other option is
  to draw these marks without an image.

### 9. A list of names and values needs page CSS

- **Status:** `proposed`
- **Seen:** 2026-12-26, private project A, `8a27d96`.
- **Seen:** 2026-12-30, private project B, `820b6d8`. The detail page of a generated app needs it. The recipe of the
  reference is 19 of its 69 lines of CSS.
- **Seen:** 2026-12-30, private project C, `574142f`, in an assessment without a change. It has 47 `dl` elements.
- **Observed:** a `dl` in a card has no look: the value stands below its name, and both have the same
  colour. The project wrote 12 lines of page CSS for two columns.

  ```html
  <dl>
    <div><dt>Start</dt><dd>Saturday 26 December at 22:00</dd></div>
    <div><dt>Time zone</dt><dd>Europe/London</dd></div>
  </dl>
  ```

- **Expected:** two columns, with a muted name, for a `dl` with `div` groups that has no class.

### 10. Dialogs and toasts lose their edges in forced colours

- **Status:** `released`. Dialogs and toasts draw an inset `CanvasText` outline under
  `forced-colors: active` when not `:focus-visible`.
- **Seen:** 2026-12-27, repository review on `overlays.html`, `a70057e`, in Chromium with emulated
  forced colours, light and dark. Real Windows high contrast is not tested.
- **Observed:** `dialog` and `toast` set `border: 0` and rely on `box-shadow` and background
  contrast. Forced colours remove shadows and map surfaces to `Canvas`, leaving both overlays with
  no visible outer edge.

  ```html
  <div id="sent" popover="manual" role="status"><p>Saved.</p></div>
  ```

- **Expected:** a visible `CanvasText` inset outline under `forced-colors: active` that preserves
  the focus outline on `:focus-visible` and does not change normal-mode geometry.

### 11. Command and POST buttons inside menu[popover] need page CSS

- **Status:** `proposed`. Starts as an opt-in page CSS recipe in
  [reference.md](reference.md#menu-and-popover) until a second project justifies kit promotion.
- **Seen:** 2026-12-27, repository review on `v0.9.0`, `78b20bb`, in Chromium, Firefox and WebKit.
- **Observed:** `menu[popover]` styles only `> li > a` as flat rows. A direct command button or a
  submit button inside a `<form method="post">` keeps the bordered, centred button styling from
  `_button.scss`, its `::before` strut (which adds an extra flex gap), and its icon margins, so it
  does not match sibling `<a>` rows.

  ```html
  <menu id="actions" popover>
    <li><a href="#profile"><i class="material-icons" aria-hidden="true">person_outline</i>Profile</a></li>
    <li><button type="button" commandfor="confirm-del" command="show-modal"><i class="material-icons" aria-hidden="true">edit</i>Rename</button></li>
    <li><form method="post" action="/logout"><button type="submit"><i class="material-icons" aria-hidden="true">logout</i>Sign out</button></form></li>
  </menu>
  ```

- **Expected:** command and POST buttons inside `menu[popover]` render as full-width flat rows
  matching sibling `<a>` items in height, padding, type, radius, icon size and icon gap, while
  preserving `data-variant="danger"` text colour, `:disabled` styling and `:focus-visible` outlines.

### 12. A status in a heading takes the name of the heading away

- **Status:** `proposed`. A trial of a checker rule on 2026-12-30 found no case in 15,724 headings of
  6,214 local pages and templates. So the checker has no rule for it until a second project shows it.
- **Seen:** 2026-12-30, a draft of the `rental-shop` example of `hsx`, `febe7db`. Measured in the
  accessibility data of Chromium, Firefox 162 and Safari on iOS 27.3.
- **Observed:** the heading holds a count that changes, and the count has the role `status`. In
  Chromium and Firefox the heading then has an empty name. Safari keeps the name. An `output` has the
  same effect, because its role is `status`. With the role on the `h1` itself, it is no heading in the
  three browsers. The checker accepts each of these.

  ```html
  <h1><span role="status">9 available</span></h1>
  ```

- **Expected:** `aria-live="polite"` on the `span`, without a role. The heading then keeps its name in the
  three browsers.

### 13. The label of a number is bold in a stacked table

- **Status:** `proposed`
- **Seen:** 2026-12-30, private project B, `820b6d8`, in Chromium, Firefox and WebKit.
- **Observed:** in a stacked row, the label of a cell that holds only a `data` element has the weight 700. The
  labels of the other cells have the weight 400. The label takes the weight from the cell, and the bold weight
  is for the number.

  ```html
  <div role="region" aria-label="Invoices" tabindex="0">
    <table role="table" data-stack>
      <tbody role="rowgroup">
        <tr role="row">
          <td role="cell"><b>INV-0144</b></td>
          <td role="cell" data-label="Due">Nov 11</td>
          <td role="cell" data-label="Amount"><data value="1980">$1,980.00</data></td>
        </tr>
      </tbody>
    </table>
  </div>
  ```

- **Expected:** all labels of a stacked row have the same weight, and only the number is bold.

### 14. A search field without a form keeps the space of its icon

- **Status:** `proposed`
- **Seen:** 2026-12-30, private project B, `1e2ba66`, in Chromium, Firefox and WebKit.
- **Observed:** the field has a padding of 40px at the start, but no icon shows. The kit draws the icon on the
  `form`, and it adds the padding to each search field in a `search` element. The checker reports no problem.

  ```html
  <search>
    <label for="q">Search</label>
    <input type="search" id="q" name="q">
  </search>
  ```

- **Expected:** the field has the usual padding of 12px when no `form` holds it.

### 15. A menu lines up with the wrong edge in a part with another direction

- **Status:** `proposed`. The owner decided on 2027-01-01 to wait for a project that needs it.
- **Seen:** 2027-01-01, a repository review, `fb598bf`, in Chromium 159, Firefox 159 and WebKit 27.2, at 900px.
- **Observed:** the page is left-to-right and the part is right-to-left. In Chromium and WebKit, the left edge
  of the menu lines up with the left edge of the button. In Firefox, the right edge of the menu is 9px to the left
  of the right edge of the button. A left-to-right part of a right-to-left page has the mirrored fault. When the
  page and the part have the same direction, the menu is correct.

  ```html
  <div dir="rtl">
    <button type="button" popovertarget="account">Account</button>
    <menu id="account" popover><li><a href="#profile">Profile</a></li></menu>
  </div>
  ```

- **Expected:** the right edge of the menu lines up with the right edge of the button. The kit uses
  `span-inline-end`, which follows the page. `span-self-inline-end` is a probable repair for Chromium and WebKit, but
  it is not tested.
