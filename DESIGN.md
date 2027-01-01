# semantik system design

## Start here

semantik styles server-rendered HTML. Native controls own interaction. The kit works with
scripts off. Sass produces both the CSS that browsers apply and the vocabulary that the
checker reads. A source check alone cannot establish what users see or can operate.

From the repository root, run `git status --short --branch` and `git log -1 --oneline`.
Use [package.json](package.json) for the local package version and commands.
For a fresh checkout, use Node 24 and run `npm ci`. Before any rebuild, run `npm test`.
For a page check, run `node bin/cli.mjs check example.html`.

| Task | Read first | Verify |
|---|---|---|
| Author a page or migrate 1.x | [Vocabulary](docs/reference.md) or [migration](docs/migration.md), then the [live example](example.html) | [Check the changed page](#checker), then exercise it with scripts off. |
| Change a control, layout or theme | [Module map](#module-map) | [Focused browser case and full comparison](#verification) |
| Change a diagnostic or install the reminder | [Checker](#checker) | `node --test test/check.test.mjs test/cli.test.mjs` |
| Review a release | [Release](#release) | Run the local release commands. |
| Record a problem from real use | [Findings](docs/findings.md) | `node --test test/docs.test.mjs` |
| Resume design work | [Agent operation plan](docs/plans/agent-operation.md) | Use its work record and acceptance checks. |

This file owns system boundaries. The [reference](docs/reference.md) defines public markup.
The [README](README.md#browsers) defines browser support and exceptions. An accepted change
plan controls only its named change. If implementation and contract disagree, reproduce the
difference before changing either. Keep the expected behavior until a decision changes it.
The [composition plan](docs/plans/2026-12-12-1115-fix-semantic-composition-plan.md) and
`bfb1435:docs/plan.md` record earlier decisions. Their task lists are historical.

## Module map

[alloy.scss](scss/alloy.scss) selects the kit modules. [Reset](scss/layers/_reset.scss)
fixes normal layer priority from low to high. Reset sets box defaults, tokens set light
values, base styles elements, layout arranges children, components style controls and
utilities enforce visibility. Some component files also emit utility rules.
[Page CSS](docs/reference.md#page-css) can override normal layers. Preserve important hiding rules.

[Variables](scss/_variable.scss) supply the light theme and the mixes for dark surfaces. The [mixins](scss/_mixin.scss)
limit overflow and show a part by a private property. Each dark [theme entry](scss/themes) holds its own dark values, pairs them with the light values in `light-dark()` through one shared mixin, and overrides tokens
after the kit. The palette entry adds hues that the kit does not read. The compact and round entries set role tokens only.
Components read a role token, for example `--surface-radius`, for a value that they share.
[build.mjs](build.mjs) compiles the kit, each theme entry and the contract entry into readable and
minified files under `dist/`. Change the Sass inputs. Keep all affected outputs with them.
It also writes [llms.txt](llms.txt), the short reference for an AI tool, from the vocabulary of the checker and
from the first paragraph and the first sample of each section of the reference. After a change of the reference, run the build.
[contract.scss](scss/contract.scss) marks illegal markup on a development page and is not part of
the kit. It holds some of the checker rules. The [contract spec](test/e2e/contract.spec.mjs) compares
the two. Change a shared rule in both.

The Sass source follows the rules of [moderncss.ai](https://moderncss.ai/) that the
[browser floor](README.md#browsers) permits: flow-relative properties, two-value `display`,
`oklch()` colours, nested rules, and motion only inside `prefers-reduced-motion: no-preference`.
The [lint config](stylelint.config.mjs) checks the first three. The
[rules plan](docs/plans/2026-12-26-1130-modern-css-rules-plan.md) records each rule that does
not apply and the reason.

For example, `button` means `scss/components/_button.scss`.
A layer name such as `layers/base` means `scss/layers/_base.scss`.
The last column lists related specs in [test/e2e](test/e2e). Append `.spec.mjs` to each name.
Use the linked reference for legal combinations.

| Interface | Module and effect | Related specs |
|---|---|---|
| [Text](docs/reference.md#text-elements), [theme tokens](docs/reference.md#tokens-and-themes) | `layers/reset` sets defaults, `layers/base` styles prose, `layers/tokens` exposes custom properties | `foundations`, `contrast`, `edges` |
| [Layout](docs/reference.md#layout-primitives), [visibility](docs/reference.md#visibility) | `layers/layout` arranges stacks, clusters, grids, centered columns, the reader and the shell. `layers/utilities` handles hiding and screen reader text. | `layout`, `reader` |
| [Controls](docs/reference.md#controls-and-forms), [tally](docs/reference.md#tally) | `icon` bounds the glyph. `button` sizes actions. `field` styles inputs, selects and textareas. `float-label` moves the label. `check` draws boxes, radios and switches. `choices` groups radio labels. `form-state` shows a part by the state of its form. `tally` counts checked inputs and completed required fields with CSS counters. | `controls`, `form-state`, `tally` |
| [Disclosure](docs/reference.md#disclosure) | `details` styles summaries. `tabs` selects a panel by radio or marks a current link. `toggle` reads checkbox state. `search` expands header search. `show` reveals parts on hover or focus. `late` shows or hides a part at a time. | `disclosure`, `late` |
| [Overlays](docs/reference.md#overlays), [shell](docs/reference.md#layout-primitives) | `dialog` presents a modal. `popover` anchors menus and panels. `drawer` docks shell navigation. `toast` presents manual status or alert popovers. `tooltip` shows a hint on hover or focus. | `overlays`, `example` |
| [Tables](docs/reference.md#table), [compare](docs/reference.md#compare), [shortlist](docs/reference.md#shortlist), [packet](docs/reference.md#packet), [loading](docs/reference.md#skeleton) | `table` stacks rows by region width and draws bars below amounts. The `.compare` switch shows each record in a column. `.shortlist` shows only checked rows for review. In this preview, `data-variant="packet"` starts each record on a new printed page. `skeleton` masks busy, inert content. | `data`, `bars`, `compare`, `shortlist`, `packet`, `controls` |
| [Data display](docs/reference.md#data-display), [delta](docs/reference.md#delta), [week](docs/reference.md#week) | `card` groups content. `badge` marks status. `avatar` clips identity graphics. `callout` styles a notice. `stats` shows a definition list as cards, a proportional bar or a timeline with labels and values. `delta` shows a signed difference from a reference date or value. `week` shows all seven days or only days with events, depending on the list width. `steps` marks the progress of a process or of a form in steps. `interval` marks the rows between two chosen rows. `revisions` shows a document with changes, or one version of it. `meter` draws a value against a track. | `data`, `controls`, `parity`, `split`, `timeline`, `delta`, `week`, `interval`, `revisions`, `steps-form` |

If a stacked table keeps columns, check the direct region wrapper first.
The checker tests `role="table"` on `table[data-stack]`. The [CSS](scss/components/_table.scss)
needs the parent query container. Measure its width. Expect cards at or below
`max(768px, 48rem)` and columns above it. The [data spec](test/e2e/data.spec.mjs) changes the region from 769px
to 768px on [data.html](test/fixtures/2x/data.html). A nested table keeps its columns.

## Checker

[cli.mjs](bin/cli.mjs) dispatches `check` and `skill`. [check.mjs](bin/check.mjs) exports
`check(args, print, error, readStdin)` (returning a status) and
`checkHtml(html, { css, allow, page, target })` (taking CSS strings and returning
`[{ line, message }]`). Both cache the parsed
`dist/alloy.css` in the process. After a rebuild, use a new process.
[rules.mjs](bin/rules.mjs) has the parser and the rules, and imports nothing from Node.
[vocabulary.mjs](bin/vocabulary.mjs) adds free text, flags, permitted lists and 1.x hints.
The checker owns structure rules.
With `--in page.html#id`, or `page` and `target`, the checker puts the root elements of a
fragment in the tree of the page. The same rules then run, and only the problems that the
fragment causes remain.
With `--options file:line`, the checker puts each kit value on the element in the parsed tree
and runs the same rules. The list has the values that cause no new problem.
[selectors.mjs](bin/selectors.mjs) reads the selectors that name a data attribute. It reports
an effect unless it is certain that the attribute cannot change which selectors match.

Run `node bin/cli.mjs check --help` for syntax. Pass the changed files in one invocation,
or pass `-` to read rendered HTML from standard input (never combined with file paths).
Omitting paths scans the current directory, including historical fixtures in this checkout.
An explicit file bypasses extension filtering. Folder scans use `MARKUP` in `check.mjs`.
They skip dot entries, `node_modules`, `vendor`, `dist`, `build` and linked directories.
Name a linked directory directly to scan it. Linked files are eligible.

| Status | Evidence and next action |
|---|---|
| 0 | `No problems found.` means the scan checked at least one file and found no problems. Check rendered output for dynamic values. Help also returns 0. |
| 1 | Read each stdout `file:line` finding. Use the reference to correct the page markup. For page classes or kit attribute extensions, supply each external sheet with `--css path`. Inline sheets already count. Use `--allow name,name` only for known class exceptions. Neither option supplies a missing label. |
| 2 | Read stderr. If the scan found no markup files, name a file or a folder with markup. For other errors, correct the arguments or repair the path or link. Repeat the scan. Other files can still have findings on stdout. |

Optional setup with `node bin/cli.mjs skill` creates `.claude/skills/alloy-css/SKILL.md`.
The reminder names `npx @srdjan/semantik check` for a CLI in `node_modules`. For a clone,
it names `node` with the path of `cli.mjs` from the current folder. It also tells the agent to read
`llms.txt`: in `node_modules/@srdjan/semantik/`, or in the clone. It names no file if `llms.txt` is not
there, for example when `npx` runs the kit from its cache. A new run replaces an earlier reminder.
On refusal (1), preserve the file. Use `skill --to folder` for a separate destination.

## Verification

First stop your Sass watcher. Then run `unset ALLOY_WRITE_BASELINE`.
For a CSS comparison alone, run `node build.mjs --check`.
Success is silent. `npm test` performs that comparison, then lints the Sass, then runs
the Node suite. For a lint finding, `npx stylelint "scss/**/*.scss" --fix` corrects most forms.
If it names a differing path, check the Sass inputs, the reference and the local diff. For an intended
change, run `npm run build` once. Expect `built dist/`. Inspect `git diff -- dist`.
Repeat `npm test`. If a Node test fails, rerun its file alone. For example, use
`node --test test/docs.test.mjs` to isolate a public guide failure.

After `npx playwright install`, run a focused case such as
`npx playwright test test/e2e/data.spec.mjs --project=chromium-nojs`.
Then run `npx playwright test` for the [full matrix](playwright.config.mjs).
Require the selected cases to run and pass. Chromium, Firefox and WebKit run with scripts
on and off. The baseline spec runs with scripts on only. These tests use local files.
`npm run test:e2e` rebuilds first. Use the direct command to check the existing output.

| Failure | Inspect first |
|---|---|
| Live page or overflow | [Example tests](test/e2e/example.spec.mjs) use root `example.html`. [Overflow](test/e2e/overflow.spec.mjs) also visits 2x fixtures. Check the reported page, engine, width and pointer. Verify real fonts separately when remote fonts are blocked. |
| Parts in other parts | `npm run test:compose` rebuilds, then puts each HTML sample of the [reference](docs/reference.md) in the other parts of the kit, one and two levels deep. A page that the checker accepts must not cut text, scroll sideways or collapse. Correct the kit, or add a checker rule. The [script](test/compose.mjs) lists the accepted failures. It measures only the width. A run takes about one minute, and `-- --engines chromium` takes less. |
| 1.x baseline | [Recording](test/support/record.mjs) compares tracked JSON unless `ALLOY_WRITE_BASELINE=1` overwrites it. Check the engine, macOS system font and 1x inputs. Preserve historical measurements. |
| Parity or geometry | [Locators](test/fixtures/locators.json) pair 1x and 2x elements. Compare the failing key, theme, width and property. [Geometry](test/e2e/geometry.spec.mjs) uses the frozen 2x example. Record only measured, intentional differences under the [parity policy](test/parity-policy.test.mjs). |
| Exploration or mutation | `npm run test:explore` rebuilds and runs [Bombadil cases](test/explore) against `test/fixtures/2x/*.html` and root `example.html` at 375 and 1280px. Reproduce the reported violation. `npm run test:mutation` runs [checker mutations](stryker.conf.mjs) against the checker tests alone. Rerun timeouts in isolation. Add a public case for a survivor or explain equivalence. |
| Restyle count | [Restyle](test/e2e/restyle.spec.mjs) counts restyled elements in the Chromium trace. Look for a new `:has()` rule that selects elements inside its subject. Set a private property on the subject instead, and read it inside, as in `card`. |
| Style-update timings | Run `node test/performance.mjs --rows 8` or `node test/performance.mjs --rows 1000` (or `npm run test:perf`) to measure full theme switch, checkbox toggle, stacked table fold open, and tab switch across Chromium, Firefox and WebKit. Keep as a manual timing check rather than a CI gate. |

For interactive checks, run `deno task dev`. The [task](deno.json) starts a Sass watcher and [page index](dev.ts)
at `http://localhost:8080/`. Wait for the build and listener. Open `/example.html`.
The index includes local demos and test pages. It varies by checkout. After the check,
close the browser session you opened. Stop your server and watcher. Verify the port is free.

## Release

The owner commented out both workflows in v0.7.2: [Check](.github/workflows/check.yml.off)
and [Publish](.github/workflows/publish.yml.off). No remote job runs for a pull request,
a push or a tag. The names end with `.off`, because GitHub reports a failed run for a
workflow file that contains only comments. Do not enable them without a decision by the
owner.

Before a release, run these commands on macOS. The geometry baselines in
[the fixtures](test/fixtures/baseline) use the macOS system font.

```sh
npm ci
npm test
npx playwright install
npx playwright test
```

These commands replace the Check workflow. The Publish workflow also compared the tag
with the package version. If you tag a release, use `v` plus that version. The `files`
list in `package.json` selects the kit, Sass, CLI, public guides and example.

The prepublish hook rebuilds CSS. Exploration and mutation tests are not in this list,
so report any missing evidence. Leave publication to the owner, because a local
version or tag alone cannot establish registry availability.

## Changing a contract

First record the decision and a failing public case in the affected route. For a one-page
need, prefer page CSS. For a shared change, update the owning module and its reference
example together. Derive names from CSS. Add only exceptions to the vocabulary file.
Check accepted and rejected markup when rules change. Verify the interaction with scripts off.
Update this map only when a route changes. Run `node --test test/docs.test.mjs` to
check local links and Markdown headings in the public guides, this design and
`docs/plans/*.md`. If a link fails, correct the target in the named source.
Only the public guides get the markup and vocabulary checks.
In the plan, record the decision, changed paths, command, result and remaining limit.
Link the evidence once. Mark completed work as history.
