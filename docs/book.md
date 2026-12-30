# Your first page with semantik

This book is for a person who uses semantik for the first time. You build one page in small
steps. The page belongs to Toolshed, a made-up group that lends tools to its neighbours.

At the end, the page has a table, a form in a dialog, a menu, a side bar, a brand colour and
a dark theme. It has no script.

You must know what an HTML element, an HTML attribute and a CSS rule are. You do not need to
know a framework, a build tool or JavaScript.

| Chapter | What you do |
| ------- | ----------- |
| [Before you start](#before-you-start) | Get the files |
| [1. The idea](#1-the-idea) | Learn the one question that you ask for each part |
| [2. The first page](#2-the-first-page) | Make a page and check it |
| [3. Arrange the page](#3-arrange-the-page) | Use four layout classes and a card |
| [4. Notices and tones](#4-notices-and-tones) | Add a badge and a callout |
| [5. A table](#5-a-table) | Show the loans on a wide and on a narrow screen |
| [6. A form](#6-a-form) | Add fields and an error message |
| [7. Parts that open](#7-parts-that-open) | Add a dialog, a toast, a menu and an accordion |
| [8. The frame of an app](#8-the-frame-of-an-app) | Add a header and a side bar |
| [9. Make it yours](#9-make-it-yours) | Set a colour, a dark theme and your own CSS |
| [10. Find your mistakes](#10-find-your-mistakes) | Read the reports of the checker |
| [11. Add a server](#11-add-a-server) | Send the form and show the result |
| [12. Where to go next](#12-where-to-go-next) | Find the other documents |
| [Cheat sheet](#cheat-sheet) | Look up a part |
| [The finished page](#the-finished-page) | Compare your page |

## Before you start

You need Git, a text editor and a current browser. The dialog in chapter 7 needs Chrome or
Edge 135, Firefox 144 or Safari 26.2. You also need Node 24, but only for the checker. The
checker is a command that finds mistakes in your HTML.

semantik is not on npm. Clone the repository, and make a folder for your page beside it:

```sh
git clone https://github.com/srdjan/semantik.git
mkdir toolshed
cp semantik/dist/alloy.css toolshed/
cd toolshed
```

The project is semantik, but the stylesheet is `alloy.css`. The reason is history: semantik
started as a conversion of Alloy CSS. This book calls the stylesheet "the kit".

Run each later command from the `toolshed` folder.

## 1. The idea

Many CSS kits give you classes, and you put them on a `div`. A button then looks like this:

```html another-kit
<div class="btn btn-primary" onclick="save()">Save</div>
```

semantik starts from the element. The browser knows what a `button` is, and the kit styles it
without a class:

```html
<button type="button" data-variant="primary">Save</button>
```

This button takes the keyboard focus. Enter and Space press it. A screen reader calls it a
button. The `div` above does none of these things without more code.

For each part of a page, ask one question: what does HTML already have for this? Then look in
this order, and stop at the first answer.

First, look for an element. A table is a `table`, a dialog is a `dialog`, and a part that opens
and closes is a `details`. The kit styles all of them without a class.

Second, look for a class. HTML has no element for a card or a badge, so the kit has `.card` and
`.badge`. The kit has only 23 classes.

Third, look for a data attribute. It selects a version of the part, for example
`data-variant="primary"` or `data-tone="danger"`. The kit has 14 of them.

If none of the three gives an answer, write a few lines of your own CSS. Chapter 9 shows how.

State follows the same idea. HTML has attributes for the state of a part, and the kit reads
them. A button is off because it has `disabled`. A link is the current page because it has
`aria-current="page"`. A field is wrong because it has `aria-invalid="true"`. You do not add a
class such as "active", and the screen reader gets the same fact as the eye.

## 2. The first page

Make the file `tools.html` in the `toolshed` folder:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Loans | Toolshed</title>
  <link rel="stylesheet" href="alloy.css">
</head>
<body>
  <main class="center">
    <h1>Loans</h1>
    <p>Toolshed lends tools to the people on our street.</p>
    <button type="button" data-variant="primary">Lend a tool</button>
  </main>
</body>
</html>
```

Open the file in your browser. You do not need a server. You see a large heading, a line of
text and a violet button on a pale background. The heading is close to the top edge, because
the kit removes the default margins. Chapter 8 adds the space.

The page has one class. `.center` makes a column with a maximum width and puts it in the
middle.

**Try this.** Delete the `link` line and load the page again. The heading, the text and the
button are still there, in the same order. The HTML holds the meaning, and the kit adds only
the look. Put the line back.

Now run the checker:

```sh
node ../semantik/bin/cli.mjs check tools.html
```

It prints `No problems found.` Run it after each chapter. If you misspell a name, the browser
says nothing, but the checker gives you the line.

## 3. Arrange the page

The kit has no margin classes. A parent sets the space between its children, and a layout class
on the parent selects the arrangement.

| Class | Arrangement | Default space |
| ----- | ----------- | ------------- |
| `.stack` | One below the other | 16px |
| `.cluster` | In a row that wraps | 12px |
| `.grid` | In columns of equal width, as many as fit | 8px |
| `.center` | One column in the middle of the page | none |

Replace the whole `main` element with this one:

```html
<main class="center stack">
  <div class="cluster">
    <h1>Loans</h1>
    <button type="button" data-variant="primary">Lend a tool</button>
  </div>
  <p>Toolshed lends tools to the people on our street.</p>
  <div class="grid" style="--grid-min: 16rem">
    <section class="card" aria-labelledby="hours">
      <h2 id="hours">Opening hours</h2>
      <p>Saturday, 09:00 to 12:00.</p>
    </section>
    <section class="card" aria-labelledby="rules">
      <h2 id="rules">House rules</h2>
      <p>Keep a tool for seven days. Tell us if it breaks.</p>
    </section>
  </div>
</main>
```

The heading and the button are now in one row. The two cards are side by side. Make the window
narrow: the cards go one below the other. You wrote no media query.

`--grid-min` is a custom property that the kit reads. It is the smallest width of a column in a
grid. The space has a property too, with the name `--gap`:

```html
<div class="stack" style="--gap: var(--space-2)">
  <p>These two lines</p>
  <p>are close together.</p>
</div>
```

`--space-2` is one step of the spacing scale. The scale goes from `--space-0`, which is 0, to
`--space-8`, which is 40px. Use a step in place of a pixel value, so that all spaces on the
page match.

A `style` attribute may set a custom property such as `--gap`. It may not set a normal property
such as `margin`. The checker reports that.

**Try this.** Change `--grid-min` to `30rem`, and make the window wide and then narrow. The
cards now need more room before they stand side by side.

## 4. Notices and tones

A tone is a colour with a meaning. You write the meaning, and the kit selects the colours of the
text, the background and the border.

| Tone | Use it for |
| ---- | ---------- |
| `data-tone="neutral"` | A plain fact. A badge without a tone has this one |
| `data-tone="accent"` | A part that belongs to your brand |
| `data-tone="info"` | A fact that the reader should notice |
| `data-tone="success"` | A good result |
| `data-tone="danger"` | An error, a late date or a loss |

A badge is a short status label. Replace the `p` in the first card with this one:

```html
<p>Saturday, 09:00 to 12:00. <span class="badge" data-tone="success">Open today</span></p>
```

A callout is a notice in the page. Put this one after the paragraph about Toolshed, before the
grid:

```html
<div class="callout" data-tone="danger">
  <p><b>The hedge trimmer is 3 days late.</b> Sam has it.</p>
  <button type="button" data-variant="secondary" data-size="sm">Remind Sam</button>
</div>
```

The button in the callout takes the red of the callout, because it has
`data-variant="secondary"`. The attribute `data-size="sm"` makes it smaller.

Always write the meaning in words too. "3 days late" is clear to a person who cannot see the
red. A red box with only a name in it is not.

## 5. A table

Loans have a tool, a neighbour, a date and a status. Data with columns belongs in a `table`.
Put this section after the callout, before the grid:

```html
<section class="card" aria-labelledby="loans-title">
  <h2 id="loans-title">Tools on loan</h2>
  <div role="region" aria-labelledby="loans-title" tabindex="0">
    <table role="table" aria-labelledby="loans-title" data-stack>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Tool</th>
          <th role="columnheader" scope="col">Neighbour</th>
          <th role="columnheader" scope="col">Due</th>
          <th role="columnheader" scope="col">Status</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr role="row">
          <td role="cell"><b>Hedge trimmer</b></td>
          <td role="cell" data-label="Neighbour">Sam</td>
          <td role="cell" data-label="Due"><time datetime="2027-05-05">5 May</time></td>
          <td role="cell" data-label="Status"><span class="badge" data-tone="danger">Late</span></td>
        </tr>
        <tr role="row">
          <td role="cell"><b>Ladder</b></td>
          <td role="cell" data-label="Neighbour">Priya</td>
          <td role="cell" data-label="Due"><time datetime="2027-05-12">12 May</time></td>
          <td role="cell" data-label="Status"><span class="badge" data-tone="info">On loan</span></td>
        </tr>
        <tr role="row">
          <td role="cell"><b>Drill</b></td>
          <td role="cell" data-label="Neighbour">Lee</td>
          <td role="cell" data-label="Due"><time datetime="2027-05-06">6 May</time></td>
          <td role="cell" data-label="Status"><span class="badge" data-tone="success">Returned</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

Look at the page in a wide window. Then make the window as narrow as a phone. Each row becomes a
small card, and each value has its column name beside it.

Three things make this work. `data-stack` on the table permits the change. `data-label` on a cell
gives the name that shows beside the value. The `div` with `role="region"` is the box that the kit
measures, so the table must be directly inside it.

A cell without `data-label` stays on the top line of the small card. Here, that is the name of the
tool.

The `role` attributes look like a repetition. They are necessary, because the small cards use a
different layout. The roles tell a screen reader that this is still a table. The `tabindex="0"`
lets a keyboard user scroll a table that is too wide.

A table that is always narrow needs none of this. Write a plain `table`, and the kit styles it.

## 6. A form

Put this section at the end of `main`, after the grid:

```html
<section class="card" aria-labelledby="lend-title">
  <h2 id="lend-title">Lend a tool</h2>
  <form class="stack">
    <div>
      <label for="tool">Tool</label>
      <select id="tool" name="tool">
        <option>Ladder</option>
        <option>Drill</option>
        <option>Hedge trimmer</option>
      </select>
    </div>
    <div>
      <label for="email">Email of the neighbour</label>
      <input id="email" name="email" type="email" required aria-describedby="email-error">
      <p id="email-error" data-show="invalid" data-tone="danger">Enter an email like name@example.com.</p>
    </div>
    <fieldset class="choices">
      <legend>Return in</legend>
      <label><input type="radio" name="days" value="3">3 days</label>
      <label><input type="radio" name="days" value="7" checked>7 days</label>
    </fieldset>
    <label><input type="checkbox" role="switch" name="remind" checked> Send a reminder</label>
    <div>
      <button type="submit" data-variant="primary">Lend</button>
    </div>
  </form>
</section>
```

The `label`, the `select` and the `input` have no class. Each `div` keeps a label, its field and
its message together. The `.stack` on the form puts equal space between these groups.

The class `.choices` shows a few radio buttons as chips. The `role="switch"` turns a checkbox into
a switch. Both send their values as normal form fields.

Type `sam` in the email field and press Tab. The field gets a red edge, and the message shows.
Type `sam@example.com` and press Tab. The message goes away.

You wrote no code for this. The browser knows the rules from `type="email"` and `required`. The
kit shows the part with `data-show="invalid"` while a field in the same form is wrong. In a form
with many fields, put the field and its message in a `fieldset`. The message then belongs to that
`fieldset` only.

Press Lend. The page loads again, and the address shows the values. Chapter 11 sends them to a
server.

**Try this.** Click in the email field, and do not type. Press Tab. Then press Lend. The kit does
not call an empty field wrong until you type in it or send the form.

## 7. Parts that open

HTML can open and close parts without a script. A button names the part by its `id`.

| You need | Use | It opens with |
| -------- | --- | ------------- |
| A task that needs an answer first | `dialog` | `commandfor` and `command` |
| A short list of links | `menu` with `popover` | `popovertarget` |
| A short message after an action | `div` with `popover="manual"` | `popovertarget` |
| More text in the same place | `details` | its own `summary` |

### A dialog

The form does not have to be on the page all the time. Move it to a dialog. Put this `dialog`
after `main`, and replace the comment with the four field groups of chapter 6. A field group is a
label with its field, the choices or the switch:

```html
<dialog id="lend" closedby="any" aria-labelledby="lend-title">
  <form method="dialog">
    <section>
      <header>
        <h2 id="lend-title">Lend a tool</h2>
      </header>
      <div class="stack">
        <!-- The four field groups of chapter 6 -->
      </div>
      <footer>
        <button type="button" data-variant="ghost" commandfor="lend" command="close">Cancel</button>
        <button type="submit" data-variant="primary">Lend</button>
      </footer>
    </section>
  </form>
</dialog>
```

Delete the section of chapter 6. An `id` must be on a page only one time. Then replace the button
beside the heading, so that it opens the dialog:

```html
<button type="button" data-variant="primary" aria-haspopup="dialog"
  commandfor="lend" command="show-modal">Lend a tool</button>
```

Press the button. The page behind the dialog becomes dark, and the focus goes into the dialog. Esc,
the Cancel button and a click outside the dialog close it. If you opened it with the keyboard, the
focus returns to the button.

The value `method="dialog"` closes the dialog and sends nothing. It is useful until you have a server.

### A toast

A toast is a short message over the page. Put this one after the dialog:

```html
<div id="reminded" popover="manual" role="status">
  <p>Reminder sent to Sam.</p>
  <button type="button" data-variant="ghost" data-size="sm"
    popovertarget="reminded" popovertargetaction="hide">Close</button>
</div>
```

Replace the button in the callout, so that it shows the toast:

```html
<button type="button" data-variant="secondary" data-size="sm"
  popovertarget="reminded" popovertargetaction="show">Remind Sam</button>
```

The `role="status"` makes this popover a toast. The word `manual` keeps it open until the reader
closes it.

### A menu

Add a second button and a menu. Put them in the row of the heading, after the first button:

```html
<button type="button" popovertarget="more">More</button>
<menu id="more" popover>
  <li><a href="#">Past loans</a></li>
  <li><a href="#">Export the list</a></li>
</menu>
```

Each child of the `menu` is an `li`. A click outside the menu closes it, and so does Esc.

### An accordion

Replace the `p` in the card with the house rules:

```html
<details name="rules" open>
  <summary>How long can I keep a tool?</summary>
  <p>Seven days. Ask us if you need more time.</p>
</details>
<details name="rules">
  <summary>What if I break a tool?</summary>
  <p>Tell us. We repair it together.</p>
</details>
```

The two parts have the same `name`, so one closes when the other opens. Leave out the `name` if
each part must open on its own.

## 8. The frame of an app

An app page has a header and a side bar. The class `.shell` arranges them. Put this at the start of
`body`, and move your `main` into the place of the short one:

```html
<a class="visually-hidden" href="#content" data-variant="secondary">Skip to content</a>
<div class="shell">
  <nav id="nav" popover aria-label="Main">
    <ul role="list">
      <li><a href="tools.html" aria-current="page">Loans</a></li>
      <li><a href="#">Tools</a></li>
      <li><a href="#">Neighbours</a></li>
    </ul>
  </nav>
  <header>
    <button type="button" popovertarget="nav" data-hide="md-up">Menu</button>
    <b>Toolshed</b>
  </header>
  <main id="content" class="center stack">
    <h1>Loans</h1>
  </main>
</div>
```

Give your `main` the attribute `id="content"`. Keep the dialog and the toast after the shell, at the
end of `body`.

In a wide window, the side bar stays beside the content. At 992px and narrower, it goes away and the
Menu button shows. The button opens the side bar over the page. The attribute `data-hide="md-up"`
hides the button at 993px and wider, where the side bar is always there.

The first link helps a person who uses the keyboard. Load the page again and press Tab. The link
shows, and Enter goes past the side bar to the content. In Safari, press Option and Tab, because Tab
alone skips links by default.

## 9. Make it yours

Make the file `toolshed.css` in the same folder:

```css
/* toolshed.css */
:root {
  --brand: #0f766e;
  --control-radius: 8px;
}
```

Link it after the kit:

```html
<link rel="stylesheet" href="alloy.css">
<link rel="stylesheet" href="toolshed.css">
```

One colour changes the buttons, the links, the focus ring, the switch and the current page in the side
bar. The kit makes the hover colours from it, and it selects black or white text for the button.

A custom property that the kit reads is a token. `--brand` and `--control-radius` are tokens, and so are
`--gap` and `--space-2`. Look for a token before you write a rule. The reference lists the
[tokens by group](reference.md#tokens-by-group).

### A dark theme

Copy a theme into your folder:

```sh
cp ../semantik/dist/themes/dark.css .
```

Link the theme between the kit and your file. Then put `data-theme="auto"` on the `html` element:

```html
<html lang="en" data-theme="auto">
<head>
  <title>Loans | Toolshed</title>
  <link rel="stylesheet" href="alloy.css">
  <link rel="stylesheet" href="dark.css">
  <link rel="stylesheet" href="toolshed.css">
</head>
```

The page now follows the setting of the device. The value `dark` makes it always dark, and the value
`light` makes it always light.

A dark brand colour is hard to see on a dark card. Give the brand a second, lighter value:

```css
:root {
  --brand: light-dark(#0f766e, #5eead4);
  --control-radius: 8px;
}
```

The first value is for the light theme, and the second is for the dark theme.

### Your own CSS

The kit cannot have everything. In a wide window, the Lend a tool button is directly beside the heading.
Perhaps you want it at the end of the row. The kit has no attribute for that, so write a rule.

Put your own attribute on the `div` around the heading and the buttons:

```html
<div class="cluster" data-page-title>
  <h1>Loans</h1>
  <button type="button">More</button>
</div>
```

Add the rule to `toolshed.css`:

```css
[data-page-title] h1 {
  margin-inline-end: auto;
}
```

Start each name of your own with `data-page-`. A name such as `data-tones` is too close to a name of the
kit, and the checker reports it.

You do not need `!important`. The kit keeps its rules in cascade layers. A rule outside a layer wins over a
rule in a layer, and your rules are outside.

## 10. Find your mistakes

A browser ignores a name that it does not know. The page then looks a little wrong, and nothing says why.
The checker reads the same file and tells you.

Make these four changes in `tools.html`. Write `class="btn-primary"` in place of
`data-variant="primary"` on the first Lend a tool button. Write `lent` in place of `lend` in its
`commandfor`. Change the tone of the Ladder badge to `warning`. Write `data-tooltip="Help"` on the Menu
button. Then run the checker:

```text
tools.html:22  <button> has data-tooltip but no aria-label
tools.html:28  .btn-primary
tools.html:28  <button> names #lent in commandfor, but the page has no such id
tools.html:65  data-tone="warning"  is not in the vocabulary

4 problems.
```

Your line numbers can be different. Each line gives the file, the line and the problem.

The first report says that a tooltip needs a name for the screen reader. The second shows a class that
the kit does not have. The third shows a button that opens nothing. The fourth shows a value that the kit
does not know. Correct the four mistakes, and run the checker again.

The fourth one has a second answer. You can make a tone of your own in `toolshed.css`:

```css
[data-tone="warning"] {
  --tone: #b45309;
}
```

Then tell the checker about your file:

```sh
node ../semantik/bin/cli.mjs check --css toolshed.css tools.html
```

### Ask what is possible

You can ask the checker what an element accepts. Give the file and the line of the element, for
example the line of the callout:

```sh
node ../semantik/bin/cli.mjs check --options tools.html:37
```

```text
tools.html:37  <div>
  data-hide="xs|md-up|print"
  data-show="hover|late|early"
  data-skeleton="none|whole"
  data-theme="light|dark|auto"
  data-tone="neutral|accent|info|success|danger"
```

A vertical line stands between two values.

### See mistakes in the page

A second stylesheet draws an outline around some mistakes. Link it after the kit while you work, and
remove it before other people see the page:

```html
<link rel="stylesheet" href="../semantik/dist/contract.css">
```

It finds fewer mistakes than the checker, so run the checker too.

### What the checker cannot see

The checker reads structure. It does not know if a label is clear, or if a page is too full. Look at each
page yourself, in a narrow and in a wide window. Then put the mouse away, and use the page with Tab, Enter,
Space and Esc only.

## 11. Add a server

semantik has no opinion about your server. Each language that can write HTML can use the kit. Three
habits help.

First, send the form with a normal request. Change the form in the dialog to `method="post"`, and give it
the address of your server:

```html
<form method="post" action="/loans">
  <button type="submit" data-variant="primary">Lend</button>
</form>
```

Second, show the result in the next page. After a success, redirect to the list, and put a callout first
in `main`:

```html
<div class="callout" data-tone="success">
  <p><b>The ladder is on loan</b> to Priya until 12 May.</p>
</div>
```

Third, show an error next to its field. The server cannot open a dialog, so send a page with the form in
`main`. Keep the values that the person typed, and mark the wrong field:

```html
<form class="stack" method="post" action="/loans">
  <div>
    <label for="email">Email of the neighbour</label>
    <input id="email" name="email" type="email" value="priya@example.com" required
      aria-invalid="true" aria-describedby="email-error">
    <p id="email-error" data-tone="danger">We do not know this neighbour. Check the email.</p>
  </div>
  <button type="submit" data-variant="primary">Lend</button>
</form>
```

The checker also reads templates, and it reads the page that your server sends:

```sh
node ../semantik/bin/cli.mjs check templates/
curl -fsS http://localhost:8080/loans | node ../semantik/bin/cli.mjs check -
```

If your server sends a part of a page, for example to HTMX, tell the checker where the part goes. The README
explains [how to check a fragment in its page](../README.md#check-a-fragment-in-its-page).

### Write long markup one time

The table of chapter 5 repeats each column name in each row. On a server, write such a part one time, as a
function or a template that gets the columns and the rows. The header and each `data-label` then come from the
same text, so they always agree.

The dialog of chapter 7 is a second example. Its `id` is in the button, in the dialog and in the Cancel button. A
function writes all three from one value. A part with one tag, such as a badge, needs no function.

If you write TypeScript for Deno, look at [HSX](https://github.com/srdjan/hsx/blob/main/docs/BOOK.md). It renders
HTML on the server, and it knows the names of the kit. You write `variant="primary"` on a button, HSX sends
`data-variant="primary"`, and your editor reports a value that the kit does not have.

## 12. Where to go next

You now know the whole method. The rest of the kit is more parts of the same three kinds: elements, classes
and data attributes.

The [example page](../example.html) is a larger app in one file. Open it in a browser, and read its source.

The [vocabulary reference](reference.md) has each part, with markup that you can copy. After this book, read
[tabs](reference.md#tabs), [form state parts](reference.md#form-state-parts) and
[stats](reference.md#stats-and-meter) first.

The [README](../README.md) tells you which browsers the kit supports. It also lists what changes when you
[add the kit to an app that has its own CSS](../README.md#adding-it-to-an-existing-app).

The kit has no icons, but it styles the icons of the Material Icons font. An icon is an `i` element with
`aria-hidden="true"`, and it needs no class. The README shows [how to add the font](../README.md#icons).

If you know Alloy CSS 1.x, the [migration guide](migration.md) gives the new markup for each old class.

## Cheat sheet

| You need | Write |
| -------- | ----- |
| The main button of a page | `<button type="button" data-variant="primary">` |
| A quiet button | `<button type="button" data-variant="ghost">` |
| A button that destroys | `<button type="button" data-variant="danger">` |
| A link that looks like a button | `<a href="/tools" data-variant="secondary">` |
| Space between parts, vertical | `<div class="stack">` |
| Parts in a row | `<div class="cluster">` |
| Columns that wrap | `<div class="grid">` |
| A different space | `style="--gap: var(--space-2)"` |
| A box around content | `<section class="card">` |
| A status label | `<span class="badge" data-tone="success">` |
| An icon, with the icon font | `<i aria-hidden="true">download</i>` |
| A notice in the page | `<div class="callout" data-tone="danger">` |
| A row of figures | `<dl class="stats">` |
| A switch | `<input type="checkbox" role="switch">` |
| A few options as chips | `<fieldset class="choices">` |
| An error message | `<p data-tone="danger">` |
| A side panel | `<dialog data-placement="end">` |
| Text for screen readers only | `<span class="visually-hidden">` |
| A part that does not print | `<div data-hide="print">` |
| Your brand colour | `--brand` on `:root` |

## The finished page

This is `tools.html` after chapter 9:

```html
<!DOCTYPE html>
<html lang="en" data-theme="auto">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Loans | Toolshed</title>
  <link rel="stylesheet" href="alloy.css">
  <link rel="stylesheet" href="dark.css">
  <link rel="stylesheet" href="toolshed.css">
</head>
<body>
  <a class="visually-hidden" href="#content" data-variant="secondary">Skip to content</a>
  <div class="shell">
    <nav id="nav" popover aria-label="Main">
      <ul role="list">
        <li><a href="tools.html" aria-current="page">Loans</a></li>
        <li><a href="#">Tools</a></li>
        <li><a href="#">Neighbours</a></li>
      </ul>
    </nav>
    <header>
      <button type="button" popovertarget="nav" data-hide="md-up">Menu</button>
      <b>Toolshed</b>
    </header>
    <main id="content" class="center stack">
      <div class="cluster" data-page-title>
        <h1>Loans</h1>
        <button type="button" data-variant="primary" aria-haspopup="dialog"
          commandfor="lend" command="show-modal">Lend a tool</button>
        <button type="button" popovertarget="more">More</button>
        <menu id="more" popover>
          <li><a href="#">Past loans</a></li>
          <li><a href="#">Export the list</a></li>
        </menu>
      </div>
      <p>Toolshed lends tools to the people on our street.</p>
      <div class="callout" data-tone="danger">
        <p><b>The hedge trimmer is 3 days late.</b> Sam has it.</p>
        <button type="button" data-variant="secondary" data-size="sm"
          popovertarget="reminded" popovertargetaction="show">Remind Sam</button>
      </div>
      <section class="card" aria-labelledby="loans-title">
        <h2 id="loans-title">Tools on loan</h2>
        <div role="region" aria-labelledby="loans-title" tabindex="0">
          <table role="table" aria-labelledby="loans-title" data-stack>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">Tool</th>
                <th role="columnheader" scope="col">Neighbour</th>
                <th role="columnheader" scope="col">Due</th>
                <th role="columnheader" scope="col">Status</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              <tr role="row">
                <td role="cell"><b>Hedge trimmer</b></td>
                <td role="cell" data-label="Neighbour">Sam</td>
                <td role="cell" data-label="Due"><time datetime="2027-05-05">5 May</time></td>
                <td role="cell" data-label="Status"><span class="badge" data-tone="danger">Late</span></td>
              </tr>
              <tr role="row">
                <td role="cell"><b>Ladder</b></td>
                <td role="cell" data-label="Neighbour">Priya</td>
                <td role="cell" data-label="Due"><time datetime="2027-05-12">12 May</time></td>
                <td role="cell" data-label="Status"><span class="badge" data-tone="info">On loan</span></td>
              </tr>
              <tr role="row">
                <td role="cell"><b>Drill</b></td>
                <td role="cell" data-label="Neighbour">Lee</td>
                <td role="cell" data-label="Due"><time datetime="2027-05-06">6 May</time></td>
                <td role="cell" data-label="Status"><span class="badge" data-tone="success">Returned</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <div class="grid" style="--grid-min: 16rem">
        <section class="card" aria-labelledby="hours">
          <h2 id="hours">Opening hours</h2>
          <p>Saturday, 09:00 to 12:00. <span class="badge" data-tone="success">Open today</span></p>
        </section>
        <section class="card" aria-labelledby="rules">
          <h2 id="rules">House rules</h2>
          <details name="rules" open>
            <summary>How long can I keep a tool?</summary>
            <p>Seven days. Ask us if you need more time.</p>
          </details>
          <details name="rules">
            <summary>What if I break a tool?</summary>
            <p>Tell us. We repair it together.</p>
          </details>
        </section>
      </div>
    </main>
  </div>
  <dialog id="lend" closedby="any" aria-labelledby="lend-title">
    <form method="dialog">
      <section>
        <header>
          <h2 id="lend-title">Lend a tool</h2>
        </header>
        <div class="stack">
          <div>
            <label for="tool">Tool</label>
            <select id="tool" name="tool">
              <option>Ladder</option>
              <option>Drill</option>
              <option>Hedge trimmer</option>
            </select>
          </div>
          <div>
            <label for="email">Email of the neighbour</label>
            <input id="email" name="email" type="email" required aria-describedby="email-error">
            <p id="email-error" data-show="invalid" data-tone="danger">Enter an email like name@example.com.</p>
          </div>
          <fieldset class="choices">
            <legend>Return in</legend>
            <label><input type="radio" name="days" value="3">3 days</label>
            <label><input type="radio" name="days" value="7" checked>7 days</label>
          </fieldset>
          <label><input type="checkbox" role="switch" name="remind" checked> Send a reminder</label>
        </div>
        <footer>
          <button type="button" data-variant="ghost" commandfor="lend" command="close">Cancel</button>
          <button type="submit" data-variant="primary">Lend</button>
        </footer>
      </section>
    </form>
  </dialog>
  <div id="reminded" popover="manual" role="status">
    <p>Reminder sent to Sam.</p>
    <button type="button" data-variant="ghost" data-size="sm"
      popovertarget="reminded" popovertargetaction="hide">Close</button>
  </div>
</body>
</html>
```

This is `toolshed.css`:

```css
/* toolshed.css */
:root {
  --brand: light-dark(#0f766e, #5eead4);
  --control-radius: 8px;
}

[data-page-title] h1 {
  margin-inline-end: auto;
}
```
