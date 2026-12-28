# Agent operation plan

[Start with the system design](../../DESIGN.md). This plan owns the gaps in agent operation.
C1 through C3 are complete. The gaps below describe the original design review at
`b808343`. Use the system design for current behavior.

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
exit 1. The checker still reports unresolved links with exit 2.

C3 passed all 160 tests with `npm test`. The link check now covers the design and
all Markdown files directly in `docs/plans/`. Five broken links in temporary copies
failed with their source and target. The corrected links passed.

The checker passed 64 combinations of empty, clean, invalid and unresolved inputs.
`npm run test:mutation` caught all 268 vocabulary mutations. Two checker mutations
timed out. The isolated rerun with `--mutate bin/check.mjs --timeoutMS 12000` caught
all 1,083 checker mutations without a timeout.

## Gaps by effect

Higher rows can cause a false pass, an unintended write or work against the wrong contract.
Later rows affect the time and context needed to get a correct result.

| Effect and evidence at review | Criterion | Documented fix |
|---|---|---|
| A rebuild can conceal stale tracked CSS. The [local browser script](../../package.json) builds first. [CI](../../.github/workflows/check.yml.off) tests the checkout. [Recording mode](../../test/support/record.mjs) can replace the expected values. | Control | [Check before writing](../../DESIGN.md#verification). Separate comparison, rebuild and release. Leave baseline recording off. |
| A clean scan can cover no files. With [the original walk](../../bin/check.mjs), `node bin/cli.mjs check bin` returned 0. The [frozen example](../../test/fixtures/2x/example.html) produced 20 findings while the root page passed. | Control, Cost | [Name the actual pages](../../DESIGN.md#checker). Separate current, historical and local pages. See C1 for the missing signal. |
| A tag can publish after only the [publish workflow](../../.github/workflows/publish.yml.off) checks. [Package](../../package.json) version 0.7.0 and [lockfile](../../package-lock.json) root version 0.6.0 disagree. Neither proves publication. | Discovery, Control | [Identify the version source and owner](../../DESIGN.md#release). Record the mismatch for the release owner. |
| The [README](../../README.md#performance) points to archived open work. The [composition plan](2026-12-12-1115-fix-semantic-composition-plan.md) still directed implementation after its fixes landed. | Discovery | [Start at the root](../../DESIGN.md#start-here). Mark the earlier plan as history and retain its acceptance cases. |
| The [checker summary](../../bin/check.mjs) suggested CSS or class exemptions even for a missing accessible name. An unresolved link can leave valid findings beside an incomplete scan. | Feedback | [Use the line diagnostic and both streams](../../DESIGN.md#checker). See C2 for the summary. |
| A valid [table role](../../bin/check.mjs) cannot establish the [region width](../../scss/components/_table.scss). Selector rules, exceptions and browser behavior have different owners. | Legibility | [Map each interface to its owner and test](../../DESIGN.md#module-map). Follow the table example across the boundary. |
| The [generated reminder](../../bin/cli.mjs) gives a pathless package command. It can scan unrelated files. Reinstallation can say `Updated` without a write. | Cost, Feedback | [Use the clone directly](../../DESIGN.md#checker). Keep installation optional. Preserve existing reminders because installation compares their exact content. |
| [Document tests](../../test/docs.test.mjs) covered only three public files. A new feature can leave its routing links stale while all those tests pass. | Accretion, Discovery | [Extend the existing route](../../DESIGN.md#changing-a-contract). C3 checks the design and plans with the guides. |

## Acceptance checks

**C1. Empty scans.** Run `node --test test/check.test.mjs test/cli.test.mjs` for C1 and C2.
An otherwise complete scan with zero files must leave stdout empty and report
`semantik check: no markup files found. Name a file or a folder with markup.`
on stderr. Keep the [public instructions](../../README.md#check-markup) and
[status table](../../DESIGN.md#checker) in sync. Skip empty sample lists in the
[document tests](../../test/docs.test.mjs). Check every nonempty list.

**C2. Diagnostic summaries.** Keep each finding, migration hint and final count.
Keep the class options in help. An incomplete scan must return 2 even with findings.

**C3. Internal links.** Run `node --test test/docs.test.mjs`. In a temporary copy, try
a missing file, a missing same-page heading and a missing heading in another file.
Each failure must name the source and the full broken target. Correct each link
and verify success.

No new command, registry or baseline is needed. The release owner can align the lockfile
metadata during release preparation. Changing the reminder text would make existing
generated files unfamiliar. Keep that change out of scope until upgrades preserve user files.
