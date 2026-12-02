---
title: Playwright ariaSnapshot drops a visible element under a hidden ancestor
date: 2026-12-01
category: test-failures
module: test/e2e accessibility checks
problem_type: test_failure
component: testing_framework
symptoms:
  - "ariaSnapshot of html returned an empty document while the header search was open and visible"
  - The native Chromium accessibility tree kept the search, its buttons and its field
root_cause: wrong_api
resolution_type: test_fix
severity: medium
framework_version: playwright 1.65.1
tags: [playwright, aria-snapshot, accessibility-tree, visibility, cdp, popover, search]
---

# Playwright ariaSnapshot drops a visible element under a hidden ancestor

## Problem

U9 in `docs/ux-fix-plan.md` hides the page behind the open header search. A first rule set `visibility: hidden` on `.shell` and `visibility: visible` on the open search. Playwright `locator.ariaSnapshot()` then reported an empty document. That result suggested that a screen reader gets nothing, which was false.

## Symptoms

- In Chromium at 375x812, with `test/fixtures/2x/search-popover.html`, `page.locator('html').ariaSnapshot()` returned only `- document`.
- The search was open and visible on the screen.
- The native Chromium accessibility tree kept `banner`, `search`, the "Close search" button and the searchbox.

## What Didn't Work

The snapshot was the only evidence of what a screen reader gets. With the ancestor rule, it gave a false failure. Playwright 1.65.1 has no `page.accessibility`, so the old snapshot API was not available as a second source.

## Solution

Read the native Chromium tree as the second source:

```js
const cdp = await page.context().newCDPSession(page);
const { nodes } = await cdp.send('Accessibility.getFullAXTree');
```

The committed rule in `scss/components/_search.scss` hides the siblings of the search path, not an ancestor. So every ancestor of the search stays visible. With that rule, the snapshot and the native Chromium tree show the same search controls, and neither shows `main`. The test "at 375px the open search leaves only the opener and the search in the accessibility tree" in `test/e2e/disclosure.spec.mjs` asserts the snapshot.

## Why This Works

`ariaSnapshot` does not include an element under a `visibility: hidden` ancestor, even when that element sets `visibility: visible` again. The native Chromium accessibility tree includes such an element.

## Prevention

- When a CSS rule hides an ancestor and shows a descendant again, do not use `ariaSnapshot` as the only evidence. Compare it with `Accessibility.getFullAXTree` in Chromium.
- The Firefox and WebKit native trees are not measured for this case. Real VoiceOver output is not measured either.

## Related Issues

- `docs/ux-fix-plan.md`, section "U9 Hide the page behind the open search".
- `docs/solutions/test-failures/playwright-screenshot-device-scale-pixel-sampling.md`: another case where a Playwright measurement misled a check.
