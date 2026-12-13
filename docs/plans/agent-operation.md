# Agent operation plan

[Start with the system design](../../DESIGN.md). This plan owns the gaps in agent operation.
The original design review used local `main` at `b808343`. The gaps below describe
that revision. The work record tracks the approved implementation of C1 through C3.

## Work record

The documentation work is complete. Two read-only reviews traced the checker and the
verification workflows. The system design and [composition plan](2026-12-12-1115-fix-semantic-composition-plan.md)
now distinguish current decisions from earlier acceptance cases.

`npm test` verified the generated CSS and passed 154 tests. The focused Chromium run
with scripts off passed all 33 data cases, including the 769px to 768px table transition.
The link check covered local files and heading targets. The module map covers all five
layer files and 24 components. The review did not run the full browser matrix or publish.

C1 passed all 156 tests. `node bin/cli.mjs check bin` now exits 2.
Adding `example.html` to that scan gives exit 0.

C2 passed all 157 tests. A missing tooltip label now ends with `1 problem.` and
exit 1. The checker still reports unresolved links with exit 2. C3 remains.

## Gaps by effect

Higher rows can cause a false pass, an unintended write or work against the wrong contract.
Later rows affect the time and context needed to get a correct result.

| Effect and evidence at review | Criterion | Documented fix |
|---|---|---|
| A rebuild can conceal stale tracked CSS. The [local browser script](../../package.json) builds first. [CI](../../.github/workflows/check.yml) tests the checkout. [Recording mode](../../test/support/record.mjs) can replace the expected values. | Control | [Check before writing](../../DESIGN.md#verification). Separate comparison, rebuild and release. Leave baseline recording off. |
| A clean scan can cover no files. With [the current walk](../../bin/check.mjs), `node bin/cli.mjs check bin` returned 0. The [frozen example](../../test/fixtures/2x/example.html) produced 20 findings while the root page passed. | Control, Cost | [Name the actual pages](../../DESIGN.md#checker). Separate current, historical and local pages. See C1 for the missing signal. |
| A tag can publish after only the [publish workflow](../../.github/workflows/publish.yml) checks. [Package](../../package.json) version 0.7.0 and [lockfile](../../package-lock.json) root version 0.6.0 disagree. Neither proves publication. | Discovery, Control | [Identify the version source and owner](../../DESIGN.md#release). Record the mismatch for the release owner. |
| The [README](../../README.md#performance) points to archived open work. The [composition plan](2026-12-12-1115-fix-semantic-composition-plan.md) still directed implementation after its fixes landed. | Discovery | [Start at the root](../../DESIGN.md#start-here). Mark the earlier plan as history and retain its acceptance cases. The README is outside this design-only change. |
| The [checker summary](../../bin/check.mjs) suggests CSS or class exemptions even for a missing accessible name. An unresolved link can leave valid findings beside an incomplete scan. | Feedback | [Use the line diagnostic and both streams](../../DESIGN.md#checker). See C2 for the summary. |
| A valid [table role](../../bin/check.mjs) cannot establish the [region width](../../scss/components/_table.scss). Selector rules, exceptions and browser behavior have different owners. | Legibility | [Map each interface to its owner and test](../../DESIGN.md#module-map). Follow the table example across the boundary. |
| The [generated reminder](../../bin/cli.mjs) gives a pathless package command. It can scan unrelated files. Reinstallation can say `Updated` without a write. | Cost, Feedback | [Use the clone directly](../../DESIGN.md#checker). Keep installation optional. Preserve existing reminders because installation compares their exact content. |
| [Document tests](../../test/docs.test.mjs) cover only three public files. A new feature can leave its routing links stale while all those tests pass. | Accretion, Discovery | [Extend the existing route](../../DESIGN.md#changing-a-contract). Check design links separately. See C3 for repeatable coverage. |

## Implementation units

Each unit has one implementation turn and one correction turn.
Start each with a failing public example. Finish with the focused check and `npm test`.

**C1. Distinguish an empty scan.** In `bin/check.mjs`, if an otherwise complete scan reads
zero files, report `semantic check: no markup files found. Name a file or a folder with markup.`
on stderr. Return 2 with empty stdout. This changes the exit status for empty scans.
Keep help, explicitly named files, mixed scans and unresolved links unchanged.
Verify the exact streams and status in `test/check.test.mjs` and `test/cli.test.mjs`.

The [document tests](../../test/docs.test.mjs) also scan temporary folders. All three
guides currently yield zero inline start tags. In `checkSamples`, skip the scan only
when the sample list is empty. Keep the exact success check for every nonempty list.
When C1 lands, update both the [public instructions](../../README.md#check-markup)
and the [status table](../../DESIGN.md#checker). Move empty scans from status 0 to 2.

**C2. Remove misleading advice.** In `bin/check.mjs`, keep the line findings and count.
Remove the unconditional suggestion after the count. Keep class options in help and the README.
In `test/check.test.mjs` and `test/cli.test.mjs`, verify that a missing tooltip label
ends with `1 problem.` and exit 1. Retain migration hints and the exit 2 precedence
for incomplete scans.

**C3. Check internal links.** In `test/docs.test.mjs`, extend the relative link check
to `DESIGN.md` and the plans. Keep the public markup checks separate. The current
check skips same-page links and discards headings on links to other files.
Use separate samples for a missing file, a missing same-page heading and a missing
heading in another file. Each failure must name the source and the full broken
target. Correct each link and verify success.
Until then, check links when reviewing the diff.

No new command, registry or baseline is needed. The release owner can align the lockfile
metadata during release preparation. Changing the reminder text would make existing
generated files unfamiliar. Keep that change out of scope until upgrades preserve user files.
