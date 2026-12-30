# How semantik can become much more useful

**Status:** on 2026-12-30 the owner chose 2(a), and thus 1(a), and then 3(a). The stop for new names is in effect, and
[DESIGN.md](../../DESIGN.md#changing-a-contract) has the rule. L1, L2 and L3 are not started, because the owner asked only for a
handover.

The question of the owner: how can semantik become 100 times better?

## Answer

Put many more pages on the kit. More parts and more checker rules do not give a large gain now.

The kit is good at its present task. In its last recorded run, the composition test had no page that fails. In the trials of 2026-12-29 the
agents made correct pages in all cases. But only one product uses the kit, and that product gets nothing from the recent
work. The factor of 100 is not a measured number. The number of pages on the kit is the only number here that can grow
by a large factor.

## Evidence

All numbers are from 2026-12-30, with kit `820b6d8` (0.14.0).

**The work does not reach the product.** The `dev-team` site has kit `8a27d96` (0.8.0), which is 153 commits old. I put
0.14.0 in a scratch copy and compared 45 rendered pages at 375px and 1280px in Chromium. All 90 pairs of screenshots are
identical. The markup test of the site also passes without a change. The compressed kit (gzip) went from 11,372 to 16,500
bytes. A planted change in the kit changed 62 of the 90 pairs, so the comparison can find a difference.

**The product repairs the kit by hand.** Its page CSS has 331 lines. Three rules replace icons of the kit, because the
content policy of the site forbids `data:` images. Entry 8 of the [findings](../findings.md) closed this problem with a
line in the reference, and the product did not follow that line.

**Many names have no user.** No page of the `dev-team` site and no HSX example uses 10 of the 23 classes: `compare`,
`float-label`, `interval`, `material-icons`, `reader`, `revisions`, `shortlist`, `steps`, `tally` and `toggle`.

**A generator writes the same kind of page.** `metadoor` generates applications with lists, detail pages, forms, a
dialog, a toast, a sign-in page and a page frame. It writes 231 lines of its own design CSS and its own class names into
each application. semantik has a part for each of these.

**Other apps repeat the same needs.** The table counts seven apps with their own CSS: `dev-team`, `blogo`, `metadoor`,
`stratum-wallet`, `ruler`, `siluet` and `bassmate`. A text search made the counts. I did not examine each match.

| Need | Apps | In the kit |
| --- | ---: | --- |
| Text on one line that ends with an ellipsis | 6 of 7 | No |
| A main column with a side column | 6 of 7 | No |
| A list of names and values (entry 9 of the findings) | 5 of 7 | As `.stats`, or as page CSS from the reference |

## Units

### L1: the generator writes semantik

`metadoor` puts a copy of the kit in each application that it generates, and writes semantik markup. Its design CSS
becomes one brand file. The checker reads each generated page in the tests of the generator.

This has the largest effect, because one change gives every new application the kit. It also gives the kit many real
pages: an application has a list, a detail page and forms for each resource.

- First step: one generated application, with the old and the new pages side by side. The owner compares them before the
  generator changes.
- Accepted when: the checker reports no problem on each generated page, the browser tests of `metadoor` pass, and the
  design CSS is only a brand file.
- Risk: the generator has a client script for the toast, the theme and the menu. Its behaviour must stay. The recorded
  decision D-029 of `metadoor` says that a generated application owns its rendering. A copied stylesheet probably agrees
  with it, and the owner of that decision must confirm this.

### L2: an upgrade that proves itself

One command copies a kit release into an app, runs the checker, and compares the pages of the app with the old and the
new kit. The result is a list of the pages that changed.

An earlier [proposal](2026-12-28-1640-dx-contract-next-proposal.md) put this idea on the waiting list, because an app
changes its HTML and its CSS in one commit. The new evidence is that the product did not upgrade, although the upgrade
costs nothing. The reason for the delay is not known. The trial script compared 45 pages at two widths in 8 seconds.

- First step: use the script by hand to upgrade the `dev-team` site.
- Accepted when: the command reports a planted change, and reports nothing for two equal kits.

### L3: product pages decide what the kit gets

The kit gets a new part only when a product page needs it, and the page CSS becomes shorter in the same change. The
first three candidates come from the evidence:

1. The kit draws its icons without `data:` images, or with files that an app can serve. This removes the three repairs.
2. A `dl` without a class shows names and values in two columns (entry 9). It now has more than one project.
3. A main column with a side column.

The measure is the number of lines of page CSS in each product. It is 331 for `dev-team`.

### L4: a stop

Until L1 is done, the kit gets no new class, no new attribute and no new checker rule, except for L3 and for faults.
The 10 names without a user stay for now. After L1, a name that still has no user is a candidate for removal.

## What does not help

- An npm package or a site for outside users. The owner uses the kit only locally.
- More rules in the checker. The agents already make legal pages.
- A split of the kit or custom elements. Both are closed in the
  [components proposal](2026-12-30-1045-hsx-components-proposal.md).

## Decisions

1. **Direction:** (a) more pages on the kit (recommended), (b) more parts in the kit.
2. **First unit:** (a) L2 by hand on the `dev-team` site, then the L1 trial with one generated application
   (recommended), (b) the L1 trial only, (c) L3 only.
3. **Stop for new names (L4):** (a) yes, until L1 is done (recommended), (b) no.

## Limits

- The comparison used Chromium and the light theme, without the script files of the site. It did not open menus or dialogs, and it did not
  test hover, focus, print, forced colours or the content policy.
- The search for users covered literal class names in the source of the `dev-team` site and of the HSX examples. A name
  that a program builds from parts can be missing. The guides of the skills and of `hsx-widgets` were not counted.
- The work for L1 is not measured.
- The scripts are in `reports/leverage/`, which Git ignores. `compare-dev-team.sh` repeats the comparison in 11 seconds.
