---
name: alloy-css
description: Write semantic HTML for alloy.css, the stylesheet of the semantic package. Use when building or editing pages in a project that links alloy.css, or when asked to style markup with Alloy.
---

# Alloy CSS

Alloy CSS is one stylesheet for HTML that a server renders. It styles
elements, ARIA states and a few component nouns. A page that uses it has few
classes and no utility classes. Every page must look like it belongs with the
others, so write only the elements, classes and values that the kit defines.

`reference.md`, next to this file, lists each topic with markup to copy. Read
the topic that you need before you write a part that is new in this project:
a dialog, a menu, tabs, a table, a form field.

## Rules

1. **Elements first.** Use the element that has the meaning: `button`,
   `table`, `dialog`, `details`, `small`, `time`, `data`, `meter`. The kit
   styles each element without a class.
2. **ARIA for state.** Use `aria-current`, `aria-invalid`, `aria-disabled`,
   `aria-busy` and `role="switch"`. Do not add a state class such as
   active.
3. **Component nouns only.** The kit has 16 classes, for example `.card`,
   `.badge`, `.stack` and `.cluster`. Never invent a class. Never use
   Tailwind or Bootstrap names such as `mt-4`, `btn` or `text-sm`.
4. **Values from the vocabulary only.** A `data-*` attribute takes only the
   values that `reference.md` lists. For example, `data-tone="danger"` is
   valid, and a colour name such as red is not a tone. A `data-*` attribute never takes a
   list of values, except `data-placement="up end"`.
5. **Layout primitives for gaps.** Use `.stack`, `.cluster` and `.grid`. For
   a one-off gap, set the custom property in a `style` attribute:
   `style="--gap: var(--space-2)"`. The spacing tokens are `--space-0` to
   `--space-8`.
6. **Page CSS for one-offs.** Put a size, a position or a look that the kit
   does not have in the page `<style>` block. Start every selector at a
   data attribute that the page owns, for example `[data-page-note] a`, so
   the rule reaches nothing else. Do not start that name with a kit attribute
   name. A `style` attribute may set a custom property only. A colour, a
   radius or a shadow comes from a token, such as `--color-bg-surface` or
   `--radius-8`.
7. **No script.** A modal is a `dialog` that a button opens with `commandfor`
   and `command="show-modal"`. Check the dialog browser requirements in
   `reference.md`. A menu or a drawer is a `popover`. An accordion
   is a `details`. Tabs are radio buttons. On a page that a server renders for
   each tab, tabs can be links with `aria-current="page"` in a `nav`. Copy the
   markup from `reference.md`.
8. **Few breakpoints.** The primitives wrap and resize without breakpoints.
   Add a width query in page CSS only for a part that they cannot adapt.
   Write it in range syntax, for example `(width <= 576px)`.

## Quick map

From an intent to the kit form:

| You want | Write |
|---|---|
| A muted note | `small` |
| A date or a time | `time` with `datetime` |
| An amount or a number | `data` with `value` |
| Weight, or importance | `b`, or `strong` |
| Inline code | `code` |
| A status label | `<span class="badge" data-tone="success">` |
| Error text under a field | `<p data-tone="danger">`, linked with `aria-describedby` |
| A primary button | `<button data-variant="primary">` |
| A link that looks like a button | `<a data-variant="secondary">` |
| A small or large control | `data-size="sm"` or `data-size="lg"` |
| An icon button with a tip | `<button data-variant="ghost" aria-label="Edit" data-tooltip="Edit">` |
| A list without markers | `<ul role="list">` |
| The current page link | `aria-current="page"` |
| Text for a screen reader only | `.visually-hidden` |
| A loading region | `aria-busy="true"` and `inert` |
| A hidden element | the `hidden` attribute |

From common Tailwind names:

| Tailwind | Alloy |
|---|---|
| `flex flex-col gap-4` | `.stack` |
| `flex items-center gap-2` | `.cluster`, with `--gap` for the gap |
| `grid grid-cols-3 gap-4` | `.grid` |
| `container mx-auto` | `.center`, or `data-width="narrow"` |
| `p-4 rounded-lg shadow border` | `.card` |
| `text-sm text-gray-500` | `small` |
| `font-bold`, `font-semibold` | `b`, `strong` |
| `rounded-full` | `.avatar` |
| `bg-red-100 text-red-800` | `.badge` or `.callout` with `data-tone="danger"` |
| `btn btn-primary` | `<button data-variant="primary">` |
| `lg:hidden` | `data-hide="md-up"` (hides at 993px and wider) |
| `sr-only` | `.visually-hidden` |

## Check your work

Run the checker on what you wrote. It lists each class and each `data-*`
value that the kit does not define, and each markup rule that fails, with its
file and line. Replace `/path/to/semantic` with the path to the semantic clone.

```
node /path/to/semantic/bin/cli.mjs check templates/
```

Pass `--css` for the project stylesheet and `--allow` for an icon font class.
Fix everything that the checker lists before you finish. To add this skill to
a project, run `node /path/to/semantic/bin/cli.mjs skill` from the project folder.
