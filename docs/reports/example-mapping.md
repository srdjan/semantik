# Example page mapping ledger

Date 2026-11-30. Unit U8c of docs/plan.md section 12. Files: test/fixtures/1x/example.html (1.x) and example.html (2.0). Commit 65f392a. The first run used commit 85d373a. Rerun on 2026-12-01 after the page scrollbar rule was added, and again after the footer change of decision 9.

## Method

Engine: Chromium from Playwright. Viewport: 1280 by 900. Theme: light. Device scale factor: 1. Reduced motion, locale en-US, time zone UTC. The script blocks every request that is not `file:`. The Google fonts and the icon sheet do not load.

Scripts are in /tmp/u8c/. `measure.mjs` measures both pages and writes `data.json`. `ledger.mjs` reads `data.json`, measures a few more values and writes this file. `run3.txt` is the log of `measure.mjs`.

Counts come from a regex over the source files: tokens of each `\sclass="([^"]*)"` split on whitespace, and each `\sstyle="..."`. The script reproduced every count in the task: 2,242 and 123 class tokens, 65, 42 and 67 uses, 14 and 5 style attributes, 73 page rules.

A tracked element is an element whose class attribute holds the class. The script scans the source for start tags and matches them to the DOM in order. Every element got a line (no unmatched tag in either page). A line is the line of the start tag.

The script pairs each 1.x element with a 2.0 element by the normalized text of the element. It ignores the 1.x `.tip` tooltip spans. Elements that nest with the same text form one chain. The k-th 1.x chain pairs with the k-th 2.0 chain of the same text. The 2.0 element is the innermost element of its chain. The 1.x value is the value of the tracked element. For all rows, the tracked 1.x element and the innermost 1.x element have the same value.

The script opens each popover and the dialog in its own turn, with `showPopover()` or `showModal()`. It does not change any `popover` attribute. It reads the values, then closes the popover before the next one. An adopted style sheet turns off transitions and animations.

To find the source, the script reads the CSSOM of constructed copies of dist/alloy.css and of the page `<style>` block. It keeps rules whose selector matches the element. Media and supports conditions are evaluated at 1280. It computes the specificity of each selector. Unlayered page CSS beats every layer, and a later layer beats an earlier one. The layer order is alloy.reset, alloy.tokens, alloy.base, alloy.layout, alloy.components, alloy.utilities. A rule with `inherit` passes the lookup to the parent. A value check follows each winner: the script substitutes the declared value and compares it with the computed value. 166 of the 166 rows that have a rule pass this check. 0 do not.

At 1280 the kit holds 12 grouping rules, for example `@container`, that the script cannot evaluate. No winner of a text row came from such a rule.

Page CSS removal test: the script disables the page `<style>` block. It adopts a copy that omits one rule. It compares the computed values, for the properties of that rule, of every element that the rule matches. It runs at 1280 and at 375.

Hand checks: ten text rows were compared with the source files by eye and by an assertion in `ledger.mjs`. They are 1.x lines 53, 46, 226 (`text-muted`), 337, 505, 532 (`text-secondary`) and 99, 28, 595, 504 (`font-weight-600`).

## Class tokens

The 1.x page has 2,242 class tokens. The 2.0 page has 123 class tokens. The 2.0 page has 15 distinct classes.

| Class | Count |
| --- | --- |
| `material-icons` | 61 |
| `cluster` | 23 |
| `avatar` | 10 |
| `badge` | 8 |
| `visually-hidden` | 7 |
| `card` | 3 |
| `stack` | 3 |
| `callout` | 1 |
| `center` | 1 |
| `choices` | 1 |
| `grid` | 1 |
| `shell` | 1 |
| `stats` | 1 |
| `tabs` | 1 |
| `toggle` | 1 |

The class `material-icons` comes from the Google icon sheet, not from the kit. The 1.x page has 66 such tokens. The 2.0 page has 61. Without them the totals are 2176 (1.x) and 62 (2.0).

## text-muted

The 1.x page has 65 uses.

| 1.x line | 1.x element | 2.0 line | 2.0 element | Source of the look in 2.0 | 1.x value | 2.0 value |
| --- | --- | --- | --- | --- | --- | --- |
| 46 | `span "space_dashboardOverview"` | 184 | `li "space_dashboardOverview"` | page CSS rule `[data-page-quiet]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 48 | `span "groupClients"` | 186 | `li "groupClients"` | page CSS rule `[data-page-quiet]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 49 | `span "paymentsPayments"` | 187 | `li "paymentsPayments"` | page CSS rule `[data-page-quiet]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 50 | `span "insightsReports"` | 188 | `li "insightsReports"` | page CSS rule `[data-page-quiet]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 53 | `p "One page of a made-up app. Only Invoices..."` | 192 | `small "One page of a made-up app. Only Invoices..."` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 72 | `span "search"` | 202 | `form::before` | removed: the 2.0 page has no icon element. The component rule `search form:has(input[type="search"])::before` draws it (background-color, measured on `form::before`) | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 76 | `div "Recent searches"` | 206 | `p "Recent searches"` | page CSS rule `[data-page-recent] > p` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 77 | `i "schedule"` | 207 | `i "schedule"` | page CSS rule `[data-page-recent] a > .material-icons` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 78 | `i "schedule"` | 208 | `i "schedule"` | page CSS rule `[data-page-recent] a > .material-icons` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 79 | `i "schedule"` | 209 | `i "schedule"` | page CSS rule `[data-page-recent] a > .material-icons` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 99 | `span "Nov 11"` | 223 | `small "Nov 11"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 103 | `span "Nov 12"` | 227 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 107 | `span "Nov 12"` | 231 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 117 | `div "alex@example.com"` | 239 | `small "alex@example.com"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 156 | `div "12 invoices"` | 267 | `small "12 invoices"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 163 | `div "3 invoices"` | 268 | `small "3 invoices"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 177 | `div "2 days faster than October"` | 270 | `small "2 days faster than October"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 192 | `span "24"` | 283 | `span "24"` | component rule `.tabs [role="radiogroup"] > label > span` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 193 | `span "3"` | 284 | `span "3"` | component rule `.tabs [role="radiogroup"] > label > span` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 194 | `span "10"` | 285 | `span "10"` | component rule `.tabs [role="radiogroup"] > label > span` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 195 | `span "2"` | 286 | `span "2"` | component rule `.tabs [role="radiogroup"] > label > span` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 202 | `span "search"` | 293 | `form::before` | removed: the 2.0 page has no icon element. The component rule `search form:has(input[type="search"][data-size="sm"])::before` draws it (background-color, measured on `form::before`) | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 226 | `tr "Select Invoice Client Due Status Amount ..."` | 318 | `tr "Select Invoice Client Due Status Amount ..."` | component rule `thead tr` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 239 | `span "Nov 15"` | 331 | `small "Nov 15"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 245 | `button "edit"` | 337 | `i "edit"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 246 | `a "download"` | 338 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 251 | `span "Nov 14"` | 343 | `small "Nov 14"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 257 | `button "edit"` | 349 | `i "edit"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 258 | `a "download"` | 350 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 263 | `span "Nov 12"` | 355 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 269 | `button "notifications_active"` | 361 | `i "notifications_active"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 270 | `a "download"` | 362 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 275 | `span "Nov 10"` | 367 | `small "Nov 10"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 281 | `button "notifications_active"` | 373 | `i "notifications_active"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 282 | `a "download"` | 374 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 287 | `span "Nov 3"` | 379 | `small "Nov 3"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 293 | `a "receipt"` | 385 | `i "receipt"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 294 | `a "download"` | 386 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 299 | `span "Oct 28"` | 391 | `small "Oct 28"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 305 | `button "notifications_active"` | 397 | `i "notifications_active"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 306 | `a "download"` | 398 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 311 | `span "Oct 24"` | 403 | `small "Oct 24"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 317 | `button "notifications_active"` | 409 | `i "notifications_active"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `button` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 318 | `a "download"` | 410 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 323 | `span "Oct 20"` | 415 | `small "Oct 20"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 329 | `a "receipt"` | 421 | `i "receipt"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 330 | `a "download"` | 422 | `i "download"` | component rule `td :is(button, a)[data-variant="ghost"]`, inherited from `a` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 339 | `span "Previous"` | 432 | `span "Previous"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant]):is(:disabled, [aria-disabled="true"])` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 349 | `tr "Invoice Client Due Amount Actions"` | 444 | `tr "Invoice Client Due Amount Actions"` | component rule `thead tr` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 359 | `span "Oct 28"` | 454 | `small "Oct 28"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 366 | `span "Oct 24"` | 461 | `small "Oct 24"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 373 | `span "Oct 15"` | 468 | `small "Oct 15"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 391 | `tr "Invoice Client Paid on Amount"` | 489 | `tr "Invoice Client Paid on Amount"` | component rule `thead tr` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 448 | `span "Last 90 days"` | 546 | `small "Last 90 days"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 476 | `span "$3,600.00 by card"` | 572 | `small "$3,600.00 by card"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 477 | `span "Nov 11"` | 573 | `small "Nov 11"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 481 | `span "Twice, from an email"` | 577 | `small "Twice, from an email"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 482 | `span "Nov 12"` | 578 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 486 | `span "$4,800.00, due Nov 26"` | 582 | `small "$4,800.00, due Nov 26"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 487 | `span "Nov 12"` | 583 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 491 | `span "Harbor & Pine, $1,980.00"` | 587 | `small "Harbor & Pine, $1,980.00"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 492 | `span "Nov 12"` | 588 | `small "Nov 12"` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 518 | `p "Ledger is a made-up app. This page is on..."` | 607 | `p "Ledger is a made-up app. This page is on..."` | page CSS rule `[data-page-closing]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 531 | `span "INV-0150"` | 619 | `span "INV-0150"` | page CSS rule `[data-page-ref]` | rgb(95, 109, 129) | rgb(95, 109, 129) |
| 596 | `span "They get a link to pay by card or bank t..."` | 678 | `small "They get a link to pay by card or bank t..."` | element rule `small` | rgb(95, 109, 129) | rgb(95, 109, 129) |

Rows per source kind: page CSS rule 10, element rule 29, removed 2, component rule 24. Total 65.

## text-secondary

The 1.x page has 42 uses.

| 1.x line | 1.x element | 2.0 line | 2.0 element | Source of the look in 2.0 | 1.x value | 2.0 value |
| --- | --- | --- | --- | --- | --- | --- |
| 119 | `i "person_outline"` | 240 | `i "person_outline"` | component rule `menu[popover] > li > a > .material-icons` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 120 | `i "credit_card"` | 241 | `i "credit_card"` | component rule `menu[popover] > li > a > .material-icons` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 121 | `i "logout"` | 242 | `i "logout"` | component rule `menu[popover] > li > a > .material-icons` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 134 | `p "24 invoices in the last 90 days"` | 253 | `p "24 invoices in the last 90 days"` | page CSS rule `[data-page-heading] p` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 141 | `i "table_view"` | 258 | `i "table_view"` | component rule `menu[popover] > li > a > .material-icons` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 142 | `i "picture_as_pdf"` | 259 | `i "picture_as_pdf"` | component rule `menu[popover] > li > a > .material-icons` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 154 | `div "Outstanding"` | 267 | `dt "Outstanding"` | component rule `dl.stats dt` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 161 | `div "Overdue"` | 268 | `dt "Overdue"` | component rule `dl.stats dt` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 168 | `div "Paid in November"` | 269 | `dt "Paid in November"` | component rule `dl.stats dt` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 175 | `div "Time to get paid"` | 270 | `dt "Time to get paid"` | component rule `dl.stats dt` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 241 | `td "Nov 29"` | 333 | `time "Nov 29"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 242 | `span "editDraft"` | 334 | `span "editDraft"` | component rule `.badge` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 253 | `td "Nov 28"` | 345 | `time "Nov 28"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 254 | `span "editDraft"` | 346 | `span "editDraft"` | component rule `.badge` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 265 | `td "Nov 26"` | 357 | `time "Nov 26"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 277 | `td "Nov 24"` | 369 | `time "Nov 24"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 289 | `td "Nov 17"` | 381 | `time "Nov 17"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 301 | `span "Nov 11"` | 393 | `time "Nov 11"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 313 | `span "Nov 7"` | 405 | `time "Nov 7"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 325 | `td "Nov 3"` | 417 | `time "Nov 3"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 337 | `span "1 to 8 of 24"` | 430 | `span "1 to 8 of 24"` | page CSS rule `[data-page-footer] > span` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 361 | `span "Nov 11"` | 456 | `time "Nov 11"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 368 | `span "Nov 7"` | 463 | `time "Nov 7"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 375 | `span "Oct 29"` | 470 | `time "Oct 29"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 382 | `span "3 overdue, $4,860.00 in total"` | 478 | `span "3 overdue, $4,860.00 in total"` | page CSS rule `[data-page-footer] > span` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 402 | `td "Nov 11, by card"` | 500 | `time "Nov 11, by card"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 408 | `td "Nov 9, bank transfer"` | 506 | `time "Nov 9, bank transfer"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 414 | `td "Nov 6, by card"` | 512 | `time "Nov 6, by card"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 420 | `td "Nov 2, bank transfer"` | 518 | `time "Nov 2, bank transfer"` | tone rule `[data-tone]` (alloy.base) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 426 | `span "1 to 4 of 10"` | 525 | `span "1 to 4 of 10"` | page CSS rule `[data-page-footer] > span` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 434 | `span "edit_note"` | 533 | `i "edit_note"` | component rule `.avatar[data-tone]`, inherited from `span` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 436 | `p "INV-0149 for Okafor Legal and INV-0148 f..."` | 535 | `p "INV-0149 for Okafor Legal and INV-0148 f..."` | page CSS rule `[data-page-empty] > p:last-of-type` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 452 | `span "$14,200"` | 550 | `data "$14,200"` | page CSS rule `[data-page-share] > data` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 456 | `span "$12,800"` | 554 | `data "$12,800"` | page CSS rule `[data-page-share] > data` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 460 | `span "$9,450"` | 558 | `data "$9,450"` | page CSS rule `[data-page-share] > data` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 464 | `span "$7,540"` | 562 | `data "$7,540"` | page CSS rule `[data-page-share] > data` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 505 | `i "expand_more"` | 598 | `summary::after` | removed: the 2.0 page has no chevron element. The component rule `summary:not(:has([data-show]))::after` draws it (background-color, measured on `summary::after`) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 507 | `p "Three days before the due date, on the d..."` | 599 | `p "Three days before the due date, on the d..."` | component rule `details > :not(summary)` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 512 | `i "expand_more"` | 602 | `summary::after` | removed: the 2.0 page has no chevron element. The component rule `summary:not(:has([data-show]))::after` draws it (background-color, measured on `summary::after`) | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 514 | `p "Yes. The invoice stays open, showing wha..."` | 603 | `p "Yes. The invoice stays open, showing wha..."` | component rule `details > :not(summary)` | rgb(84, 91, 109) | rgb(84, 91, 109) |
| 532 | `button "close"` | 620 | `i "close"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])`, inherited from `button` | rgb(84, 91, 109) | rgb(58, 64, 95) (change 12) |
| 586 | `i "expand_more"` | 667 | `summary::after` | removed: the 2.0 page has no chevron element. The component rule `summary:not(:has([data-show]))::after` draws it (background-color, measured on `summary::after`) | rgb(84, 91, 109) | rgb(84, 91, 109) |

Rows per source kind: component rule 15, page CSS rule 9, tone rule 15, removed 3. Total 42.

## font-weight-600

The 1.x page has 67 uses.

| 1.x line | 1.x element | 2.0 line | 2.0 element | Source of the look in 2.0 | 1.x value | 2.0 value |
| --- | --- | --- | --- | --- | --- | --- |
| 28 | `a "Alloy CSS"` | 170 | `b "alloy-sem"` | element rule `b` | 600 | 600 |
| 29 | `a "Docs"` | 171 | `a "Docs"` | page CSS rule `[data-page-banner] a` | 600 | 600 |
| 30 | `a "page templates"` | none | none | dropped: the 2.0 page has no link `page templates`. The footer credits Alloy CSS 1.3.0 in its place (decision 9) | 600 | none |
| 47 | `a "receipt_longInvoices24"` | 185 | `a "receipt_longInvoices24"` | component rule `.shell > aside[popover] nav li > a[aria-current]:not([aria-current="false"])` | 600 | 600 |
| 76 | `div "Recent searches"` | 206 | `p "Recent searches"` | page CSS rule `[data-page-recent] > p` | 600 | 600 |
| 94 | `a "Mark all as read"` | 219 | `a "Mark all as read"` | page CSS rule `[data-page-notices] > div > a` | 600 | 600 |
| 99 | `b "Okafor Legal"` | 223 | `b "Okafor Legal"` | element rule `b` | 600 | 600 |
| 103 | `b "Brightline Studio"` | 227 | `b "Brightline Studio"` | element rule `b` | 600 | 600 |
| 107 | `b "Harbor & Pine"` | 231 | `b "Harbor & Pine"` | element rule `b` | 600 | 600 |
| 116 | `div "Alex Morgan"` | 239 | `b "Alex Morgan"` | element rule `b` | 600 | 600 |
| 137 | `button "downloadExport"` | 256 | `button "downloadExport"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 144 | `button "addNew invoice"` | 261 | `button "addNew invoice"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 170 | `div "trending_up18% more than October"` | 269 | `small "trending_up18% more than October"` | component rule `dl.stats dd > small[data-tone]` | 600 | 600 |
| 186 | `label "Review them"` | 277 | `label "Review them"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 192 | `label "All 24"` | 283 | `label "All 24"` | component rule `.tabs [role="radiogroup"] > label` | 600 | 600 |
| 193 | `label "Overdue 3"` | 284 | `label "Overdue 3"` | component rule `.tabs [role="radiogroup"] > label` | 600 | 600 |
| 194 | `label "Paid 10"` | 285 | `label "Paid 10"` | component rule `.tabs [role="radiogroup"] > label` | 600 | 600 |
| 195 | `label "Drafts 2"` | 286 | `label "Drafts 2"` | component rule `.tabs [role="radiogroup"] > label` | 600 | 600 |
| 205 | `button "calendar_todayLast 90 daysexpand_more"` | 297 | `button "calendar_todayLast 90 daysexpand_more"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 210 | `a "Last 90 dayscheck"` | 300 | `a "Last 90 dayscheck"` | component rule `menu[popover] > li > a[aria-current]:not([aria-current="false"])` | 600 | 600 |
| 218 | `span "Selected invoices"` | 308 | `b "Selected invoices"` | element rule `b` | 600 | 600 |
| 219 | `button "sendRemind"` | 309 | `button "sendRemind"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 220 | `button "downloadDownload"` | 310 | `button "downloadDownload"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 239 | `a "INV-0149"` | 331 | `b "INV-0149"` | element rule `b` | 600 | 600 |
| 251 | `a "INV-0148"` | 343 | `b "INV-0148"` | element rule `b` | 600 | 600 |
| 263 | `a "INV-0147"` | 355 | `b "INV-0147"` | element rule `b` | 600 | 600 |
| 275 | `a "INV-0146"` | 367 | `b "INV-0146"` | element rule `b` | 600 | 600 |
| 287 | `a "INV-0145"` | 379 | `b "INV-0145"` | element rule `b` | 600 | 600 |
| 299 | `a "INV-0144"` | 391 | `b "INV-0144"` | element rule `b` | 600 | 600 |
| 301 | `span "5 days late"` | 393 | `b "5 days late"` | element rule `b` | 600 | 600 |
| 311 | `a "INV-0143"` | 403 | `b "INV-0143"` | element rule `b` | 600 | 600 |
| 313 | `span "9 days late"` | 405 | `b "9 days late"` | element rule `b` | 600 | 600 |
| 323 | `a "INV-0142"` | 415 | `b "INV-0142"` | element rule `b` | 600 | 600 |
| 340 | `a "Next"` | 433 | `a "Next"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 359 | `a "INV-0144"` | 454 | `b "INV-0144"` | element rule `b` | 600 | 600 |
| 361 | `span "5 days late"` | 456 | `b "5 days late"` | element rule `b` | 600 | 600 |
| 363 | `button "Remind"` | 458 | `button "Remind"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 366 | `a "INV-0143"` | 461 | `b "INV-0143"` | element rule `b` | 600 | 600 |
| 368 | `span "9 days late"` | 463 | `b "9 days late"` | element rule `b` | 600 | 600 |
| 370 | `button "Remind"` | 465 | `button "Remind"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 373 | `a "INV-0141"` | 468 | `b "INV-0141"` | element rule `b` | 600 | 600 |
| 375 | `span "18 days late"` | 470 | `b "18 days late"` | element rule `b` | 600 | 600 |
| 377 | `button "Remind"` | 472 | `button "Remind"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 383 | `button "Remind all 3"` | 479 | `button "Remind all 3"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 400 | `a "INV-0145"` | 498 | `b "INV-0145"` | element rule `b` | 600 | 600 |
| 406 | `a "INV-0140"` | 504 | `b "INV-0140"` | element rule `b` | 600 | 600 |
| 412 | `a "INV-0139"` | 510 | `b "INV-0139"` | element rule `b` | 600 | 600 |
| 418 | `a "INV-0142"` | 516 | `b "INV-0142"` | element rule `b` | 600 | 600 |
| 427 | `a "Next"` | 526 | `a "Next"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 435 | `div "2 drafts waiting"` | 534 | `b "2 drafts waiting"` | element rule `b` | 600 | 600 |
| 437 | `button "Finish INV-0149"` | 536 | `button "Finish INV-0149"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 504 | `span "When does a client get a reminder on the..."` | 598 | `summary "When does a client get a reminder on the..."` | component rule `summary` | 600 | 600 |
| 511 | `span "Can a client pay part of an invoice?"` | 602 | `summary "Can a client pay part of an invoice?"` | component rule `summary` | 600 | 600 |
| 519 | `a "Alloy CSS"` | 608 | `b "alloy-sem"` | element rule `b` | 600 | 600 |
| 520 | `a "See its source"` | none | none | dropped: the 2.0 page has no link `See its source`. The footer credits Alloy CSS 1.3.0 in its place (decision 9) | 600 | none |
| 520 | `a "82 ready-made pages"` | none | none | dropped: the 2.0 page has no link `82 ready-made pages`. The footer credits Alloy CSS 1.3.0 in its place (decision 9) | 600 | none |
| 540 | `label "Client"` | 625 | `label "Client"` | component rule `label:where(:not(:has(input:is([type="checkbox"], [type="radio"])), [data-variant]))` | 600 | 600 |
| 555 | `label "Issue date"` | 640 | `label "Issue date"` | component rule `label:where(:not(:has(input:is([type="checkbox"], [type="radio"])), [data-variant]))` | 600 | 600 |
| 560 | `legend "Payment due"` | 645 | `legend "Payment due"` | component rule `fieldset.choices > legend` | 600 | 600 |
| 570 | `label "Work"` | 653 | `label "Work"` | component rule `label:where(:not(:has(input:is([type="checkbox"], [type="radio"])), [data-variant]))` | 600 | 600 |
| 574 | `label "Hours"` | 657 | `label "Hours"` | component rule `label:where(:not(:has(input:is([type="checkbox"], [type="radio"])), [data-variant]))` | 600 | 600 |
| 578 | `label "Rate ($)"` | 661 | `label "Rate ($)"` | component rule `label:where(:not(:has(input:is([type="checkbox"], [type="radio"])), [data-variant]))` | 600 | 600 |
| 585 | `span "Note to the client"` | 667 | `summary "Note to the client"` | component rule `summary` | 600 | 600 |
| 595 | `span "Email it to the client now"` | 677 | `span "Email it to the client now"` | page CSS rule `[data-page-switch] > span > span:first-child` | 600 | 600 |
| 603 | `button "Cancel"` | 685 | `button "Cancel"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 604 | `button "Save draft"` | 686 | `button "Save draft"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |
| 605 | `button "Send invoice"` | 687 | `button "Send invoice"` | component rule `:where(button, a[data-variant], span[data-variant], label[data-variant])` | 600 | 600 |

Rows per source kind: element rule 28, page CSS rule 4, dropped 3, component rule 32. Total 67.

## Inline styles

The script measured the values at 1280, and at 375 with the search focused for lines 68 to 75. It also measured the focused search and close button at 768. Open issues lists each difference that needs a decision.

| 1.x line | 1.x value | 2.0 replacement | Source of the look in 2.0 |
| --- | --- | --- | --- |
| 68 | `max-width: 480px` | none; the header `search` element carries the width | component rule `.shell > header search` (sets `max-inline-size`; measured 480px at 1280). The 1.x inline value has no visible effect: with the search focused, the search input is 319px wide in 1.x and 319px wide in 2.0 at 375, and 712px and 712px at 768 (Chromium) |
| 69 | `top: 8px; left: 4px; z-index: 1001; width: 40px; height: 48px` | none; the header `button[data-show="focus"]` | component rule `.shell > header button[data-show="focus"]:has(+ search:focus-within)` (position, top, z-index; measured at 375 with focus: fixed, 8px, 1001). The size comes from the icon button rule (component rule, 40px by 40px). With the search focused, the button is 40x48 in 1.x and 40x40 in 2.0 at 375 and 768, y = 8 on both pages (three engines). Section 9 change 12 covers the 40px box (decision 8) |
| 70 | `--fullscreen-padding: 8px 12px 8px 44px` | none; the header `search` element | not named: the cascade script reads physical longhands only. At 375 with focus the 2.0 padding is 8px 12px 8px 44px, as in 1.x. See Open issues |
| 72 | `width: 40px; pointer-events: none` | none; the `search` element draws the icon | component rules `search form:has(input[type="search"])::before` (the icon) and `search input[type="search"]` (`padding-inline-start`, measured 40px) |
| 75 | `top: calc(100% + 4px)` | none; the `[data-show="focus"]` block in `search` (it also has `data-page-recent`) | component rule `search > [data-show="focus"]` (position absolute, `top: calc(100% + 4px)`, measured). At 375 with focus: `.shell > header search:focus-within > [data-show="focus"]` (position static) |
| 88 | `top: 9px; right: 10px` | page CSS rule at line 71, `[data-page-unread]::after` | page CSS rule `[data-page-unread]::after` (top 9px, right 10px, measured on the pseudo-element) |
| 91 | `width: 340px` | `style="--popover-width: 340px"` stays (see the 2.0 table) | component rule that reads `--popover-width` (line 1338 `:where([popover]:not([popover=manual], [role=status], [role=alert], .shell > :is(nav, aside)))`). Measured with the panel opened by showPopover() and the popover attribute unchanged: 340px wide on both pages |
| 201 | `max-width: 320px` | page CSS rule at line 108, `[data-page-toolbar] > search` | page CSS rule `[data-page-toolbar] > search` (`max-inline-size: 320px`, measured) |
| 202 | `width: 32px; pointer-events: none` | none; the `search` element with `data-size="sm"` | component rules `search form:has(input[type="search"][data-size="sm"])::before` and `search input[type="search"][data-size="sm"]` (`padding-inline-start`, measured 32px) |
| 457 | `width: 90%` | `meter` element, `value="12800"` and `max="14200"` | component rules `meter`, `meter::-webkit-meter-bar`, `meter::-webkit-meter-optimum-value, ...` (alloy.components). Fill is value/max = 90.1% |
| 461 | `width: 67%` | `meter` element, `value="9450"` and `max="14200"` | the same `meter` rules. Fill is value/max = 66.5% |
| 465 | `width: 53%` | `meter` element, `value="7540"` and `max="14200"` | the same `meter` rules. Fill is value/max = 53.1% |
| 573 | `width: 88px` | page CSS rule at line 151, `[data-page-hours]` | page CSS rule `[data-page-hours]` (`inline-size: 88px`, measured) |
| 577 | `width: 112px` | page CSS rule at line 152, `[data-page-rate]` | page CSS rule `[data-page-rate]` (`inline-size: 112px`, measured) |

Meter note: plan section 7.8 replaces the three inline widths (1.x lines 457, 461, 465) with a `meter`. The fill follows value/max of the data: 90.1%, 66.5% and 53.1%. The rounded 1.x widths (90%, 67%, 53%) are not a target.

Kit rules for the focus state of the search (text search of dist/alloy.css, the first 8 lines found): line 1254 `.shell > header search:focus-within`: position, inset, z-index, overflow-y, max-inline-size, padding, background-color; line 1263 `.shell > header button[data-show=focus] + search:focus-within`: padding-inline-start; line 1266 `.shell > header search:focus-within > [data-show=focus]`: position, margin-top, border, border-radius, box-shadow, background; line 1274 `body:has(.shell > header search:focus-within)`: overflow; line 1277 `.shell > header:has(search:focus-within)`: z-index; line 1280 `.shell > header button[data-show=focus]:has(+ search:focus-within)`: position, top, inset-inline-start, z-index; line 1289 `.shell > header button[data-show=focus]:not(:has(+ search:focus-within))`: display.

The 2.0 page has 5 `style` attributes. Each sets only a custom property.

| 2.0 line | 2.0 value | Why it stays |
| --- | --- | --- |
| 213 | `--gap: var(--space-2)` | The kit rule reads the custom property (line 330 `.stack`; line 339 `.cluster`; line 348 `.grid`). The value belongs to one element. |
| 218 | `--popover-width: 340px` | The kit rule reads the custom property (line 1338 `:where([popover]:not([popover=manual], [role=status], [role=alert], .shell > :is(nav, aside)))`). The value belongs to one element. |
| 250 | `--gap: var(--space-4)` | The kit rule reads the custom property (line 330 `.stack`; line 339 `.cluster`; line 348 `.grid`). The value belongs to one element. |
| 255 | `--gap: var(--space-2)` | The kit rule reads the custom property (line 330 `.stack`; line 339 `.cluster`; line 348 `.grid`). The value belongs to one element. |
| 431 | `--gap: var(--space-2)` | The kit rule reads the custom property (line 330 `.stack`; line 339 `.cluster`; line 348 `.grid`). The value belongs to one element. |

## Page CSS

The page `<style>` block (lines 28 to 161 of example.html) holds 74 rules. Count method: the script counts the rules of the `<style>` block in the CSSOM. There are 69 rules at the top level and 5 inside `@media` blocks, one rule in each block. A rule with a selector list counts once (line 106). The `@import` at line 16 is in a separate `<style>` block and does not count.

| 2.0 line | Selector | What it sets | 1.x classes or inline style it replaces | Why no element or component rule covers it |
| --- | --- | --- | --- | --- |
| 30 | `[data-page-root]` | scrollbar-width | line 2: `scrollbar-thin` on `html` | The kit leaves the page scrollbar to the browser. In 1.x the class also set a scrollbar colour and made every scroll box in the page thin. 2.0 keeps only the thin page scrollbar. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 34 | `[data-page-banner]` | margin, padding, text-align, font-size, line-height, background-color | line 27: `text-body-3 text-center text-primary-dark-1 bg-primary-light-1 padding-y-8 padding-x-16 margin-0` | A note above the shell is not a kit component. Its padding, centring and size are page-only. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 35 | `[data-page-banner] a` | color, text-decoration, font-weight | lines 28-30: `a a-color-reset text-underline font-weight-600` | The kit gives `a` the link colour. The banner links keep the banner colour and an underline. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 38 | `[data-page-drawer]` | display, flex-direction | lines 36-37: `drawer`, `flex flex-column height-100v` | The column that moves the note to the bottom is page layout. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 40 | `[data-page-logo]` | display, align-items, gap, margin-block-start, padding-inline, padding-block-end, color | line 38: `a a-color-reset flex flex-items-center flex-gap-12 padding-x-24 padding-bottom-20` | A logo link is not a kit component. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 42 | `[data-page-logo] .avatar` | border-radius | line 39: `rounded-8` on the logo mark | The kit `avatar` is a circle. The logo mark is a rounded square. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 44 | `[data-page-logo] > span:last-child` | font-size, line-height, font-weight, color | line 40: `h5 font-weight-800 text-primary` | The product name takes the `h5` size at weight 800. No kit rule gives a `span` this look. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 46 | `[data-page-drawer] .material-icons` | font-size | lines 39, 46-50: `icon-20` | The icon sheet draws icons at 24px. The drawer needs 20px. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 48 | `[data-page-drawer] > nav` | padding-inline | line 45: `flex flex-column flex-gap-4 padding-x-12` on the nav | The nav side padding is page layout. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 49 | `[data-page-drawer] > nav > ul` | display, flex-direction, gap | line 45: `flex flex-column flex-gap-4` on the nav | The nav list is a column with 4px gaps. The 2.0 page uses a `ul`. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 51 | `[data-page-quiet]` | display, align-items, gap, padding, font-size, line-height, color | lines 46, 48-50: `flex flex-items-center padding-x-12 padding-y-8 text-body-2 text-muted`, and `margin-right-12` on the icon | A quiet nav item, which is not a link, has no kit component. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 53 | `[data-page-drawer] nav a > span:first-of-type` | flex-grow | line 47: `grow-1` on the link text | The current link text grows and pushes the count to the end. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 54 | `[data-page-drawer] nav a > span:last-child:not(:first-of-type)` | font-size, line-height, font-weight | line 47: `text-body-3` on the count | The count is small and not bold. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 56 | `[data-page-note]` | margin, padding-top | line 53: `margin-top-auto margin-x-24 padding-top-20` | The note sits at the bottom of the drawer. The `small` element rule gives colour and size. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 59 | `[data-page-recent] > p` | padding, font-size, line-height, font-weight, color | line 76: `text-body-3 font-weight-600 text-muted padding-x-8 padding-y-4` | The heading of the recent searches panel is a plain `p` with its own look. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 60 | `[data-page-recent] a` | display, align-items, gap, padding, border-radius, color | lines 77-79: `a a-color-reset flex flex-items-center flex-gap-12 padding-8 rounded-8 text-primary` | A recent-search row is not a kit component. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 61 | `[data-page-recent] a > .material-icons` | font-size, color | lines 77-79: `icon-20 text-muted` on the icon | The row icon is 20px and muted. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 62 | @media `(hover: hover) and (pointer: fine)` `[data-page-recent] a:hover` | background-color | lines 77-79: `hover-bg-surface` | The hover look of a recent-search row. It applies only when hover is available. Removal effect not tested: a hover state matches no element at rest. |
| 65 | `[data-page-menu]` | flex-shrink | line 62: `shrink-0` on the menu button | The button keeps its 40px width. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 67 | `[data-page-actions]` | margin-inline-start, flex-shrink | line 84: `margin-left-auto shrink-0`. The classes `flex flex-items-center flex-gap-8` come from `cluster` and `--gap`. | The two header controls sit at the end and do not shrink. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 70 | `[data-page-unread]` | position, display | lines 86, 88: `relative` on the button and the dot span | The wrapper holds the dot, because the button holds the tooltip in its own `::after`. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 71 | `[data-page-unread]::after` | content, position, top, right, inline-size, block-size, border-radius, background-color, pointer-events | line 88: `absolute circle size-8px bg-red-1` and `style="top: 9px; right: 10px"` | The red dot is decoration. No kit component draws it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 74 | `[data-page-notices] > div` | display, align-items, justify-content, padding, border-bottom | line 92: `flex flex-items-center flex-justify-between padding-x-16 padding-y-12 border-bottom border-subtle` | The head row of the notifications panel. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 75 | `[data-page-notices] > div > b` | font-size, line-height, font-weight | line 93: `text-body-2 font-weight-700 text-primary` | The panel title is a `b` with body-2 size at weight 700. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 76 | `[data-page-notices] > div > a` | font-size, line-height, font-weight | line 94: `a text-body-3 font-weight-600` | The link is small and semi-bold. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 77 | `[data-page-notices] > ul` | padding | line 96: `padding-8` | The list has 8px padding inside the panel. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 78 | `[data-page-notices] li > a` | display, gap, padding, border-radius, color | lines 97, 101, 105: `a a-color-reset flex flex-gap-12 padding-8 rounded-8` | A notification row is not a kit component. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 79 | `[data-page-notices] li > a > span:last-child` | min-inline-size, font-size, line-height | lines 99, 103, 107: `min-width-0` and `text-body-2` | The text part may shrink and has body-2 size. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 80 | `[data-page-notices] li small` | display, margin-block-start | lines 99, 103, 107: `block text-body-3 text-muted margin-top-2` | The date `small` is a block with 2px above it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 81 | @media `(hover: hover) and (pointer: fine)` `[data-page-notices] li > a:hover` | background-color | lines 97, 101, 105: `hover-bg-surface` | The hover look of a notification row. It applies only when hover is available. Removal effect not tested: a hover state matches no element at rest. |
| 84 | `[data-page-who]` | padding, margin-block-end, border-bottom | line 115: `padding-x-12 padding-y-8 margin-bottom-4 border-bottom border-subtle` | The name block at the top of the account menu. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 85 | `[data-page-who] > b` | display, font-size, line-height | line 116: `text-body-2 font-weight-600 text-primary` | The name is a block with body-2 size. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 86 | `[data-page-who] > small` | display | line 117: `text-body-3 text-muted` | The email `small` is a block. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 89 | `[data-page-heading]` | justify-content, align-items, margin-block-end | line 131: `flex-wrap flex-items-end flex-justify-between margin-bottom-24` | The heading row lines up to the bottom, with the buttons at the end. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 91 | `[data-page-heading] h1` | font-size, line-height, font-weight | line 133: `h3 font-weight-700 text-primary` | The page title is 28px on 32px. Removal changes the computed style: at 1280 yes, at 375 no. |
| 92 | @media `(width <= 576px)` `[data-page-heading] h1` | font-size, line-height | line 133: `h4-xs` | The page title is 24px on 28px up to 576px. Removal changes the computed style: at 1280 no, at 375 yes. |
| 94 | `[data-page-heading] p` | margin-block-start, font-size, line-height, color | line 134: `text-body-2 text-secondary margin-top-4` | The line under the title. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 97 | `[data-page-numbers]` | margin-block-end | line 151: `margin-bottom-16`, plus 4px from `flex-gutter-8` | The numbers row has 20px under it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 99 | `[data-page-callout]` | margin-block-end | line 183: `margin-bottom-16` | The banner has 16px under it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 102 | `[data-page-late]` | margin-inline-start | lines 301, 313, 361, 368, 375: `margin-left-4` | The late note keeps 4px before it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 104 | `[data-page-amount]` | text-align | lines 232, 353, 395: `text-right` on the three Amount headers. The third also has `padding-right-20`. | CSS cannot select a column, so a header over a numbers column needs a page rule to line up at the end (plan section 7.12). The kit lines up a `th` at the start. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 106 | `[data-page-toolbar], [data-page-bulk]` | padding | lines 200, 217: `padding-x-20 padding-y-16` | The toolbar and the bulk bar have 16px by 20px of padding. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 108 | `[data-page-toolbar] > search` | flex-grow, max-inline-size | line 201: `grow-1` and `style="max-width: 320px"` | The filter field grows up to 320px. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 110 | `[data-page-toolbar] > button` | margin-inline-start | line 205: `margin-left-auto` | The range button goes to the end. Removal changes the computed style: at 1280 yes, at 375 no. |
| 112 | `[data-page-bulk]` | background-color | line 217: `bg-primary-light-1` | The bulk bar has the light accent background. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 114 | `[data-page-bulk] > b` | margin-inline-end, font-size, line-height, color | line 218: `text-body-2 font-weight-600 text-primary-dark-1 margin-right-auto` | The count text is dark accent and pushes the buttons to the end. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 115 | @media `(width <= 576px)` `[data-page-bulk] > b` | inline-size | line 218: `width-100-xs` | The count text takes the whole row up to 576px. Removal changes the computed style: at 1280 no, at 375 yes. |
| 117 | `[data-page-footer]` | justify-content, padding, border-top | lines 336, 381, 425: `flex-justify-between padding-x-20 padding-y-16 border-top border-subtle` | The foot of a panel. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 118 | `[data-page-footer] > span` | font-size, line-height, color | lines 337, 382, 426: `text-body-2 text-secondary` | The text in the foot of a panel. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 121 | `[data-page-empty]` | display, flex-direction, align-items, padding, text-align | line 433: `flex flex-column flex-items-center text-center padding-x-20 padding-y-40` | The empty state is a centred column. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 123 | `[data-page-empty] .avatar` | inline-size, block-size, margin-block-end | line 434: `size-48px circle bg-sunken text-secondary margin-bottom-12` | The disc is 48px. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 124 | `[data-page-empty] .avatar > .material-icons` | font-size | line 434: `icon-24` | The icon in the disc is 24px. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 126 | `[data-page-empty] > p:last-of-type` | margin-block, font-size, line-height, color | line 436: `text-body-2 text-secondary margin-top-4 margin-bottom-16` | The text under the title. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 129 | `[data-page-panels]` | margin-block-start | line 443: `margin-top-8`, plus 4px from `flex-gutter-8` | The two panels sit 12px under the tabs. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 131 | `[data-page-share]` | display, flex-wrap, justify-content, row-gap | lines 452, 456, 460, 464: `flex flex-justify-between margin-bottom-8` | A share row holds a name and an amount, then the bar. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 132 | `[data-page-share] > :not(meter)` | font-size, line-height | lines 452, 456, 460, 464: `text-body-2` | The name and the amount have body-2 size. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 133 | `[data-page-share] > span` | font-weight | lines 452, 456, 460, 464: `text-primary font-weight-500` on the name | The name is medium weight. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 134 | `[data-page-share] > data` | color | lines 452, 456, 460, 464: `text-secondary` on the amount | The amount has the secondary colour. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 136 | `[data-page-activity] > li` | flex-wrap, align-items | lines 474, 479, 484, 489: `flex flex-gap-12` | An activity row keeps its icon at the top and does not wrap. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 137 | `[data-page-activity] p` | flex-grow, min-inline-size, font-size, line-height | lines 476, 481, 486, 491: `grow-1 min-width-0 text-body-2 text-primary` | The activity text grows and has body-2 size. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 138 | `[data-page-activity] p > small` | display | lines 476, 481, 486, 491: `block text-body-3 text-muted` | The note under the activity text is a block. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 139 | `[data-page-activity] li > small` | flex-shrink | lines 477, 482, 487, 492: `shrink-0 text-body-3 text-muted` | The date does not shrink. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 142 | `[data-page-faq]` | margin-block-start, padding-block | line 500: `margin-top-8 padding-y-8` | The questions card has 8px of block padding and 8px above it. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 144 | `[data-page-closing]` | margin-block-start, text-align, font-size, line-height, color | line 518: `text-body-3 text-muted text-center margin-top-32` | The closing text is small, centred and 32px below the card. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 147 | `[data-page-ref]` | font-weight, color | line 531: `text-muted font-weight-500` | The invoice number after the dialog title. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 149 | `[data-page-work]` | flex-grow | line 569: `grow-1` | The Work field grows. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 150 | @media `(width <= 576px)` `[data-page-work]` | inline-size | line 569: `width-100-xs` | The Work field takes the whole row up to 576px. Removal changes the computed style: at 1280 no, at 375 yes. |
| 151 | `[data-page-hours]` | inline-size | line 573: `style="width: 88px"` | The Hours field is fixed. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 152 | `[data-page-rate]` | inline-size | line 577: `style="width: 112px"` | The Rate field is fixed. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 154 | `[data-page-switch]` | justify-content, flex-wrap | line 593: `flex-justify-between`. The classes `flex flex-items-center flex-gap-12` come from `cluster`. | The switch is at the end of its row. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 155 | `[data-page-switch] > span > span` | display | lines 595-596: `block` | The title and the note are blocks. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 156 | `[data-page-switch] > span > span:first-child` | font-size, line-height, font-weight | line 595: `text-body-2 font-weight-600 text-primary` | The switch title look. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 157 | `[data-page-switch] > span > small` | display | line 596: `block text-body-3 text-muted` | The switch note is a block. Removal changes the computed style: at 1280 yes, at 375 yes. |
| 160 | `[data-page-toast] > .material-icons` | font-size, color | line 612: `icon-20 text-green-1` | The toast icon is green and 20px. Removal changes the computed style: at 1280 yes, at 375 yes. |

Header over a numbers column. Plan section 7.12 says page CSS must line up this header at the end. The rule `[data-page-amount]` at line 104 sets `text-align: end` on the three Amount headers. The script measured the Amount header and its first body cell in each table at 1280:

| Page | Table | `th` text-align | `td` text-align | `th` text right edge (px) | `td` text right edge (px) |
| --- | --- | --- | --- | --- | --- |
| 1.x | 1 | right | right | 1135 | 1135 |
| 1.x | 2 | right | right | 1126.2 | 1126.2 |
| 1.x | 3 | right | right | 1235 | 1235 |
| 2.0 | 1 | end | end | 1135 | 1135 |
| 2.0 | 2 | end | end | 1126.2 | 1126.2 |
| 2.0 | 3 | end | end | 1235 | 1235 |

## Open issues

- Rows from the `[data-tone]` rule in alloy.base (15 in text-secondary): this rule is neither an element rule nor a component rule. The ledger names it a tone rule.
- Pairing by hand (decision 9): the 2.0 footer has new text, so the text pairing cannot find three rows. 1.x lines 28 and 519 (`font-weight-600`, "Alloy CSS") pair with `<b>alloy-sem</b>` at 2.0 lines 170 and 608. 1.x line 518 (`text-muted`, the closing paragraph) pairs with 2.0 line 607.
- Pairing by hand: 1.x line 448 (`text-muted`, "Last 90 days") pairs with 2.0 line 546. The script pairing chose the menu item at 2.0 line 300. The 2.0 page has two texts "Last 90 days", the 1.x page has one.
- Pairing count mismatch, explained: 1.x lines 452, 456, 460, 464 pair with the `data` element. The `meter` after it holds the same fallback text, so the 2.0 page has two chains. The first chain is the `data` element.
- Inline style, 1.x line 70: the cascade script did not name the 2.0 rule for the focus-state padding. It reads physical longhands only. Candidate rules are listed under Inline styles.
- Page CSS rules 62 and 81 (hover): the removal test cannot hover, so it did not test them.
- The removal test works per rule, not per declaration. A rule can hold one declaration that no longer changes the page. This was not checked.
