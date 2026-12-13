---
title: Semantic composition and checker reliability - Plan
type: fix
date: 2026-12-12
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
status: historical
---

# Semantic composition and checker reliability - Plan

**Historical plan.** The fixes for U1 through U18 landed between `b55e9a8` and
`0ae9f78`. Keep the acceptance examples for regression checks. The instructions
below describe that work. For current decisions and checks, start with the
[system design](../../DESIGN.md). The [agent operation plan](agent-operation.md)
records the remaining gaps in agent operation.

## Goal Capsule

Authors can combine the documented controls without losing access to content or actions. The CLI protects user files and reports errors against the right markup.

The 18 findings from the v0.5.0 review at `eafdcdd` defined this scope. The owner controls publication. Stop if a change requires deleting user data or relaxing a historical baseline.

---

## Product Contract

### Requirements

R1. Reinstalling the generated reminder must preserve unrelated skills and reference files.

R2. A keyboard user can skip closed dialogs, see focus on fields and toast controls, and dismiss a resized overlay. A disabled native button cannot submit.

R3. Tab panels can contain normal radio groups. Icon buttons with text must fit the text. Loading regions preserve explicitly visible content.

R4. Prose links have a persistent cue. Muted table text meets 4.5:1 on striped and hovered cards. Fields and switches have distinguishable edges in all three themes.

R5. The checker handles external styles, self-closing JSX styles, tooltip hosts, native templates and encoded static values. Application styles cannot reserve prefixes. Preserve dynamic values and framework templates.

R6. Document the exact table wrapper. Keep the 16 classes and 12 data attributes, native HTML behavior, and script-free use.

---

## Planning Contract

### High-Level Technical Design

KTD1. Use the existing component layers and the final hiding layer. Preserve native popover state while it is open. Let normal desktop layout resume on dismissal. Keep the established search autofocus and toast placement decisions.

KTD2. Measure rendered colors before selecting stronger edges. Keep decorative dividers independent. Record only measured intentional changes to the parity comparison. Do not regenerate Alloy 1.x fixtures.

KTD3. Read reserved names from the kit before merging page vocabulary. Scope native HTML templates separately. Keep the checker dependency-free where practical. Document the exact character reference support if it remains partial.

### Acceptance examples

AE1. Refuse to overwrite an unfamiliar `SKILL.md`, even if it links to `docs/reference.md`. Never remove the adjacent `reference.md`. Accept an identical generated reminder.

AE2. In the invoice example, open the drawer at 375 px and widen to 1280 px. The heading must remain reachable. Repeat with a custom drawer width, a scrolled page and right-to-left text. If search stays open across 769 px, keep Close accessible. On dismissal restore the normal header.

AE3. In a template, a duplicate ID must not shadow a live toast target. In static HTML, decode decimal and hexadecimal references such as `stack&#32;cluster` and `pr&#105;mary`. Preserve source line numbers. If the checker handles only some named references, document the limit.

AE4. Measure control edges against page and card surfaces with a target of 3:1. A stronger resting edge must leave a separate indicator for focus. Keep the search field override and disabled appearance. Verify prose links in paragraphs independently of menu and tab links.

### Scope Boundaries

Compare the visual changes in AE4 with the current rendering. Do not add a runtime, change the release version, or redesign the example. Package metadata cleanup is outside this refinement.

---

## Implementation Units

Each unit has one implementation turn and one correction turn if review finds a defect. CSS units include the matching `dist` outputs. The test column names the required behavior before commit.

| Unit | Findings | Files | Test |
|---|---|---|---|
| U1. Protect installation | 1 | `bin/cli.mjs`, `test/cli.test.mjs` | Fresh and repeat installs succeed. Unknown files retain their exact bytes. |
| U2. Protect dialogs | 2 | `_dialog.scss`, overlay tests | Tab skips a closed stack before and after dismissal. |
| U3. Correct form guidance | 3 | `docs/migration.md`, form examples | Native disabled actions cannot submit. |
| U4. Preserve field focus | 4 | `_field.scss`, controls tests | Invalid and bare controls retain a visible outline. |
| U5. Contrast on inverse surfaces | 5 | `_toast.scss`, contrast tests | Focused Close reaches 3:1 on a toast. |
| U6. Resize open overlays | 6 | `_drawer.scss`, `_search.scss`, shell and overlay tests | Cross 993 and 769 px while open. Dismiss and verify restored layout. |
| U7. Scope tab rows | 7 | `_tabs.scss`, disclosure tests | Nested form radios stay visible and independent. |
| U8. Fit text beside icons | 8 | `_button.scss`, controls tests | Download fits. Icon-only controls remain square. |
| U9. Preserve loading exceptions | 9 | `_skeleton.scss`, data tests | Wrapped headings and SVG stay visible. Ordinary siblings remain masked. |
| U10. Correct table contrast | 10 | `_table.scss`, contrast tests | Composite row colors over the card at rest and hover. |
| U11. Distinguish inline links | 11 | `_base.scss`, README, foundations tests | Underline prose links. Preserve component links. |
| U12. Strengthen control edges | 12 | `_field.scss`, `_check.scss`, contrast and parity tests | Verify edges and focus separately on the page and card. |
| U13. Reserve kit names only | 13 | `bin/check.mjs`, checker tests | Inline and external CSS give identical prefix diagnostics. |
| U14. Accept empty styles | 14 | Same checker files | JSX reports the next unknown class without crashing. |
| U15. Validate tooltip markup | 15 | Checker and vocabulary files | Reject invalid combined placement and blank labels. |
| U16. Isolate template contents | 16 | Checker and tests | Inert IDs and styles cannot suppress live diagnostics. |
| U17. Decode attributes | 17 | Checker and tests | Encoded class separators and variant characters match plain HTML. |
| U18. Clarify stacking | 18 | `docs/reference.md` | Direct region wrapper stacks at 768 px and keeps columns above it. |

---

## Verification Contract

First run the new public regression against the old behavior. For documentation, verify the actual described browser behavior. Run focused tests after each correction. Serialize Sass builds and stage only the relevant output. Run `npm test`, `node bin/cli.mjs check example.html`, and all Playwright specs in the six configured projects. Use Playwright MCP on the running example. Inspect the final diff and check the working tree. Close browsers and the local server.

---

## Definition of Done

Each unit meets its test column. The generated files match Sass. The existing gates pass. Record any remaining limits with the verification results. Keep all commits local.
