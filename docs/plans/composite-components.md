# Composite components for semantik

**Design proposal for v0.7.2.** This document records the options and the proposed
pilot. The [reference](../reference.md) still defines public markup. The
[system design](../../DESIGN.md) still defines the responsibilities of the kit.

## Recommendation

Give a name to a useful combination of elements. Define its contract in terms of
the HTML that reaches the browser. An author can write that HTML by hand or use a
server template. Both paths use the same stylesheet and work with scripts off.

Keep three kinds of information separate.

| Question | Owner | Example |
|---|---|---|
| What does each part look like? | Existing CSS and tokens | `.card`, `button`, `menu[popover]` |
| Which parts must occur together? | Composite contract | The export button targets its own list of links. |
| Where do the values come from? | Application | The page supplies the heading level, unique IDs, labels and URLs. |

A composite can have one root, such as a card. It can also consist of related
elements, such as a button and its target. A name in the catalogue does not
require a new tag, class, attribute or CSS cascade layer.

## Worked example

A report has a title and content. Some reports have export links. The existing
[invoice page](../../example.html) uses an export control in the page heading.
The same pair fits in a [card header](../reference.md#card-badge-and-avatar).

```html
<section class="card" aria-labelledby="invoices-title">
  <header>
    <h2 id="invoices-title">Invoices</h2>
    <button type="button" popovertarget="invoices-export">Export invoices</button>
    <menu id="invoices-export" popover data-placement="end">
      <li><a href="/invoices.csv">CSV</a></li>
      <li><a href="/invoices.pdf">PDF</a></li>
    </menu>
  </header>
  <p>All invoices</p>
</section>
```

The server supplies the download routes. If an export list is empty, omit both
the button and the list. If there are no records, the body can explain the empty
result. The parent can replace the paragraph with a complete table region.

### Contract format

Use the following notation in the reference. It is a way to read examples.
It needs no parser. Parentheses list direct children in order. A question mark
means optional. A plus sign means one or more. A comma separates siblings.
A vertical bar separates alternatives. A named pair expands in place.

```text
ReportCard   = section.card(header(Heading, ExportLinks?), Body+)
Heading      = h1 | h2 | h3 | h4 | h5 | h6
ExportLinks  = button[type=button][popovertarget], menu[popover](li(a[href])+)
StackedTable = div[role=region][tabindex="0"](table[data-stack][role=table])
```

`Body` means flow content valid in the section. `StackedTable` describes the
outer boundary. The [table contract](../reference.md#table) defines the caption,
rows, labels and roles inside it. These are proposed patterns. A simple card
without a header remains valid.

For each pattern, specify the shape above and the following rules.

| Contract | ReportCard | ExportLinks | StackedTable |
|---|---|---|---|
| Required relationships | `aria-labelledby` points to the direct heading in the header. | The button targets the adjacent menu by unique ID. Each link has a name. | `aria-labelledby` on the region points to the caption. The table is its direct child. |
| Allowed variation | Choose the heading level from the page outline. Supply body content. | Choose the button text, link text, URLs and supported placement. | Supply column names, rows and supported table variants. |
| State and ownership | The application selects content and available actions. | The browser opens and closes the popover. Keep normal link navigation. | CSS uses the region width. Keep one set of rows. |
| Reject for this pattern | A wrapper between the header and heading loses the card title style. | A repeated ID can open another report's list. An empty list offers no action. | A wrapper between region and table disables stacking. |

Each instance needs document-unique IDs. A template can take a stable instance
key such as `invoices` and derive `invoices-title` and `invoices-export`.
If the same report occurs twice, give each occurrence a different key. Keep
the pair together when rendering a conditional action. Do not copy open state
into an application flag. The [native popover relationship](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)
provides keyboard focus navigation. Keep the links as links. An
[ARIA menu](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)
would imply additional keyboard behavior.

## Alternatives

Choose the DOM structure first. Then choose how authors reuse it.
In light DOM, the page stylesheet can select the component children directly.
A server partial can emit siblings. A custom element introduces a host. Its
children can stay in light DOM even when a script registers the host.

| Option | Benefit | Cost or limit | Use when |
|---|---|---|---|
| Native HTML with named contracts | Uses current CSS, browser semantics and the checker. A pair needs no wrapper. | Authors repeat markup and must keep references correct. | Default for the library. |
| Server partial or build-time expansion | One call can generate a complete pair, escape values and allocate IDs. No browser runtime. | The template language or build tool owns the authoring API. Validate the output. | An application repeats the pattern. |
| Explicit marker on a native root, such as `<section class="card" data-report>` | Makes the pattern easy to find and opt in to stricter checks. Keeps the native element. | Adds vocabulary. A marker alone cannot verify relationships. It has no natural home on a pair. | Two patterns with the same shape need different rules. |
| [Light DOM custom element](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) | A named host can add behavior on connection. Page selectors still reach its children. | The host affects layout and child selectors. Registration needs script. Server-rendered children must work before upgrade. | A reusable interaction needs a lifecycle and has a safe host position. |
| [CSS scope limits](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope) | Limit new descendant rules before they enter a nested report. No extra tree. | Inherited values still cross the limit. This does not validate structure or create markup. | Direct child selectors are insufficient. Keep required styles compatible with the [browser floor](../../README.md#browsers). |
| [Declarative Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM) | The server can supply an isolated internal tree without startup script. Slots can accept page content. | Document selectors cannot style internal nodes directly. Internal controls need styles in the shadow tree. Slots do not restore direct child relationships. | An embedded widget needs protection from host page CSS. |

For example, a server partial called as `ExportLinks("invoices", "Export invoices", links)`
would emit the two siblings above. A light DOM `<s-export>` around the pair
would instead give the header one action child. If that host adds no behavior,
the partial already solves duplication. For a future optional enhancement such
as local filtering, keep a working search form and its results in the HTML.
An outer host can enhance the form without moving the table out of its region.

## Evidence and pilot

At revision `8bbce47`, the [table CSS](../../scss/components/_table.scss)
requires a direct child and a size container. The checker accepted all the
following structures. In Playwright with scripts off at 375 CSS pixels,
Chromium 159, Firefox 159 and WebKit 27.2 gave the same results.

| Structure | Result |
|---|---|
| Native region directly around the table | The due date moved below the invoice. |
| Unregistered `s-table` as the region inside `.stack` | The host was a block flex item. The due date moved below the invoice. |
| The same host in normal flow | The inline host kept the cells on one line. Setting `display: block` restored stacking. |
| Native region with `s-table` between it and the table | The cells stayed on one line, even with `display: contents` on the extra element. |

In Chromium the native table stacked at 768px and used columns at 769px.
At 320, 375, 768, 769 and 1280px, Enter opened each report's export list.
Tab reached the matching CSV link. Escape closed the list and returned focus
to its button. These checks used local sample pages. They did not test downloads,
screen readers or the oldest supported browser versions.

**Proposed pilot, pending selection.** First document the three patterns in
[the reference](../reference.md). Use existing [browser tests](../../test/e2e)
to check two independent instances, missing optional actions, nested content,
keyboard use and the table boundary with scripts off. Include long translated
labels at 320px. Run `node --test test/docs.test.mjs` for the examples and links.

Then consider a [checker](../../bin/check.mjs) rule only where markup already
expresses intent. Start with a static `table[data-stack]` missing its required
parent. Prove that the broken case fails and that ordinary tables still pass.
Do not infer a report from every `.card`. If a rule depends on generated IDs or
an incomplete template, verify the rendered page. Keep template helpers in the
application until a shared authoring API has a demonstrated benefit.
