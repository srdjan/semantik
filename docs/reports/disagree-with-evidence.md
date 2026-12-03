# Disagree with evidence

The review starts at `4d86699` on `main`. Line numbers in the findings refer to that commit unless a finding says otherwise.

Semantic uses native HTML for interaction and CSS for presentation. The checker helps authors use the same vocabulary as the stylesheet. I agree with this design. The kit stays small because the browser handles controls and state changes. The conversion plan overstates that idea when it rules out all presentation hooks.

## TODO

| Status | Item |
| --- | --- |
| Done | 1. Reconcile the rule for presentation hooks with the kit vocabulary. |
| Done | 2. Use the local CLI in the README, migration guide, skill, and help. |
| Done | 3. Match the lockfile version to the package version. |
| Done | 4. Remove the stale stylesheet sizes from the README. |
| Done | 5. State the dependency setup for the dev server. |
| Done | 6. Encode file names in dev index links. |
| Done | 7. Honor optional table end tags in the checker. |
| Done | 8. Check the element types declared in inline styles. |
| Done | 9. Describe the actual Tab behavior of mobile search. |
| Done | 10. Add the dialog browser exception to the skill and reference. |
| Done | 11. Keep the error border on hover. |
| Done | 12. Mark the plan's measured items as measured. |
| Done | 13. Ignore new local demos. |
| Done | 14. Document the limits of the CSS tooltip. |
| Blocked on owner | 15. Provide the npm scope for `semantic` and verify publication access. The [open items](../plan.md#open-items) track it. |
| Done | 16. Include the README illustration in the npm archive. |
| Done | 17. Keep the tracked demos locally and link to the archived review evidence. |
| Done | 18. Prototype and test visible labels for the invoice actions. |
| Rejected | 19. Force a downgrade of the mutation tool or override its declared dependency ranges. There is no supported update within those ranges. |

## Findings and corrections

### 1. The design uses a few presentation hooks

The plan says, “A style rule never selects an element by how it must look.” The same section lists sizes and placements. The stylesheet uses `data-size="sm"` to change controls. **Confidence: high.** Removing those public options would change the finding. The plan now gives semantic elements and state priority and permits named presentation choices. Individual style values still use page CSS and custom properties. [Conversion plan](../plan.md#2-definition-of-semantic-css-in-this-project) · [Field sizes](../../scss/components/_field.scss#L117)

### 2, 15 and 16. The release instructions conflict with the registry and archive

The guide and copied skill show `npx semantic`, while `package.json:2` names this project `semantic`. `npm view semantic` returns version `0.0.1` for an unrelated generator. An `npx` command in a project without this kit installed can resolve that package. **Confidence: high.** Verified ownership or a registry entry for this kit would change the release finding. The documentation now uses the cloned CLI. The help names the installed binary. [npm registry](https://www.npmjs.com/package/semantic) · [npm CLI resolution](https://docs.npmjs.com/cli/v11/commands/npx/) · [Local CLI instructions](../../README.md#with-ai)

The publish workflow says, “Pushing a tag like v1.0.2 publishes that version to npm.” The conversion plan makes the package name an owner decision. The current tag workflow targets the occupied name. A matching npm trust configuration also needs confirmation. **Confidence: high** for the name conflict. Registry access and publisher configuration could change the outcome. I recommend selecting an npm name in a scope the owner controls and keeping the existing CSS names and command names. [Tag workflow](../../.github/workflows/publish.yml) · [Release identity](../plan.md#3-decisions) · [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

The README uses `media/example.gif`. The manifest excludes `media/`, and `npm pack --dry-run` listed 51 entries without the GIF. The archive therefore cannot supply the README image. The raw GitHub URL returned HTTP 404 without authentication. **Confidence: high** for the archive observation. A packaged file or a verified public image URL would resolve it. The previous review pairs this choice with the package name. I recommend a verified public URL for publication. [README image](../../README.md#semantic) · [Package files](../../package.json#L6) · [Earlier packaging finding](verification.md#54-document-findings)

### 3 and 4. Version and size figures drifted

The manifest said `0.2.1`. Both lockfile version fields said `0.1.0`. An earlier approved decision requires the version in both files. The release check reads the manifest only. **Confidence: high.** Equal values in both files resolve the mismatch. Both lockfile fields now match `0.2.1`. [Package manifest](../../package.json#L3) · [Lockfile](../../package-lock.json#L3) · [Approved package decision](ux-audit.md#decisions)

The README reported `63,952` and `10,555` bytes. The clean rebuild measured `65,632` bytes and `10,744` with `gzip -n`. The exact counts can change at each build. **Confidence: high.** A different compression command could change the compressed number. It cannot change the uncompressed mismatch. I removed the live counts and kept the historical measurements in their report. [Build script](../../build.mjs) · [Historical sizes](verification.md#3-size-of-dist)

### 5 and 6. The dev server needs dependencies and valid links

The README says to run `deno task dev`. A source snapshot without `node_modules` failed to resolve Sass. With the project lockfile and `npm ci`, the same snapshot built. **Confidence: high.** A fresh snapshot that builds before dependency installation would change the finding. The README now gives the setup in order. [Setup](../../README.md#install) · [Dev task](../../deno.json#L2)

The index used `encodeURI` for a complete path. A file named `check #1?.html` produced an `href` with a raw `#` and `?`. A browser uses those characters to start the fragment and query. **Confidence: high.** The HTTP check failed on the original link and passed after the fix. The index now encodes each path segment. Playwright followed the link to `Index link target`. [Link generation](../../dev.ts#L21)

### 7 and 8. The checker disagreed with the browser and with itself

The parser closed a cell only when the next tag had the same name. HTML permits a `th` to end before a `td`, or the reverse. Chromium placed the action under `TD` and `TR`. The checker attached it to the preceding hidden cell and warned of loss. **Confidence: high.** A browser tree with the action under the hidden cell would overturn the reproduction. The parser now closes an implied cell or row within its table scope. The regression test still reports the control in the genuinely hidden cell. [Optional HTML tags](https://html.spec.whatwg.org/multipage/syntax.html#optional-tags) · [Parser](../../bin/check.mjs#L164) · [CLI checks](../../test/check.test.mjs)

`page.values.get(name)?.has(value)` accepted a kit value without checking its element types. A page that styled `button[data-variant="extra"]` let an unstyled `div` use the same value. With the rule in `--css`, the checker reported the `div`. **Confidence: high.** A declaration that also styles the `div` changes the expected result. Inline styles now use the types they declare. A regression test checks the accepted button and the rejected `div` together. [Value checks](../../bin/check.mjs#L282) · [CLI checks](../../test/check.test.mjs)

### 9 and 10. The copied reference overstates two native behaviors

The search reference said, “Tab and a screen reader stay in the search.” The test after the final recent result expects `BODY` on the first Tab. The next Tab returns to the opener or the input. **Confidence: high** for those browser runs. A trace of continuous focus within the popover would change the finding. The reference describes the browser's normal Tab order and the shell content that the kit hides. [Search reference](../../ai/alloy-css/reference.md#search) · [Keyboard test](../../test/e2e/disclosure.spec.mjs#L476)

The copied skill requires a `commandfor` modal. Only the README explained that the command buttons need Chrome or Edge 135, Firefox 144, or Safari 26.2. The kit floor includes earlier versions. **Confidence: high** for the missing warning and the compatibility data. A successful run on the stated floor would change the compatibility claim. The copied reference names the exception and offers a server-rendered form page. I did not run the historic browser versions. [Browser floor](../../README.md#browsers) · [Dialog reference](../../ai/alloy-css/reference.md#dialog)

### 11 and 12. Hover masked a field error and the plan hid measured results

The plan deferred invalid-field hover. In all three bundled engines, the marked field changed from `rgb(217, 38, 68)` to gray on hover. The tests also reproduced this after native validation. **Confidence: high.** A red hover border before the change would disprove the failure. The hover selector now gives the existing error rules priority. The test also checks the gray hover border after correction. [Field styles](../../scss/components/_field.scss#L52) · [Browser regression](../../test/e2e/controls.spec.mjs#L36)

The plan said, “These items have no value yet,” above measured sizes and timings. It also left a gap-default item open even though section 7.15 gives the values. **Confidence: high.** Evidence that those sections concern a different scope would change the reading. The plan now identifies the historical measurements, points to the measured gaps, and records the hover correction. [Measurements](../plan.md#14-measurements-and-follow-up) · [Layout defaults](../plan.md#715-layout-primitives)

### 13 and 17. The demo rule conflicts with the index

The UX plan calls `demos/search-popover/` gitignored. `.gitignore:28` had `# demos/`, and Git tracked 112 files under that directory. The ignore rule now applies to new files. **Confidence: high.** The index and `git check-ignore --no-index` establish both states. I recommend retaining the current files locally, removing them from future checkouts, and linking historical evidence by commit. This affects files present in future clones and needs the owner's decision. [Prototype scope](../ux-fix-plan.md#units) · [Ignore rule](../../.gitignore#L27)

### 14 and 18. The tooltip still has a known accessibility limit

The earlier UX audit records that the tooltip cannot be hovered or dismissed. A scripts-off probe reproduced both limits in Chromium, Firefox, and WebKit. Leaving the control for the tip changed `display` from `block` to `none`. Escape kept the focused tip at `block`. **Confidence: high** for the tested pattern. A hover and dismissal test that succeeds with the same markup would change the finding. The reference now states the behavior. I recommend evaluating visible labels as the script-free replacement where tips cover content. This changes a public interaction and needs approval. [Earlier UX finding](ux-audit.md#ux24-a-tooltip-cannot-be-hovered-or-dismissed) · [Tooltip CSS](../../scss/components/_tooltip.scss) · [Content on hover or focus](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus)

### 19. The development dependency audit needs a supported upgrade

`npm audit` reported four moderate dependency entries under the mutation tool. The installed `minimatch` and `qs` fall in the affected ranges. The runtime audit reported zero entries. **Confidence: high** for the registry result. A compatible upstream version or a rerun with different advisory data would change it. The reported forced path downgrades Stryker from `10.1.1` to `6.4.1`. Current fixed releases fall outside the parents' declared ranges. I reject the forced path and recommend checking again when Stryker can resolve supported fixes. [Dev dependencies](../../package.json#L53) · [Minimatch advisory](https://github.com/advisories/GHSA-c859-jr93-m5j4) · [qs advisory](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw)

## Areas checked and found sound

- The Sass entry composes the reset, tokens, base, layout, components, and utilities in the declared layer order. The build regenerated the expected files. The two themes remain separate CSS files.
- The example and fixtures use the browser for dialogs, menus, drawers, tabs, toggles, and form validation. The browser suite exercises the bundled engines with scripts on and off.
- Tables adapt to their scroll container. The checker and its tests preserve the stacked table role, the visible row actions, and the original migration diagnostics for covered cases.
- The fixed comparison pages and snapshots still cover style and geometry across widths and themes. The field fix required no snapshot update or exception.
- The migration guide and skill examples pass the markup checks. The older verification, contrast, exploration, and mutation reports state their own test limits.
- The package dry run includes the CLI, skill, Sass, generated CSS, and migration guide. The original license and attribution remain present. The runtime package has no production dependencies.

## Verification limits

The full browser suite uses current bundled engines. It cannot establish behavior on real iOS Safari, with native screen readers, or on every historical floor version. This review did not perform a registry publish or replace the approved subtle field border. The contrast report already records that border's limits. [Contrast report](contrast.md#known-1x-issues)

`npm test` passed 102 tests. The full Playwright suite passed 2,913 tests in three parts. The test runner compared the existing snapshots without updates. The Sass outputs include the field selector change. No theme output changed.

The first focused Stryker run killed 51 of 53 mutations. Two mutations nested a new row in its predecessor. The added test checks whether a skeleton in the new row triggers a warning against the previous row. A rerun on the affected line killed all six mutations, including both that survived. This result covers the changed ranges, with a separate rerun for the two survivors.

The dev checks used a clean source snapshot, an HTTP regression probe, and Playwright MCP. The follow-up checked the invalid field in the running page. `deno check --frozen dev.ts`, `npm pack --dry-run`, and `git diff --check` passed. The review cataloged the committed demos and parsed the tracked JSON fixtures. It did not replay every recorded prototype or run the full randomized exploration suite.

## Owner decisions and follow-up

1. **npm release.** The owner chose `semantic` under a scope they control. The owner will provide that scope. The registry still assigns unscoped `semantic` to another project. The local `npm whoami` request returned HTTP 401. The README GIF now ships in the archive because the public image URL returned HTTP 404. The archive grew from 98,950 to 2,298,693 bytes.
2. **Committed demos.** The owner approved removal from future checkouts. All 112 local file hashes matched before and after removal from the Git index. Historical reports now link to the archived evidence. [Archived demos](https://github.com/srdjan/semantic/tree/4d86699e3c25ebe302ed58772f830cf6a3fd785d/demos)
3. **Tooltip pattern.** The owner approved a prototype. The local `demos/tooltip-labels/index.html` uses visible labels for 16 invoice actions. The actions fit at 320px, 375px, 768px, and 1280px in Chromium, Firefox, and WebKit with scripts off. At 320px the labels can wrap. At 1280px the actions column grew from 104px to 214px in all three engines. Playwright MCP confirmed that Remind opens and closes the status. The kit still uses its existing tooltip pattern.
