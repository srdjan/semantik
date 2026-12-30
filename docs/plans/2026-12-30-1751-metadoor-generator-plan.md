# The generator of `metadoor` writes semantik

**Status:** on 2026-12-30 the owner approved the four units and the two commands: 1(a) and 2(a) of the
[decisions](#decisions-for-the-owner). All four units are committed on the local `main` branches, and [Result](#result) has the
measurements. Before the approval, the owner confirmed that a stylesheet that is copied into each
generated app agrees with decision D-029 of `metadoor`. This plan is the unit L1 of the [proposal](2026-12-30-1600-more-use-proposal.md#l1-the-generator-writes-semantik).

## Answer

Four units change the generator. After them, each new generated app has the kit in its `static/` folder, and all its
pages use the names of the kit. A test in `metadoor` runs the checker of the kit on each page and on each fragment. (A
fragment is a part of a page that the server sends alone.)

An existing app does not break. It keeps its look until its owner deletes the `view/` folder and generates again.

## Evidence

The [trial](2026-12-30-1600-more-use-proposal.md#result-of-2a) converted one app by hand. These results are new. All are from
2026-12-30, with kit 0.14.0 and `metadoor` `cccb5164d`.

**The missing field kinds work.** The trial app had no search field, long text, switch, link to another record, breadcrumb
list or menu with many entries. I made six static pages with these parts and with the [page CSS](#page-css) below. The checker
reports no problem, and it reports a planted wrong value. At 375px in Chromium, no text is below 4.5:1 in the two
themes, and each control of the content and the header is at least 44px high. No page scrolls sideways at 320px.

**An old app accepts the new parts.** `metadoor` keeps the view files of an existing app, but it writes the fragments again.
I tested the mixed states in Chromium at 1100px:

| State | Result |
| --- | --- |
| Old views, new fragments | The record page works, and a refused action shows its reason. Only some spaces are different. |
| Old frame, new view of a record type | The types are correct, and a refused form shows its reason. The page looks plain: the links have no button look. |
| `view/` deleted, then generated again | All files of `view/` are back. A change in `main.ts` stays. |

**The checker cannot go into `metadoor` as it is.** Decision D-001 of `metadoor` refuses each `node:` import, and it says that one
exception leads to the next. `bin/check.mjs` had three such imports. Only the last part of the file used them, to read files
and the command line. I moved the rules to a file without these imports in a scratch copy. All 272 tests of the checker, the
documents and the command pass. The scan of D-001 finds nothing in the files that `metadoor` then needs.

## Choices in this plan

1. **The version is in the file name:** `static/alloy-0.14.0.min.css`. A browser keeps a file of `/static/` for one year. An old frame keeps
   its old link, so each app keeps the kit that its views were made for.
2. **A view uses only what old shared parts accept.** `Layout` keeps the properties `title` and `children`. `Breadcrumb`,
   `DeleteDialog`, `DetailHeader`, `EmptyState`, `FormErrors`, `FormFooter` and `Pager` keep their names and properties. The trial
   added `Fact` and `current`. The generator does not.
3. **The ID `form-errors` stays on the fragment of the workflow only.** Old frames search for it. The new script searches for
   `role="alert"`.
4. **The delete dialog keeps `<form method="dialog">` and `showModal()`.** The present test stays valid, and the page needs no newer
   browser than now.
5. **The rules of the checker move to `bin/rules.mjs`.** The alternative is an exception to D-001.

Four changes are visible to a user of a generated app. The trial shows the first three:

- The sign-in page has no menu.
- The message after a saved change stays until the next page. Now it goes away after 3 seconds.
- On a phone, a list shows all filled fields, each with its label. Now it hides the optional fields.
- The list of a record type without a workflow has one line when it is empty. Now it has a heading, a text and a button.

## Not HSX

The owner asked if the generated views should use [HSX](https://jsr.io/@srdjan/hsx). The answer is no, not for the generator now. `metadoor` used HSX
until D-029. I tested HSX 5.0.1 on 2026-12-30:

- It writes the HTMX 4 attributes of the generated views correctly, so one reason of D-029 is gone.
- It refuses each raw `hx-*` attribute with an error, also in its `plain` runtime. The views of an existing app have raw attributes, and a
  new generation writes the JSX setting of `deno.json` again. The lists, forms and record pages of that app would fail.
- It does not export a stacked table or a dialog. The generator writes the IDs, roles and labels of these parts in one place, and
  the contract test of U3 checks them.

The question is worth a new look when HSX exports these components and owners often change generated views.

## Units

The units run in this order. Each unit is one commit on the local `main` of its repository. The owner pushes. The turn
budget of each unit is not measured.

### U1: the rules of the checker have no Node import (semantik)

- **Who:** Opus, directly. The tested change is in `demos/metadoor-trial/split-checker.patch`, which Git ignores.
- **Files:** new `bin/rules.mjs`, with `loadKit(css)` and `checkHtml(html, options)`; `bin/check.mjs`, which reads files and the command
  line, and still exports `check` and `checkHtml`; `stryker.conf.mjs`; the checker sections of `README.md` and `DESIGN.md`.
- **Accepted when:** `npm test` passes without a change to a test. A Deno script that imports only `bin/rules.mjs` finds a planted
  wrong value. No class, attribute or rule is new.

### U2: each generated app gets the kit (metadoor)

- **Who:** Opus, directly.
- **Files:**
  - New `packages/core/vendor/semantik/`, with the folders of the kit: `bin/{rules,selectors,vocabulary}.mjs`, `dist/alloy.css`, `dist/alloy.min.css`,
    `dist/themes/dark.min.css` and `docs/reference.md`.
  - `packages/core/src/vendor_scripts.ts`: two entries, `static/alloy-0.14.0.min.css` and `static/alloy-dark-0.14.0.min.css`; the commit of the
    kit in a comment; a warning text that is also true for a stylesheet.
  - `packages/core/src/codegen/manifest.ts`: a kit file of another version is not a changed file of the app.
  - `packages/core/test/io/codegen/manifest_disk_test.ts`: one test for that rule, seen to fail first.
  - `packages/cli/test/init_app_scaffold_characterization_test.ts`: the new counts and digests.
- **Accepted when:** `deno task check` and `deno task verify:fast` exit with 0. A generated app serves the two files as `text/css`.

### U3: the generator writes semantik (metadoor)

- **Who:** `sonnet-implementer`, in a worktree of the local `main`. The dispatch names this plan, the trial views in
  `demos/metadoor-trial/views/`, and the rules of `metadoor/AGENTS.md`.
- **Step 1, the contract test:** new `packages/core/test/e2e/codegen/kit_vocabulary_test.ts`. It starts one app with one record type that
  has a workflow, one that has none, a search, and each field kind. It asks for each page and fragment:
  - home, sign-in and refused sign-in;
  - the list: filled, empty, on its second page, and as a search result;
  - the create page, a refused create without JavaScript, the edit page and the record page;
  - the account fragment and the actions fragment.

  The checker must report no problem. It checks a fragment in the element that receives it. Each stylesheet and script of a page
  must be in `VENDOR_SCRIPTS`. The test must fail with the present generator, and the unit records the number of problems.
- **Step 2, the generator:** `packages/core/src/codegen/frontend.ts`, as in [Markup](#markup), [Page CSS](#page-css) and [Client script](#client-script).
- **Step 3, the fragments:** `packages/core/src/standalone/emitted/transition_route.ts` and `session_actor_runtime.ts`.
- **Step 4, the present tests:** see [Tests that change](#tests-that-change).
- **Step 5, the records:** decision D-619, the upgrade section of `docs/reference/architecture.md`, and `CHANGELOG.md`.
- **Accepted when:**
  - the contract test passes, and it fails after a planted wrong value in one view and in one fragment;
  - `deno task check`, `deno task verify:fast`, `deno task test:io` and `deno task test:e2e` exit with 0;
  - the diff of `emitted_bytes.golden.json` names only files of `view/`, `runtime/transition_route.ts`, `runtime/session-actor.ts`, and files that hold
    a digest of these.

### U4: the check in real browsers (Opus)

- Opus reads the diff of U3 line by line and runs its checks again.
- Opus generates the loan app and an app with each field kind, and runs the scripts of the trial on them.
- **Accepted when:**
  - the 19 steps of the trial pass in Chromium, Firefox and WebKit;
  - no text is below 4.5:1 in the two themes, and no page scrolls sideways at 320px;
  - each control in a page is at least 44px high on a phone;
  - an app of the old generator still works after a new generation, and it gets the new look after its `view/` is deleted;
  - `deno task test:browser` and `deno task verify` exit with 0 (see decision 2).
- The stop for new names in [DESIGN.md](../../DESIGN.md#changing-a-contract) then ends, and Opus records the result here.

The recorded times of the `metadoor` commands are 11.8 s for `check`, 32.8 s for `verify:fast` and 702 s for `verify`. The times of `test:io`,
`test:e2e` and `test:browser` need to be measured.

## Markup

The exact text is in the trial views. This table has the parts of the generator, and the parts that differ from the trial.

| Part | Markup |
| --- | --- |
| `html`, `body` | `<html lang="en" data-theme="auto">`, `<body data-page-app>`. With the dark theme file and no `data-theme`, the page is always dark. |
| Frame | `div.shell` with `aside#app-menu[popover]`, a `header[data-hide="md-up"]` with the menu button (`popovertarget`), and `main.center[data-width="narrow"]` |
| Top of `main` | `div.stack`, with `<div id="result" class="callout" data-tone="success" role="status"></div>` before the page |
| Home | `div.grid[data-page-tiles]` with one `article.card` for each record type; the word "Searchable" is a `span.badge` in the card header |
| Sign-in | `div.stack[data-page-sign-in]`, `h1`, after a refusal the alert region with its text, `form.card.stack` |
| Breadcrumb | `nav[aria-label="Breadcrumb"][data-page-breadcrumb]` with `ol.cluster[role="list"]`; the last name has `aria-current="page"` |
| Page heading | `div.cluster[data-page-heading]` with `h1` and the actions |
| List | `div[role="region"][tabindex="0"]` with `table[data-stack][data-page-list]` and its roles; `td[data-label]`; an empty optional cell has `data-hide="stacked"` |
| Search | `<search>` with a visible `label` and the present `input type="search"` and its `hx-` attributes |
| Link to the record | `<b><a data-page-link>` in the first cell, as the title of the stacked row |
| Row actions | `span.cluster` with `a[data-variant="secondary"][data-size="sm"]` (View) and `a[data-variant="ghost"][data-size="sm"]` (Edit) |
| No records | `tr[role="row"][data-page-empty]` with one cell and one line of text |
| Form | `form.card.stack` with `div.grid[style="--grid-min: 20rem"]`, the alert region, then `footer.cluster` with the submit button before Cancel |
| Text, number, choice, reference to edit | `div` with `label[for]` and the present `input` or `select` |
| Yes or no, to edit | `div` with `<label><input type="checkbox" role="switch"> Name</label>` |
| Long text, to edit | `div[data-page-full]` with `label[for]` and `textarea` |
| Record | `div.card` with `dl[data-page-facts]`; each field is `<div><dt>Name</dt><dd>value</dd></div>`, written in the view |
| Number, to read | `<data value="12">12</data>`; the text stays as now |
| Yes or no, to read | `span.badge[data-tone="success"]` for Yes, `span.badge` for No |
| Choice, to read | `span.badge` |
| Reference, to read | the present link, with `data-page-link` |
| Long text, to read | `pre` on the record page, plain text in the list |
| Delete dialog | `dialog > form[method="dialog"] > section` with `header`, `div.stack` and `footer`; Cancel is `type="submit"` with `data-variant="ghost"`. Without the `section`, the dialog has no inner space. |
| Shared alert region | `<div class="callout" data-tone="danger" role="alert"></div>`, without an ID. The page CSS hides it while it is empty. |
| Refused create without JavaScript | the view writes the alert region with its text itself, because the old `FormErrors` has no property |
| Actions fragment | `<div id="form-errors" class="callout" data-tone="danger" role="alert"></div>`, `div.cluster`, `label` without a class, `button[data-variant="primary"]` |
| Account fragment | `div.cluster`, `button[data-size="sm"]` |

## Client script

The script keeps its first part (the theme), `actionMessage`, and the two htmx listeners. Four things change:

- The code that opens and closes the menu goes away: `popover` does this work.
- The code that marks the current menu entry reads `#app-menu nav a`.
- The message after a saved change is the text of `#result`, and it stays.
- The search for `#form-errors` becomes a search for `[role=alert]`. The script sets its text, and does not set a style.

## Page CSS

This text was on the six static pages, and it replaces `designSystemCSS`. It has 70 lines without comments and empty lines. The
trial had 69, and the present design CSS has 202.

```css
/* Brand: the Dusk (dark) and Paper (light) colours and fonts, as values of the kit. */
:root {
  --brand: light-dark(oklch(52% 0.2 30), oklch(72% 0.18 50));
  --font-family-base: system-ui, -apple-system, sans-serif;
  --font-family-heading: Georgia, 'Times New Roman', serif;
  --font-size-h1: 2rem;
  --line-height-h1: 2.5rem;
  --font-size-h2: 1.5rem;
  --line-height-h2: 2rem;
  --control-radius: 6px;
  --surface-radius: 10px;
  --color-bg-base: light-dark(oklch(97% 0.008 85), oklch(14% 0.015 65));
  --color-bg-raised: light-dark(oklch(100% 0 0), oklch(17.5% 0.012 65));
  --color-bg-surface: light-dark(oklch(95% 0.006 85), oklch(24% 0.008 60));
  --color-bg-sunken: light-dark(oklch(95% 0.006 85), oklch(21% 0.01 60));
  --color-border-subtle: light-dark(oklch(85% 0.008 80), oklch(28% 0.012 65));
  --color-border-default: light-dark(oklch(85% 0.008 80), oklch(28% 0.012 65));
  --color-border-strong: light-dark(oklch(60% 0.015 75), oklch(56% 0.015 65));
  --color-text-primary: light-dark(oklch(15% 0.02 65), oklch(93% 0.01 85));
  --color-text-secondary: light-dark(oklch(40% 0.015 65), oklch(76% 0.015 70));
  --color-text-muted: light-dark(oklch(48% 0.015 70), oklch(70% 0.015 70));
}
[data-page-app] :is(h1, h2) { font-weight: 400; }
[data-page-app] h1 { font-style: italic; }

/* Page CSS: what the kit does not have. */
[data-page-heading] { justify-content: space-between; }
[data-page-heading] h1 { margin: 0; overflow-wrap: anywhere; }
[data-page-sign-in] { inline-size: min(100%, 28rem); margin-inline: auto; }
[data-page-tiles] { grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); }
:is([data-page-link], [data-page-breadcrumb] a) { display: inline-flex; align-items: center; min-block-size: 44px; }
[data-page-full] { grid-column: 1 / -1; }
/* An empty message region takes no room, but a screen reader still knows it. */
[data-page-app] .callout:empty { position: absolute; padding: 0; border: 0; }
[data-page-breadcrumb] li:not(:last-child)::after {
  content: "/" / "";
  margin-inline-start: var(--space-2);
  color: var(--color-text-muted);
}
[data-page-list]:has([data-page-empty]) thead { display: none; }

/* A list of names and values: the recipe of the kit reference. */
[data-page-facts] {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  container-type: inline-size;
}
[data-page-facts] > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1) var(--space-4);
  padding-block-start: var(--space-3);
  border-block-start: var(--border-width) solid var(--color-border-subtle);
}
@container (inline-size > 18rem) {
  [data-page-facts] > div { grid-template-columns: minmax(0, min(12rem, 40%)) minmax(0, 1fr); }
}
[data-page-facts] > div:first-child { padding-block-start: 0; border-block-start: 0; }
[data-page-facts] dt { color: var(--color-text-muted); overflow-wrap: anywhere; }
[data-page-facts] dd { margin: 0; overflow-wrap: anywhere; }
[data-page-facts] pre { margin: 0; }

/* The frame: the name of the app, and the space around the menu. */
[data-page-brand] {
  margin: 0;
  font-family: var(--font-family-heading);
  font-size: var(--font-size-h5);
  font-style: italic;
  color: var(--color-text-primary);
}
[data-page-app] aside > [data-page-brand] { padding: var(--space-5) var(--space-6) var(--space-4); }
[data-page-app] aside > nav { padding-inline: var(--space-3); }
[data-page-tools] { padding: var(--space-4) var(--space-6); }
/* No menu on the sign-in page. */
[data-page-app]:has([data-page-sign-in]) :is(aside, .shell > header) { display: none; }
@media (pointer: coarse) {
  [data-page-app] { --control-height: 2.75rem; --control-height-sm: 2.75rem; }
}
```

## Tests that change

A test that quotes the old markup gets the new markup. A test of behaviour keeps its meaning. A failure in a file that is not in this table is
a finding: the implementer reports it before a change.

| File in `metadoor` | Change |
| --- | --- |
| `packages/core/test/codegen/codegen_frontend_test.ts` | The names of classes, the fonts, the regions of the script test. The test for a minimum width of the phone table goes away. |
| `packages/core/test/codegen/transition_route_test.ts` | The markup of the actions fragment. The assertion for the ID `form-errors` stays. |
| `packages/core/test/codegen/fixtures/emitted_bytes.golden.json` | Written again with its own command, then reviewed |
| `packages/core/test/io/codegen/view_runtime_parity_test.ts` | The markup of one button |
| `packages/core/test/e2e/codegen/runtime_authority_test.ts` | The exact form markup. The test with an old frame stays as it is. |
| `packages/core/test/e2e/codegen/sign_in_journey_test.ts` | The selectors `form-errors` and `app-shell` |
| `packages/ui/tests/http/studio_approval_test.ts` | The markup of the fragment, if it quotes a class |
| `packages/cli/test/init_app_scaffold_characterization_test.ts` | The digests again |
| `scripts/browser_e2e.ts` | `.table`, `.record-link` and `.toolbar`; the phone list shows all filled fields |
| `scripts/usability/` | These scripts find controls by name. The names stay, so no change is expected. |

## Decision D-619 for `metadoor`

The record says these things. It binds `frontend.ts`, `vendor_scripts.ts` and `packages/core/vendor/semantik`, with the gate `deno task test:e2e`.

- A generated app uses a copied release of semantik, and the page CSS holds only the brand and the parts that the kit does not have.
- D-029 stays: the app owns its `view/` folder and its kit file. D-131 stays: no page asks another server for a font.
- A view uses only the properties that the shared parts of an older generation accept.
- A kit upgrade replaces the folder and the version in two file names, and the contract test must pass.
- Rejected: a version in the query of the link, a Node exception to D-001, a look for old frames in the fragments, and HSX.

## Risks and limits

- **An existing app that gets a new record type:** the new pages look plain until the owner deletes `view/` and generates again. This
  deletes the owner's changes in `view/`, so the owner commits first. The upgrade section and the changelog must say this.
- **An existing project in Studio:** `appFilesReady` reads the same list of files. Studio thus asks for one new generation before it starts the app.
  I read this in the code, but I did not run it.
- **Bytes:** the first page load gets two stylesheets of 117,941 bytes together, because the app does not compress files. The browser
  then keeps them for one year.
- **Browsers:** the colours use `light-dark()`, which needs Safari 17.5. The present CSS does not use it.
- **Not tested:** a screen reader, and the Tab key in the phone menu of WebKit.

## Out of scope

- The operator page `/ops` and the pages of Studio have their own CSS and do not change.
- The kit gets no change for [findings 9 and 13](../findings.md). If finding 9 is closed later, 20 lines of the page CSS go away.
- The names of the record types, the texts and the server code of the generated app stay.

## Result

| Unit | Commit |
| --- | --- |
| U1 | semantik `df94393` |
| U2 | `metadoor` `41081310c` |
| U3 and the corrections of U4 | `metadoor` `1346a0767` |

U4 gave these measurements on 2026-12-30. The app with each field kind has ten pages.

| Measure | Old generator | New generator |
| --- | ---: | ---: |
| Lines of CSS in the layout | 203 | 71 |
| Lines of the client script | 98 | 75 |
| Problems that the contract test reports | 77 | 0 |
| Touch targets below 44px at 375px and 320px | 66 | 0 |
| Texts below 4.5:1, all widths and both themes | 314 | 0 |
| Pages that scroll sideways | 0 | 0 |

- The 19 steps pass in Chromium, Firefox and WebKit.
- An app of the old generator keeps its views after a new generation, and the 19 steps pass. After the removal of `view/`, the
  next generation writes the new views, the owner's change in `main.ts` stays, and the 19 steps pass again.
- `deno task test:browser` and `deno task verify` exit with 0. `verify` took 1,124 s.

The review and U4 changed three things in the work of U3:

- **Field names:** an attribute keeps the form `id={"..."}`. In the form `id="..."`, a line break in a field name became a space.
- **Search:** a `form` holds the search field, because the kit draws the search icon on the form
  ([finding 14](../findings.md)). The search now also works without scripts.
- **Empty choice:** the page CSS hides an empty badge.

One limit stays: in a list with nine columns at 1280px, a long text gets a narrow column. The old list cut its last three columns
at that width.

## Decisions for the owner

1. **Build this plan.**
   - (a) All four units. This permits commits on the local `main` of semantik and `metadoor`. Recommended.
   - (b) Only U1 and U2: the kit is in each new app, but no page uses it.
   - (c) No build now.
2. **The two commands of `metadoor` that can download software**, `deno task test:browser` and `deno task verify`.
   - (a) I run each command in U4, and again only after a correction. Recommended, because U3 changes the script of the first command.
   - (b) You run them, and I correct what they report.
