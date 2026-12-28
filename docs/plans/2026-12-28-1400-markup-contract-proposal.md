# Markup contract proposal

**Status:** proposal. Nothing is built. The owner selects the units to build.

A "markup contract" is a definition of the HTML that is legal with a stylesheet, in a form that tools can read.

## Answer

No standard defines the legal markup of a CSS library that uses classes and data attributes. Standards exist
only for the parts around it: the import, the tokens and custom elements.

semantik already has a linter, `semantik check`. It gets the names from `dist/alloy.css`, and it holds 38
markup rules as JavaScript. Two things are missing. The checker accepts many attributes that do nothing, and no
other tool can read the 38 rules.

The proposal is to make CSS the contract. The kit stylesheet says what is legal. A second stylesheet says what
is illegal. No new schema language is necessary, and a browser can run both files.

## How other libraries do it

The survey read the npm manifest and the file list of 40 packages on 2026-12-28.

| Interface | State | Packages in the survey |
|---|---|---|
| `exports` in `package.json` | Node standard | 22 |
| top-level `style` field | bundler convention | 13 |
| `style` condition in `exports` | bundler convention. The [Node list](https://nodejs.org/docs/latest/api/packages.html) of known conditions does not have it | 1: Tailwind CSS |
| [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest) | community standard for custom elements only | 5, all web components |
| [VS Code custom data](https://github.com/microsoft/vscode-html-languageservice/blob/main/docs/customData.schema.json) | editor format: tags, attributes, values | 3, all web components |
| [web-types](https://github.com/JetBrains/web-types) | editor format. It can also list CSS classes | 2, all web components |
| agent skill or `llms.txt` | convention | 2: Web Awesome and Panda CSS |

No class-based package in the survey has a file that says which markup is legal, judged by file names and by
the files that were opened. The nearest are partial. Spectrum CSS lists its selectors. GOV.UK Frontend ships
sample HTML for each component. Salesforce lists the custom properties of each component.

For tokens, the [Design Tokens format](https://www.designtokens.org/TR/2025.10/) has a stable version, 2025.10.
It is a community group report and not a W3C Recommendation. Google's
[DESIGN.md](https://github.com/google-labs-code/design.md) has a linter, but its version is `alpha`, and it
describes visual identity. It does not describe legal HTML.

Linters are the closest earlier work. [Bootlint](https://github.com/twbs/bootlint) checked Bootstrap markup with
rules in JavaScript, as semantik does. Its repository is archived. The metadata of
[html-validate](https://html-validate.org/usage/elements.html) covers attributes, parents and children, but its
keys are tag names, so it cannot describe `.card`.
[Markuplint](https://markuplint.dev/docs/guides/applying-rules) can apply its rules by selector.
[debugCSS](https://github.com/imbrianj/debugCSS) and [Checka11y.css](https://github.com/jackdomleo7/Checka11y.css)
show general HTML faults with a stylesheet. The survey found no CSS library that ships such a file for its own
vocabulary. That does not prove that none exists.

## The import interface of semantik today

Projects do not import semantik from npm. The gotai skill copies `bin`, `dist`, `docs/reference.md` and
`package.json` from a commit into `vendor/semantik/`. The page then links `alloy.min.css`, a theme, a brand file
and page CSS, in that order. The cascade layers and the tokens are the configuration interface.

This is sufficient for local use. A new contract must stay inside `bin` and `dist`, and it must have no
dependency, because the copy has no `node_modules`.

## Units

### M1: an attribute is legal only if it has an effect

The checker records the element types of each attribute value. For 33 of the 46 values, the type is "any
element". These examples pass today, and the kit does nothing with the attribute:

```html
<p class="card" data-size="sm">...</p>
<span class="badge" data-placement="end">...</span>
<div class="cluster" data-width="narrow">...</div>
```

The new rule has one sentence: a kit attribute is legal if its removal changes which kit selectors match. The
stylesheet is then the full list of legal combinations, and nobody has to maintain another list.

The prototype read the 636 selectors of the kit and three theme files. It checked the example page, 50 reference
samples and the 2.x fixtures, with 946 data attributes, in 10 ms. It reported two attributes. Both are really
without effect, and the fixtures contain them on purpose: `#plain-link` and `#plain-hide-cell`. It reported no
false alarm.

The first run reported 8, because the prototype did not know that `open` can change, and it did not read
selectors inside `:where()` correctly. A production version needs tests for both. Template files and page CSS
from `--css` were not tested.

### M2: `dist/contract.css`, the illegal markup as selectors

Each rule selects an element that is not legal and explains the problem:

```css
[data-tooltip]:not([aria-label]) { --rule: tooltip-label; --problem: "data-tooltip needs an aria-label"; }
.toggle .toggle { --rule: toggle-nested; --problem: "toggle cannot be nested"; }
```

One file then has three uses. The checker reads it. A development page links it and marks each fault, also in
content that HTMX adds later. A browser test asks for each element that has `--problem`.

The draft has 23 of the 38 rules. The other 15 compare two elements, count, or read a name or a value: `id`
targets, equal radio names, tab counts, the `style` attribute and names such as `data-tones`. These stay in
JavaScript.

The draft was compared with the present checker on the 340 inputs of the checker tests. That is 7,820
comparisons, and 17 differ. Twelve rules agree on every input. The other eleven differ on one or two inputs each,
for example for an `aria-label` that holds only spaces, or for a disabled `fieldset`.

Chromium 159 accepted all 23 selectors. It agreed with the static matcher in 4,650 of 4,669 comparisons on 203
static inputs. The example page had no fault. After a script added a wrong button, the page had one.

The matcher has 90 lines and no dependency. It has three results: yes, no and unknown. A template value is
unknown, and only "yes" makes a report. The number of lines that M2 can remove from `bin/check.mjs` needs to be
measured. Firefox and WebKit were not tested.

### M3: `semantik describe`

An agent must now read a section of `docs/reference.md` before it uses a part. The file has 74 kB, and the largest
subsection, Table, has 6.9 kB. The command `semantik describe card` would print the elements, the attributes and
values with an effect, the contract rules and one example. All of this comes from the two stylesheets and the
reference. The size of the output needs to be measured.

### M4: a JSON manifest and editor files

A generated `semantik.json` could feed VS Code custom data and web-types. The names, values and element types
take 1.9 kB as JSON. No consumer exists today: the pages are strings in TypeScript files, where I expect that HTML
custom data has no effect. This was not tested.

## Recommendation

Build M1 first. It closes a real gap, adds no vocabulary and needs only the matcher. Build M2 next, first as a
development stylesheet beside the present checker, with a test that both agree. Move a rule out of JavaScript only
when they agree on every input. Decide on M3 after M1 and M2, because it prints their data. Do not build M4 until a
tool needs it.

## Evidence

Git ignores `reports/`, so the raw data is local, in `reports/markup-contract/`. It has the survey, the 340
inputs, the draft `contract.css`, the matcher and the three comparison scripts. The scripts ran in a copy of commit
`2a599e6`, with `check-exports.patch` applied.
