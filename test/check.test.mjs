// Run the checker on real files. The CLI suite verifies the process boundary. The
// kit's own dist/alloy.css grows with each unit, so a rejection test uses only
// values that the plan never defines.
import { test } from 'node:test';
import { check as checkFiles, checkHtml } from '../bin/check.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileString } from 'sass';

const kit = fileURLToPath(new URL('./fixtures/check/kit.css', import.meta.url));

function run(files, makeArgs) {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-check-'));
  const cwd = process.cwd();
  const output = [];
  try {
    process.chdir(dir);
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(name), { recursive: true });
      writeFileSync(name, text);
    }
    const code = checkFiles(makeArgs(dir), (line) => output.push(line));
    return { code, lines: output.join('\n').split('\n').map((line) => line.replace(`${dir}/`, '')) };
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true });
  }
}

const check = (files, ...args) => run(files, (dir) => ['--css', kit, dir, ...args]);
const checkHere = (files) => run(files, () => ['--css', kit]);
// Without the kit stand-in, so the values come from dist/alloy.css alone.
const checkDist = (files) => run(files, (dir) => [dir]);

const NONE = ['No problems found.'];
const P1 = ['', '1 problem.'];
const P2 = ['', '2 problems.'];
const P3 = ['', '3 problems.'];
const P4 = ['', '4 problems.'];
const P5 = ['', '5 problems.'];
const P6 = ['', '6 problems.'];
const P7 = ['', '7 problems.'];
const USAGE = 'usage: semantik check [paths... | - | --options file:line] [--in page.html#id] [--css your.css ...] [--allow name,name]';

const HINT_CLASSES = 'text-muted text-secondary font-weight-600 text-nowrap text-tabular a a-color-reset h1 h6 ul-unstyled ul-square table-border-none table-striped table-bordered table-compact table-hovered table-stack-sm table th-shrink error-message hidden hidden-print hidden-xs hidden-md-greater hidden-sm hidden-sm-greater expand-row hidden-lg container-1320 container-960 equal equal-md button button-sm field-sm button-lg field-lg field field-bare check-stroke radio-stroke check-fill radio-fill switch choice tab panel show-when-open show-when-closed rotate-when-open show-when-on show-when-off show-when-on-sm show-on-parent-hover show-on-parent-focus fullscreen-on-focus-sm close-fullscreen icon-until-focus-sm dialog dialog-end drawer-end menu-end drawer menu toast tooltip tooltip-up tooltip-end tooltip-down tip skeleton skeleton-whole no-skeleton circle has-bg-img bg-img-fixed flex flex-gap-8 margin-8 margin-x-auto padding padding-top-4 width-50 height-100v min-width-0 max-height-100 size-16px rounded-8 shadow-2 opacity-04 bg-base border-top hover-bg-base active-bg-base text-center relative absolute-md top-0 left-auto z-3 overflow-hidden snap-start scroll-snap-x animate animate-fade-in h2-xs font-weight-700 font-family-mono font-style-italic letter-spacing-1 line-height-1 center-md align-start block inline inline-flex fill grow-1 shrink-0 order-1 scrollbar-thin cursor-pointer icon-20';
const HINT_LINES = [
  'hints.html:1  .text-muted  semantik: small, or the muted part of a component',
  'hints.html:1  .text-secondary  semantik: the secondary part of a component, small, or page CSS',
  'hints.html:1  .font-weight-600  semantik: b for weight, strong for importance, or the component',
  'hints.html:1  .text-nowrap  semantik: time or data',
  'hints.html:1  .text-tabular  semantik: time or data',
  'hints.html:1  .a  semantik: no class: a has the link colour, and components reset it',
  'hints.html:1  .a-color-reset  semantik: no class: a has the link colour, and components reset it',
  'hints.html:1  .h1  semantik: the h1 to h6 elements',
  'hints.html:1  .h6  semantik: the h1 to h6 elements',
  'hints.html:1  .ul-unstyled  semantik: role="list" on the ul or ol',
  'hints.html:1  .ul-square  semantik: page CSS',
  'hints.html:1  .table-border-none  semantik: data-variant="plain"',
  'hints.html:1  .table-striped  semantik: data-variant="striped"',
  'hints.html:1  .table-bordered  semantik: data-variant="bordered"',
  'hints.html:1  .table-compact  semantik: data-size="sm"',
  'hints.html:1  .table-hovered  semantik: removed: a row with a link, button or control highlights on hover',
  'hints.html:1  .table-stack-sm  semantik: data-stack and role="table" on the table, directly inside a div with role="region" and tabindex="0"',
  'hints.html:1  .table  semantik: no class: the table element',
  'hints.html:1  .th-shrink  semantik: no class: a th that holds only a visually-hidden span shrinks',
  'hints.html:1  .error-message  semantik: a text element with data-tone="danger", linked by aria-describedby',
  'hints.html:1  .hidden  semantik: the hidden attribute',
  'hints.html:1  .hidden-print  semantik: data-hide="print"',
  'hints.html:1  .hidden-xs  semantik: data-hide="xs"',
  'hints.html:1  .hidden-md-greater  semantik: data-hide="md-up"',
  'hints.html:1  .hidden-sm  semantik: data-hide="stacked" in a stacked table, page CSS elsewhere',
  'hints.html:1  .hidden-sm-greater  semantik: the cell that holds details data-fold',
  'hints.html:1  .expand-row  semantik: details data-fold in the fold cell',
  'hints.html:1  .hidden-lg  semantik: page CSS',
  'hints.html:1  .container-1320  semantik: center',
  'hints.html:1  .container-960  semantik: center with data-width="narrow"',
  'hints.html:1  .equal  semantik: grid',
  'hints.html:1  .equal-md  semantik: grid',
  'hints.html:1  .button  semantik: no class: the button element',
  'hints.html:1  .button-sm  semantik: data-size="sm"',
  'hints.html:1  .field-sm  semantik: data-size="sm"',
  'hints.html:1  .button-lg  semantik: data-size="lg"',
  'hints.html:1  .field-lg  semantik: data-size="lg"',
  'hints.html:1  .field  semantik: no class: input, select or textarea',
  'hints.html:1  .field-bare  semantik: data-variant="bare"',
  'hints.html:1  .check-stroke  semantik: data-variant="stroke"',
  'hints.html:1  .radio-stroke  semantik: data-variant="stroke"',
  'hints.html:1  .check-fill  semantik: no class: fill is the default',
  'hints.html:1  .radio-fill  semantik: no class: fill is the default',
  'hints.html:1  .switch  semantik: input type="checkbox" with role="switch"',
  'hints.html:1  .choice  semantik: choices on the fieldset',
  'hints.html:1  .tab  semantik: tabs: radios in a radiogroup, and section panels',
  'hints.html:1  .panel  semantik: tabs: radios in a radiogroup, and section panels',
  'hints.html:1  .show-when-open  semantik: data-show="open"',
  'hints.html:1  .show-when-closed  semantik: data-show="closed"',
  'hints.html:1  .rotate-when-open  semantik: removed: the summary turns its own chevron',
  'hints.html:1  .show-when-on  semantik: data-show="on"',
  'hints.html:1  .show-when-off  semantik: data-show="off"',
  'hints.html:1  .show-when-on-sm  semantik: data-show="on-narrow"',
  'hints.html:1  .show-on-parent-hover  semantik: data-show="hover"',
  'hints.html:1  .show-on-parent-focus  semantik: data-show="focus"',
  'hints.html:1  .fullscreen-on-focus-sm  semantik: search in the shell header',
  'hints.html:1  .close-fullscreen  semantik: button with popovertargetaction="hide", first in the header search',
  'hints.html:1  .icon-until-focus-sm  semantik: removed',
  'hints.html:1  .dialog  semantik: no class: the dialog element',
  'hints.html:1  .dialog-end  semantik: data-placement="end"',
  'hints.html:1  .drawer-end  semantik: data-placement="end"',
  'hints.html:1  .menu-end  semantik: data-placement="end"',
  'hints.html:1  .drawer  semantik: nav or aside with popover, as a child of .shell',
  'hints.html:1  .menu  semantik: menu with popover',
  'hints.html:1  .toast  semantik: popover with role="status" or role="alert"',
  'hints.html:1  .tooltip  semantik: data-tooltip on a button or link with aria-label',
  'hints.html:1  .tooltip-up  semantik: data-placement="up"',
  'hints.html:1  .tooltip-end  semantik: data-placement="end"',
  'hints.html:1  .tooltip-down  semantik: no class: below is the default',
  'hints.html:1  .tip  semantik: removed: data-tooltip holds the text',
  'hints.html:1  .skeleton  semantik: aria-busy="true" and inert on the region',
  'hints.html:1  .skeleton-whole  semantik: data-skeleton="whole"',
  'hints.html:1  .no-skeleton  semantik: data-skeleton="none"',
  'hints.html:1  .circle  semantik: avatar for a round picture or initials',
  'hints.html:1  .has-bg-img  semantik: removed: page CSS sets a background image',
  'hints.html:1  .bg-img-fixed  semantik: removed: page CSS sets a background image',
  'hints.html:1  .flex  semantik: stack, cluster or grid, with --gap',
  'hints.html:1  .flex-gap-8  semantik: stack, cluster or grid, with --gap',
  'hints.html:1  .margin-8  semantik: stack or cluster with --gap, or component rules',
  'hints.html:1  .margin-x-auto  semantik: stack or cluster with --gap, or component rules',
  'hints.html:1  .padding  semantik: stack or cluster with --gap, or component rules',
  'hints.html:1  .padding-top-4  semantik: stack or cluster with --gap, or component rules',
  'hints.html:1  .width-50  semantik: component rules, grid, or page CSS',
  'hints.html:1  .height-100v  semantik: component rules, grid, or page CSS',
  'hints.html:1  .min-width-0  semantik: component rules, grid, or page CSS',
  'hints.html:1  .max-height-100  semantik: component rules, grid, or page CSS',
  'hints.html:1  .size-16px  semantik: component rules, grid, or page CSS',
  'hints.html:1  .rounded-8  semantik: component rules and tokens',
  'hints.html:1  .shadow-2  semantik: component rules and tokens',
  'hints.html:1  .opacity-04  semantik: component rules and tokens',
  'hints.html:1  .bg-base  semantik: component rules and data-tone',
  'hints.html:1  .border-top  semantik: component rules and data-tone',
  'hints.html:1  .hover-bg-base  semantik: component rules and data-tone',
  'hints.html:1  .active-bg-base  semantik: component rules and data-tone',
  'hints.html:1  .text-center  semantik: a text-level element, data-tone, or the component',
  'hints.html:1  .relative  semantik: component rules, or page CSS',
  'hints.html:1  .absolute-md  semantik: component rules, or page CSS',
  'hints.html:1  .top-0  semantik: component rules, or page CSS',
  'hints.html:1  .left-auto  semantik: component rules, or page CSS',
  'hints.html:1  .z-3  semantik: component rules, or page CSS',
  'hints.html:1  .overflow-hidden  semantik: the table region and the drawer own their overflow, page CSS elsewhere',
  'hints.html:1  .snap-start  semantik: removed: page CSS sets scroll snap',
  'hints.html:1  .scroll-snap-x  semantik: removed: page CSS sets scroll snap',
  'hints.html:1  .animate  semantik: removed: components animate themselves',
  'hints.html:1  .animate-fade-in  semantik: removed: components animate themselves',
  'hints.html:1  .h2-xs  semantik: the h1 to h6 elements',
  'hints.html:1  .font-weight-700  semantik: b or strong, the component, or page CSS',
  'hints.html:1  .font-family-mono  semantik: code, kbd or pre for mono, page CSS for other fonts',
  'hints.html:1  .font-style-italic  semantik: em, i, or page CSS',
  'hints.html:1  .letter-spacing-1  semantik: the text element or the component, or page CSS',
  'hints.html:1  .line-height-1  semantik: the text element or the component, or page CSS',
  'hints.html:1  .center-md  semantik: page CSS: the kit center class is a centred column',
  'hints.html:1  .align-start  semantik: stack, cluster or grid, or page CSS',
  'hints.html:1  .block  semantik: stack, cluster or grid, or component rules',
  'hints.html:1  .inline  semantik: stack, cluster or grid, or component rules',
  'hints.html:1  .inline-flex  semantik: stack, cluster or grid, or component rules',
  'hints.html:1  .fill  semantik: component rules, or page CSS',
  'hints.html:1  .grow-1  semantik: component rules, or page CSS',
  'hints.html:1  .shrink-0  semantik: component rules, or page CSS',
  'hints.html:1  .order-1  semantik: component rules, or page CSS',
  'hints.html:1  .scrollbar-thin  semantik: removed: the table region sets a thin scrollbar',
  'hints.html:1  .cursor-pointer  semantik: the component sets the cursor',
  'hints.html:1  .icon-20  semantik: the component sets the icon size, or page CSS',
];

// Classes

test('kit classes pass, a made-up one fails with its file and line', () => {
  assert.deepEqual(check({ 'a.html': '<div class="stack center badge">x</div>' }), { code: 0, lines: NONE });
  const tally = `<form class="tally" style="--tallies: regular guests">
<label><input type="checkbox" style="--tally: regular">Member</label>
<label><input type="radio" name="party" style="--tally: guests 2">Pair</label>
<output style="--tally: guests"></output></form>`;
  assert.deepEqual(check({ 'a.html': tally }), { code: 0, lines: NONE });
  assert.deepEqual(check({ 'a.html': '<p>x</p>\n<div class="stack button-cart">x</div>' }), {
    code: 1,
    lines: ['a.html:2  .button-cart', ...P1],
  });
});

test('JSX className gets checked', () => {
  assert.deepEqual(check({ 'a.jsx': 'const A = () => <div className="stack not-a-kit-class" />;' }).lines, ['a.jsx:1  .not-a-kit-class', ...P1]);
});

test(':class and x-bind:class are skipped', () => {
  const vue = `<template>
  <div :class="{ hidden: !open }" class="stack">a</div>
  <div v-bind:class="[size, 'padding-8']">b</div>
  <div x-bind:class="open ? 'block' : 'hidden'">c</div>
  <div class:hidden={!open} class="stack">d</div>
  <div class={cls} className={\`a \${b}\`}>e</div>
</template>`;
  assert.deepEqual(check({ 'a.vue': vue }), { code: 0, lines: NONE });
});

test('a plain class next to :class still gets checked', () => {
  assert.deepEqual(check({ 'a.vue': '<div :class="{ hidden: !open }" class="stack made-up">a</div>' }).lines, ['a.vue:1  .made-up', ...P1]);
});

test('.5rem, photo.png and strings in a stylesheet are not classes', () => {
  const css = `/* .from-a-comment */
.real-class { margin: .5rem; background: url(images/photo.png); }
.other::after { content: ".from-a-string"; }
a[href$=".pdf"] { color: red }`;
  const html = '<div class="real-class png 5rem from-a-comment from-a-string pdf">x</div>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:1  .png',
    'a.html:1  .5rem',
    'a.html:1  .from-a-comment',
    'a.html:1  .from-a-string',
    'a.html:1  .pdf',
    ...P5,
  ]);
});

test('escaped names like .w-1\\/2 still match', () => {
  const css = '.w-1\\/2 { width: 50% } .md\\:flex { display: flex }';
  assert.deepEqual(check({ 'a.html': '<div class="w-1/2 md:flex">x</div>', 'own.css': css }, '--css', 'own.css'), { code: 0, lines: NONE });
  const quoted = String.raw`.content-\[\'\'\] { content: '' }`;
  assert.deepEqual(check({ 'a.html': `<p class="content-['']">x</p>`, 'own.css': quoted }, '--css', 'own.css'), { code: 0, lines: NONE });
});

test('@layer names and nested selectors give the right classes', () => {
  assert.deepEqual(check({ 'a.html': '<p class="alloy reset base layout components stack">x</p>' }).lines, [
    'a.html:1  .alloy',
    'a.html:1  .reset',
    'a.html:1  .base',
    'a.html:1  .layout',
    'a.html:1  .components',
    ...P5,
  ]);
  const own = '@layer one.two, three.four;\n@media (min-width: 40rem) { @supports (display: grid) { .deep > .down { color: red } } }\n.parent { color: red; &:hover { color: blue } .child { color: green } }';
  assert.deepEqual(check({ 'a.html': '<p class="deep down parent child one two three four">x</p>', 'own.css': own }, '--css', 'own.css').lines, [
    'a.html:1  .one',
    'a.html:1  .two',
    'a.html:1  .three',
    'a.html:1  .four',
    ...P4,
  ]);
});

test('a repeated unknown class on one line is reported once', () => {
  assert.deepEqual(check({ 'a.html': '<p class="made-up made-up">x</p>' }).lines, ['a.html:1  .made-up', ...P1]);
});

test('Material icon classes and --allow names are skipped', () => {
  const icons = 'material-icons material-icons-outlined material-icons-round material-icons-sharp material-icons-two-tone material-symbols-outlined material-symbols-rounded material-symbols-sharp';
  assert.deepEqual(check({ 'a.html': `<i class="${icons}">x</i>` }), { code: 0, lines: NONE });
  assert.deepEqual(check({ 'a.html': '<i class="made-up other-up third-up">x</i>' }, '--allow', 'made-up, other-up').lines, ['a.html:1  .third-up', ...P1]);
});

test('a value with template syntax is skipped', () => {
  const html = `<p class="{{ a }} made-up">1</p>
<p class="{% if a %}x{% endif %} made-up">2</p>
<p class="<%= a %> made-up">3</p>
<p class="\${a} made-up">4</p>
<p class="@{a} made-up">5</p>
<p class="{# a #} made-up">6</p>
<p class="stack">7</p>`;
  assert.deepEqual(check({ 'a.html': html }), { code: 0, lines: NONE });
});

test('a server tag in a start tag is one opaque part, so the check goes on after it', () => {
  const html = `<button <% if a.size > 0 %>disabled<% end %> data-variant="primry">1</button>
<a class="<%= x ? "on" : "off" %> made-up" data-size="huge">2</a>
<a href=<%= url %> class="made-up2">3</a>
<input {{ $errors->any() ? 'a' : 'b' }} data-variant="bogus">
<input <?= $a > 0 ? 'on' : '' ?> data-size="huge2">
<input {% if a > 1 %}disabled{% endif %} data-size=huge3>
<div data-{{ name }}="a > b" data-tone={% if a > 1 %}x{% endif %} class="made-up3">4</div>`;
  assert.deepEqual(check({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  data-variant="primry"  is not in the vocabulary',
      'a.html:2  data-size="huge"  is not in the vocabulary',
      'a.html:3  .made-up2',
      'a.html:4  data-variant="bogus"  is not in the vocabulary',
      'a.html:5  data-size="huge2"  is not in the vocabulary',
      'a.html:6  data-size="huge3"  is not in the vocabulary',
      'a.html:7  .made-up3',
      ...P7,
    ],
  });
});

test('a server tag between attributes or a dynamic value can supply what a rule requires', () => {
  const html = `<button data-tooltip="Edit" <%= attrs %>>1</button>
<table data-stack {{ attrs }}></table>
<table data-stack role="{{ role }}"></table>
<section aria-busy="true" {% if done %}inert{% endif %}><p data-skeleton="whole">x</p></section>
<button popovertarget="note" <%= action %>>2</button>
<button popovertarget="note" popovertargetaction="<%= a %>">3</button>
<div id="note" popover="manual" role="status"></div>
<table data-stack role="grid" <%= attrs %>></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:8  table[data-stack] has no role="table"', ...P1]);
});

test('a Blade directive in a start tag of a .php file is a server tag', () => {
  const blade = `<p class="card @if ($x > 1) on @else off @endif">1</p>
<span @class(['p-4', 'font-bold' => $active]) data-tone="bogus">2</span>
<input @checked(in_array(')', old('a', [])) && $n > 0) data-size="huge">
<a title="@if($a == "b" && $n > 1) y @endif" data-size="huge2">3</a>
<button {!! $attributes->merge(['type' => 'submit']) !!} data-variant="primry">4</button>
<button data-tooltip="Edit" @disabled($n > 1)>5</button>
<div>@can('edit') <table data-stack role="table"></table> @endcan</div>`;
  assert.deepEqual(check({ 'a.blade.php': blade }).lines, [
    'a.blade.php:2  data-tone="bogus"  is not in the vocabulary',
    'a.blade.php:3  data-size="huge"  is not in the vocabulary',
    'a.blade.php:4  data-size="huge2"  is not in the vocabulary',
    'a.blade.php:5  data-variant="primry"  is not in the vocabulary',
    ...P4,
  ]);
  assert.deepEqual(check({ 'a.html': '<p class="made@up">x</p>' }).lines, ['a.html:1  .made@up', ...P1]);
});

test('an @ event attribute stays an attribute', () => {
  const html = `<button data-tooltip="Edit" @click="open = true">1</button>
<button data-tooltip="Edit" @keydown.escape.window="open = false">2</button>`;
  assert.deepEqual(check({ 'a.php': html }).lines, [
    'a.php:1  <button> has data-tooltip but no aria-label',
    'a.php:2  <button> has data-tooltip but no aria-label',
    ...P2,
  ]);
});

test('a class in a page <style> block counts for that page only', () => {
  const styled = '<style>.mine { color: red }</style>\n<p class="mine">x</p>';
  assert.deepEqual(check({ 'a.html': styled, 'b.html': '<p class="mine">x</p>' }).lines, ['b.html:1  .mine', ...P1]);
  const nth = '<style>li:nth-child(1 of .chosen) { color: red }</style><ul><li class="chosen">x</li></ul>';
  assert.deepEqual(check({ 'a.html': nth }), { code: 0, lines: NONE });
});

test('a kit class on an element that the kit does not style with it fails', () => {
  const html = `<div class="choices">1</div>
<div class="stats">2</div><section class="stats">3</section>
<fieldset class="choices"></fieldset>
<dl class="stats"></dl>
<div class="card toggle tabs avatar visually-hidden">4</div>
<label class="compare"><input type="checkbox" role="switch">Compare</label>
<div role="region" tabindex="0" aria-label="Plans"><table><tr><td>Basic</td></tr></table></div>
<div class="compare">Compare</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  .choices  is not used on <div>',
      'a.html:2  .stats  is not used on <div>',
      'a.html:2  .stats  is not used on <section>',
      'a.html:8  .compare  is not used on <div>',
      ...P4,
    ],
  });
});

test('a page style, --css and --allow extend the elements of a kit class', () => {
  const div = '<div class="choices">x</div>';
  const styled = `<style>div.choices { display: grid }</style>${div}`;
  assert.deepEqual(checkDist({ 'a.html': styled, 'b.html': div }).lines, ['b.html:1  .choices  is not used on <div>', ...P1]);
  assert.deepEqual(check({ 'a.html': div, 'own.css': 'main :where(div).choices {}' }, '--css', 'own.css'), { code: 0, lines: NONE });
  assert.deepEqual(check({ 'a.html': div }, '--allow', 'choices'), { code: 0, lines: NONE });
  const two = '<style>nav.stats {} section.stats {}</style><nav class="stats"></nav><section class="stats"></section>';
  assert.deepEqual(checkDist({ 'a.html': two }), { code: 0, lines: NONE });
  const inside = '<style>section:has(dl.stats) {}</style><section class="stats"></section>';
  assert.deepEqual(checkDist({ 'a.html': inside }).lines, ['a.html:1  .stats  is not used on <section>', ...P1]);
});

test('a component can render any element, and a page class is not limited to the elements it styles', () => {
  const files = {
    'a.jsx': '<><Card className="choices" /><x-group class="stats" /><motion.div className="choices" /></>',
    'b.html': '<style>div.mine { color: red }</style><p class="mine">x</p>',
    'c.vue': '<component :is="list" class="stats"></component>',
  };
  assert.deepEqual(check(files), { code: 0, lines: NONE });
});

// Hints

test('a 1.x class gets its replacement', () => {
  assert.deepEqual(check({ 'hints.html': `<div class="${HINT_CLASSES}">x</div>` }).lines, [...HINT_LINES, '', '123 problems.']);
});

test('a 1.x class that no hint covers is reported plainly', () => {
  assert.deepEqual(check({ 'a.html': '<p class="gutter gutter-row">x</p>' }).lines, [
    'a.html:1  .gutter',
    'a.html:1  .gutter-row',
    ...P2,
  ]);
});

// Data values

test('data values from the CSS pass, quoted or not', () => {
  const html = `<button data-variant="primary" data-tone="success">a</button>
<a href="/x" data-variant=ghost>b</a>
<input type="checkbox" data-variant="stroke">
<input data-variant=bare>
<table data-variant="striped" data-stack role="table"></table>
<section class="shortlist"><table data-variant="packet"></table></section>
<div class="center" data-width="narrow" data-placement="up end"></div>`;
  assert.deepEqual(check({ 'a.html': html }), { code: 0, lines: NONE });
});

test('a sheet from --css gives double, single and bare values', () => {
  const css = '.x[data-variant="a"], .x[data-variant=\'b\'], .x[data-variant=c], .x[data-variant|=d], .x[data-variant^=e] { color: red }';
  const html = '<p class="x" data-variant="a"></p>\n<p class="x" data-variant="b"></p>\n<p class="x" data-variant="c"></p>\n<p class="x" data-variant="d"></p>\n<p class="x" data-variant="e"></p>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:4  data-variant="d"  is not in the vocabulary',
    'a.html:5  data-variant="e"  is not in the vocabulary',
    ...P2,
  ]);
});

test('a value outside the vocabulary, or on the wrong element, fails', () => {
  const html = `<p data-tone="red">a</p>
<button data-variant="outline">b</button>
<button data-variant="stroke">c</button>
<div data-variant="primary">d</div>
<table data-variant="bare"></table>
<p data-tone>e</p>`;
  assert.deepEqual(check({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  data-tone="red"  is not in the vocabulary',
      'a.html:2  data-variant="outline"  is not in the vocabulary',
      'a.html:3  data-variant="stroke"  is not used on <button>',
      'a.html:4  data-variant="primary"  is not used on <div>',
      'a.html:5  data-variant="bare"  is not used on <table>',
      'a.html:6  data-tone=""  is not in the vocabulary',
      ...P6,
    ],
  });
});

test('element types come from :is(), :where(), :not() and :has()', () => {
  const html = `<a data-variant="primary">1</a>
<a data-variant="bare">2</a>
<select data-variant="bare">3</select>
<textarea data-variant="bare">4</textarea>
<p data-hide="print">5</p>
<span data-skeleton="whole">6</span>
<nav data-variant="primary">7</nav>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  data-variant="bare"  is not used on <a>',
    'a.html:7  data-variant="primary"  is not used on <nav>',
    ...P2,
  ]);
});

test('a type name with attribute selectors in :is() or :where() limits the elements', () => {
  const css = ':where(b[data-kind], i)[data-variant=one] {}';
  const html = '<b data-kind data-variant="one"></b>\n<i data-variant="one"></i>\n<p data-variant="one"></p>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:3  data-variant="one"  is not used on <p>',
    ...P1,
  ]);
});

test('an :is() or :where() with a class, or a selector in @media, allows any element', () => {
  const css = ':is(.card, button)[data-variant=one] { color: red }\n@media (min-width: 40rem) { [data-variant=two] { color: red } }\n:where(.a, b)[data-variant=three] {}';
  const html = '<p class="card" data-variant="one"></p>\n<p data-variant="two"></p>\n<p class="a" data-variant="three"></p>\n<b data-variant="three"></b>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css'), { code: 0, lines: NONE });
});

test('a type in uppercase and a combinator before the attribute are read', () => {
  const css = 'DIV > P[data-variant=one], ul + :is(LI, Span)[data-variant=two], ul ~ article[data-variant=three] { color: red }';
  const html = '<p data-variant="one"></p>\n<div data-variant="one"></div>\n<span data-variant="two"></span>\n<li data-variant="two"></li>\n<article data-variant="three"></article>\n<ul data-variant="three"></ul>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:2  data-variant="one"  is not used on <div>',
    'a.html:6  data-variant="three"  is not used on <ul>',
    ...P2,
  ]);
});

test('data-placement takes up, end, or exactly "up end"', () => {
  const html = `<div data-placement="up end">1</div>
<div data-placement="end up">2</div>
<div data-placement="down">3</div>
<div data-placement="up">4</div>
<div data-placement="end">5</div>
<div data-placement="">6</div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  data-placement="end up"  is not in the vocabulary',
    'a.html:3  data-placement="down"  is not in the vocabulary',
    'a.html:6  data-placement=""  is not in the vocabulary',
    ...P3,
  ]);
});

test('combined tooltip placement uses the distribution host rules', () => {
  const html = `<img alt="Download" data-placement="up end">
<button aria-label="Download" data-tooltip data-placement="up end">1</button>
<a href="#" aria-label="Download" data-tooltip data-placement="up end">2</a>
<dialog data-placement="end">3</dialog>
<dialog data-placement="up end">4</dialog>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  data-placement="up end"  is not used on <img>',
      'a.html:5  data-placement="up end"  is not used on <dialog>',
      ...P2,
    ],
  });
});

test('a page can extend the hosts for an existing kit value', () => {
  const html = `<style>p[data-variant=primary] { color: red }</style>
<button data-variant="primary">Save</button>
<p data-variant="primary">Saved</p>
<section data-variant="primary">Archive</section>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:4  data-variant="primary"  is not used on <section>', ...P1],
  });
});

test('boolean attributes take no value, free-text and value-less attributes take any', () => {
  const html = `<table data-stack role="table"></table>
<table data-stack="" role="table"></table>
<table data-stack="yes" role="table"></table>
<details data-fold="open"></details>
<button data-tooltip="Save" aria-label="Save">x</button>
<td data-label="Any text"></td>
<div class="row" data-flag="whatever"></div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:3  data-stack="yes"  takes no value',
    'a.html:4  data-fold="open"  takes no value',
    ...P2,
  ]);
});

test('data-bars requires a positive numeric scale on a table', () => {
  const html = `<table data-bars="6400"></table>
<table data-bars=".5"></table>
<table data-bars></table>
<table data-bars="0"></table>
<table data-bars="-1"></table>
<table data-bars="12px"></table>
<table data-bars="0x10"></table>
<table data-bars="1e999"></table>
<div data-bars="10"></div>
<table data-bars="6400&nbsp;"></table>
<table data-bars="&nbsp;6400"></table>
<table data-bars=" \t\n\f&#13;+12.75e-10\t\n\f&#13; "></table>
<table data-bars="1E2"></table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:3  data-bars=""  requires a positive number',
      'a.html:4  data-bars="0"  requires a positive number',
      'a.html:5  data-bars="-1"  requires a positive number',
      'a.html:6  data-bars="12px"  requires a positive number',
      'a.html:7  data-bars="0x10"  requires a positive number',
      'a.html:8  data-bars="1e999"  requires a positive number',
      'a.html:9  data-bars  is not used on <div>',
      'a.html:10  data-bars="6400\u00a0"  requires a positive number',
      'a.html:11  data-bars="\u00a06400"  requires a positive number',
      '',
      '9 problems.',
    ],
  });
});

test('quoted, bare and empty attributes preserve tag and line boundaries', () => {
  const html = `<div title="> <i class='ignored-quoted'>" data-tone = 'wrong-quoted'
CLASS=wrong-bare></div>
<div class= ></div>
<div /= " class = 'wrong-recovery'></div>
<div class/>`;
  assert.deepEqual(check({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  data-tone="wrong-quoted"  is not in the vocabulary',
      'a.html:2  .wrong-bare',
      'a.html:4  .wrong-recovery',
      ...P3,
    ],
  });
});

test('nested braced values consume markup until the outer brace closes', () => {
  const jsx = `<button data-tooltip aria-label={{nested: {text: '<i class="ignored-braced">'}}}
  className="wrong-after-braces">Save</button>
<div title={foo('}')} className="wrong-after-tag"></div>`;
  assert.deepEqual(check({ 'a.jsx': jsx }), {
    code: 1,
    lines: ['a.jsx:2  .wrong-after-braces', 'a.jsx:3  .wrong-after-tag', ...P2],
  });
});

test('braces inside expression strings do not start or end attributes', () => {
  const jsx = `<div title={format("{")} className="after-open"></div>
<div title={format('} class="ignored"')} className="after-close"></div>`;
  assert.deepEqual(checkDist({ 'file.jsx': jsx }), {
    code: 1, lines: ['file.jsx:1  .after-open', 'file.jsx:2  .after-close', ...P2],
  });
});

test('multi-character strings and template literals can contain unmatched braces', () => {
  const jsx = '<p title={format("open {")} className="after-string"></p>\n' +
    '<p title={format(`open {`)} className="after-template"></p>';
  assert.deepEqual(checkDist({ 'a.jsx': jsx }), {
    code: 1, lines: ['a.jsx:1  .after-string', 'a.jsx:2  .after-template', ...P2],
  });
});

test('unfinished attribute values consume the rest of the file', () => {
  const files = {
    'a.html': '<div data-tone="wrong-double',
    'b.html': "<div data-tone='wrong-single",
    'c.jsx': '<div data-tone={nested({ active: true })\n<i class="ignored-braced">',
  };
  assert.deepEqual(check(files), {
    code: 1,
    lines: [
      'a.html:1  data-tone="wrong-double"  is not in the vocabulary',
      'b.html:1  data-tone="wrong-single"  is not in the vocabulary',
      ...P2,
    ],
  });
});

test('bound data attributes and template values are skipped', () => {
  const html = `<div data-tone="{{ tone }}" data-stack="<%= s %>" data-variant="\${v}" data-show="{% x %}" data-hide="@{h}" data-width="{# w #}" style="color: {{ c }}">1</div>
<div data-tone={tone} style={{ color: 'red' }} data-tones={t} data-variant={}>2</div>
<div :data-tone="x" v-bind:data-tone="y">3</div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:2  data-tones starts with the kit attribute data-tone', ...P1]);
});

test('a page <style> block adds values for kit attributes, for that page only', () => {
  const styled = '<style>[data-tone=red] { color: red } [data-pagething=x] {}</style>\n<button data-tone="red" data-pagething="y">x</button>';
  const plain = '<button data-tone="red" data-pagething="y">x</button>';
  assert.deepEqual(check({ 'a.html': styled, 'b.html': plain }).lines, ['b.html:1  data-tone="red"  is not in the vocabulary', ...P1]);
});

test('a page <style> block adds a kit value only on the element it styles', () => {
  const html = `<style>button[data-variant="extra"] { color: red }</style>
<button data-variant="extra">Styled</button>
<div data-variant="extra">Unstyled</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:3  data-variant="extra"  is not used on <div>', ...P1],
  });
});

test('a page-owned name that starts with a kit name is reported, even when the page styles it', () => {
  const html = '<style>[data-tones=a] { color: red }</style>\n<div data-tones="a" data-tone-x data-tooltips="t" data-labels="l" data-page-thing="ok">x</div>';
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  data-tones starts with the kit attribute data-tone',
    'a.html:2  data-tone-x starts with the kit attribute data-tone',
    'a.html:2  data-tooltips starts with the kit attribute data-tooltip',
    'a.html:2  data-labels starts with the kit attribute data-label',
    ...P4,
  ]);
});

// Markup rules

test('data-tooltip needs an aria-label', () => {
  const html = `<button data-tooltip="Save">S</button>
<button data-tooltip="Save" aria-label="Save">S</button>
<a href="/x" data-tooltip aria-label="Go">G</a>`;
  assert.deepEqual(check({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:1  <button> has data-tooltip but no aria-label', ...P1],
  });
});

test('tooltip labels allow dynamic values and reject static blanks', () => {
  const html = `<button data-tooltip aria-label="">1</button>
<button data-tooltip aria-label="   ">2</button>
<button data-tooltip aria-label>3</button>
<button data-tooltip aria-label="{{ name }}">4</button>
<button data-tooltip aria-label={name}>5</button>
<button data-tooltip aria-label="Download">6</button>
<button data-tooltip :aria-label="name">7</button>
<button data-tooltip v-bind:aria-label="name">8</button>`;
  assert.deepEqual(checkDist({ 'a.vue': html }), {
    code: 1,
    lines: [
      'a.vue:1  <button> has data-tooltip but aria-label is blank',
      'a.vue:2  <button> has data-tooltip but aria-label is blank',
      'a.vue:3  <button> has data-tooltip but aria-label is blank',
      ...P3,
    ],
  });
});

test('a button that toggles a status popover needs popovertargetaction', () => {
  const html = `<button popovertarget="note">A</button>
<button popovertarget="note" popovertargetaction="show">B</button>
<button popovertarget="note" popovertargetaction="hide">C</button>
<button popovertarget="note" popovertargetaction="toggle">D</button>
<button popovertarget="note" popovertargetaction>E</button>
<input type="button" popovertarget="alarm" value="F">
<button popovertarget="plain">G</button>
<button popovertarget="gone">H</button>
<button popovertarget="{{ id }}">I</button>
<div id="note" popover="manual" role="status">
  <button popovertarget="note">J</button>
</div>
<div id="alarm" popover="manual" role="alert"></div>
<div id="plain" popover="manual"></div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:1  <button> toggles the status popover #note: add popovertargetaction="show"',
    'a.html:4  <button> toggles the status popover #note: add popovertargetaction="show"',
    'a.html:5  <button> toggles the status popover #note: add popovertargetaction="show"',
    'a.html:6  <input> toggles the status popover #alarm: add popovertargetaction="show"',
    ...P4,
  ]);
});

test('popovertarget on a div, or on a target without the popover attribute, is not a status toggle', () => {
  const html = `<div popovertarget="note">A</div>
<button popovertarget="bare">B</button>
<div id="note" popover="manual" role="status"></div>
<div id="bare" role="status"></div>`;
  assert.deepEqual(check({ 'a.html': html }), { code: 0, lines: NONE });
});

// The browser resolves popovertarget to the first element with the id.
test('popovertarget names the first element with a repeated id', () => {
  const html = `<button popovertarget="dup">A</button>
<div id="dup" popover="manual" role="status"></div>
<div id="dup" popover="manual"></div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:1  <button> toggles the status popover #dup: add popovertargetaction="show"',
    ...P1,
  ]);
});

test('a complete static page reports a popovertarget or commandfor that names no id', () => {
  const html = `<!doctype html><html lang="en"><body>
<button type="button" popovertarget="nope">1</button>
<button type="button" commandfor="gone" command="show-modal">2</button>
<input type="button" popovertarget="in-template" value="3">
<button type="button" popovertarget="here">4</button>
<div id="here" popover></div>
<template><div id="in-template" popover></div><button type="button" popovertarget="here">5</button></template>
</body></html>`;
  assert.deepEqual(check({ 'a.html': html, 'b.htm': '<HTML><button popovertarget="nope">x</button>' }).lines, [
    'a.html:2  <button> names #nope in popovertarget, but the page has no such id',
    'a.html:3  <button> names #gone in commandfor, but the page has no such id',
    'a.html:4  <input> names #in-template in popovertarget, but the page has no such id',
    'b.htm:1  <button> names #nope in popovertarget, but the page has no such id',
    ...P4,
  ]);
});

test('a missing id is not reported when the file cannot show each id of the page', () => {
  const button = '<button type="button" popovertarget="nope">x</button>';
  const files = {
    'fragment.html': button,
    'layout.erb': `<html>${button}</html>`,
    'server.html': `<html>${button}{% include "dialogs.html" %}</html>`,
    'dynamic.html': `<html>${button}<div :id="name" popover></div></html>`,
    'braces.html': `<html>${button}<div id="{name}" popover></div></html>`,
    'spread.html': `<html>${button}<div x-bind="panel" popover></div></html>`,
  };
  assert.deepEqual(check(files), { code: 0, lines: NONE });
});

test('a child of menu[popover] must be li, script or template', () => {
  const html = `<menu popover id="m">
  <li><a href="/a">A</a></li>
  <script>1</script>
  <template><div></div></template>
  <div>B</div>
</menu>
<menu><p>x</p></menu>`;
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:5  <div> in menu[popover] is not li', ...P1]);
});

test('table[data-stack] needs role="table"', () => {
  const html = `<table data-stack role="table"><caption>x</caption></table>
<table data-stack></table>
<table data-stack role="grid"></table>
<table role="table"></table>
<table></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  table[data-stack] has no role="table"',
    'a.html:3  table[data-stack] has no role="table"',
    ...P2,
  ]);
});

test('a td[data-hide="stacked"] cannot hold a button or a link', () => {
  const html = `<table data-stack role="table"><tbody><tr>
<td data-hide="stacked"><button type="button">A</button></td>
<td data-hide="stacked"><span><a href="/x">B</a></span></td>
<td data-hide="stacked">text</td>
<td data-label="Actions"><button type="button">C</button></td>
<td><a href="/y">D</a></td>
</tr></tbody></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:3  td[data-hide="stacked"] hides a control when the table stacks',
    ...P2,
  ]);
});

// The kit hides th[data-hide="stacked"] as well as td (_table.scss).
test('a th[data-hide="stacked"] cannot hold a button or a link', () => {
  const html = `<table><tbody><tr>
<th scope="row" data-hide="stacked"><a href="/x">A</a></th>
<th data-hide="stacked">text</th>
<td><div data-hide="stacked"><button type="button">B</button></div></td>
</tr></tbody></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  th[data-hide="stacked"] hides a control when the table stacks',
    'a.html:4  data-hide="stacked"  is not used on <div>',
    ...P2,
  ]);
});

test('a cell that hides when the table stacks holds no form control', () => {
  const html = `<table><tbody><tr>
<td data-hide="stacked"><select name="a"></select></td>
<td data-hide="stacked"><textarea name="b"></textarea></td>
<th data-hide="stacked"><label><input name="c"></label></th>
<td data-hide="stacked"><input type="checkbox" name="d"></td>
<td data-hide="stacked"><input type="Hidden" name="e"></td>
<td data-hide="stacked"><input type="{{ kind }}"><input <%= hidden_field %>><input :type="kind"></td>
<td data-hide="stacked"><input {...register('f')}></td>
<td data-hide="stacked"><input type></td>
</tr></tbody></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:3  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:4  th[data-hide="stacked"] hides a control when the table stacks',
    'a.html:5  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:9  td[data-hide="stacked"] hides a control when the table stacks',
    ...P5,
  ]);
});

test('the cell that holds details[data-fold] has no data-label', () => {
  const html = `<table data-stack role="table"><tbody><tr>
<td data-label="Actions"><details data-fold><summary>Show</summary></details></td>
<td><details data-fold><summary>Show</summary></details></td>
<td data-label="Notes"><details><summary>Show</summary></details></td>
</tr></tbody></table>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  details[data-fold] is in a cell with data-label, so the closed row hides it',
    ...P1,
  ]);
});

const NO_REGION = 'table[data-stack] is not directly inside role="region" with tabindex, so it never stacks';
const STACKED = '<table data-stack role="table"></table>';

test('table[data-stack] is directly inside a region that takes focus', () => {
  const html = `<main>${STACKED}</main>
<div role="region">${STACKED}</div>
<div tabindex="0"><table data-stack role="table"><thead><tr><th><button>Sort</button></th></tr></thead></table></div>
<div role="group" tabindex="0">${STACKED}</div>
<div role="region" tabindex="0"><div>${STACKED}</div></div>
<div role="region" tabindex="0">${STACKED}</div>
<div role="{{ r }}" tabindex="0">${STACKED}</div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [1, 2, 3, 4, 5].map((line) => `a.html:${line}  ${NO_REGION}`).concat(P5));
  // Server code that does not stand directly before the table does not hide its parent.
  const files = { 'a.erb': `<%= title %><main>${STACKED}</main>`, 'b.php': `{{ $title }}@include('nav')<main>${STACKED}</main>` };
  assert.deepEqual(check(files).lines, [`a.erb:1  ${NO_REGION}`, `b.php:1  ${NO_REGION}`, ...P2]);
});

test('a table[data-stack] whose wrapper the file does not show is not reported', () => {
  const files = {
    'partial.html': STACKED,
    'template.html': `<div><template>${STACKED}</template></div>`,
    'attrs.erb': `<div <%= region %>>${STACKED}</div>`,
    'helper.erb': `<div><%= table_region do %>\n  ${STACKED}\n<% end %></div>`,
    'block.hbs': `<div>{{#region}}${STACKED}{{/region}}</div>`,
    'blade.php': `<div>@region ${STACKED} {{ $open }}${STACKED} {!! $open !!}${STACKED}</div>`,
    'heex.heex': `<div><.region>${STACKED}</.region></div>`,
    'component.jsx': `<div><Region>${STACKED}</Region><ui.region>${STACKED}</ui.region></div>`,
    'spread.jsx': `<div {...regionProps}>${STACKED}</div>`,
    'element.vue': `<div><table-region>${STACKED}</table-region><transition>${STACKED}</transition></div>`,
    'slots.vue': `<slot>${STACKED}</slot><component :is="region">${STACKED}</component>`,
    'paragraph.html': `<p>${STACKED}`,
    'bound.vue': `<div :role="role" :tabindex="0">${STACKED}</div><div v-bind="region">${STACKED}</div>
<div v-bind:role="role" v-bind:tabindex="0">${STACKED}</div><div x-bind:role="role" x-bind:tabindex="0">${STACKED}</div>`,
  };
  assert.deepEqual(check(files), { code: 0, lines: NONE });
});

test('responsive table headers clip controls when the table stacks', () => {
  const html = `<div role="region" tabindex="0"><table data-stack role="table">
<thead><tr><th><span><button>Sort</button></span></th></tr></thead>
<tbody><tr><td><button>Pay</button><table><thead><tr><th><button>Sort</button></th></tr></thead></table></td></tr></tbody>
</table>
<table data-stack role="table">
<thead><tr><th><a>Title</a><input type="hidden"><input :type="kind"><template><button>Sort</button></template>
<button disabled>Sort</button><a href="{{ url }}">Sort</a><button :disabled="locked">Sort</button>
<span hidden><button>Sort</button></span><span inert><input></span></th></tr></thead>
</table>
<table data-stack role="table">
<thead><tr><th data-hide="stacked"><details><summary>Sort</summary><a href="/sort">Sort</a></details></th></tr></thead>
</table>
<table><thead><tr><th><button>Sort</button></th></tr></thead></table>
<%= wrapper %><table data-stack role="table"><thead><tr><th><button>Sort</button></th></tr></thead></table>
<div data-stack><thead><tr><th><button>Sort</button></th></tr></thead></div>
</div>
<div :role="role" tabindex="0"><table data-stack role="table"><thead><tr><th><button>Sort</button></th></tr></thead></table></div>
<table data-stack role="table"><thead><tr><th><button>Sort</button></th></tr></thead></table>
<div hidden><template><div role="region" tabindex="0">
<table data-stack role="table"><thead><tr><th><button>Sort</button></th></tr></thead></table>
</div></template></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  thead hides a control when the table stacks',
    'a.html:11  th[data-hide="stacked"] hides a control when the table stacks',
    'a.html:15  data-stack  is not used on <div>',
    'a.html:20  thead hides a control when the table stacks',
    ...P4,
  ]);
});

test('responsive table headers clip summaries and actions still active in disabled containers', () => {
  const start = '<table data-stack role="table"><thead><tr><th>';
  const end = '</th></tr></thead></table>';
  const html = `<div role="region" tabindex="0">
${start}<fieldset disabled><legend><button>Sort</button></legend></fieldset>${end}
${start}<fieldset disabled><a href="/sort">Sort</a></fieldset>${end}
${start}<div disabled><button>Sort</button></div>${end}
${start}<fieldset disabled><legend>Options</legend><button>Sort</button></fieldset>${end}
${start}<details><summary>Options</summary></details>${end}
<table data-stack role="table"><thead><tr><th data-hide="stacked"><details><summary>Sort</summary>By date</details>${end}
${start}<details><summary hidden>Options</summary><summary>Extra</summary><p>By date</p></details>${end}
${start}<details><span>Options</span><summary>Sort</summary></details>${end}
${start}<link itemprop="url" href="/details"><summary>Options</summary>${end}
</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  thead hides a control when the table stacks',
    'a.html:3  thead hides a control when the table stacks',
    'a.html:4  thead hides a control when the table stacks',
    'a.html:6  thead hides a control when the table stacks',
    'a.html:7  thead hides a control when the table stacks',
    'a.html:9  thead hides a control when the table stacks',
    ...P6,
  ]);
});

test('only the first legend keeps a button active in a disabled fieldset in a stacked header', () => {
  const start = '<table data-stack role="table"><thead><tr><th><fieldset disabled>';
  const end = '</fieldset></th></tr></thead></table>';
  const html = `<div role="region" tabindex="0">
${start}<legend><button>Sort</button></legend>${end}
${start}<legend>Options</legend><legend><button>Sort</button></legend>${end}
</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  thead hides a control when the table stacks',
    ...P1,
  ]);
});

test('responsive table fold cells hide controls outside the fold in wide tables', () => {
  const html = `<div role="region" tabindex="0"><table data-stack role="table"><tbody><tr>
<td><span><button>Pay</button></span><details data-fold><summary>More</summary></details></td>
<td><details data-fold><summary>More</summary><button>Pay</button></details><input type="hidden"><a>Title</a></td>
<td><div><details data-fold><summary>More</summary></details></div><button>Pay</button></td>
<td><details :data-fold="fold"><summary>More</summary></details><button>Pay</button></td>
<td><table><tr><td><details data-fold><summary>More</summary></details><button>Pay</button></td></tr></table></td>
</tr></tbody><tfoot><tr>
<td><details data-fold><summary>More</summary></details><a href="/pay">Pay</a></td>
</tr></tfoot></table>
<table data-stack role="table"><tr>
<td><details data-fold><summary>More</summary></details><input type="submit"></td>
<th scope="row"><details data-fold><summary>More</summary></details><button>Pay</button></th>
<td><button>Pay</button></td>
<td><details data-fold><summary>More</summary></details><details><summary>Fees</summary></details></td>
<td><details data-fold><summary>More</summary></details><table><tr><td><button>Pay</button></td></tr></table></td>
<td><details data-fold><summary>More</summary></details><div data-fold><button>Pay</button></div></td>
<td><details data-fold><summary>More</summary></details><div><details data-fold><summary>Fees</summary></details></div></td>
<td><details data-fold><summary>More</summary></details><details :data-fold="enabled"><summary>Extra</summary></details></td>
<td><div data-fold>Info</div><button>Pay</button></td>
</tr></table>
<table data-stack role="table"><tbody><div><td><details data-fold><summary>More</summary></details><button>Pay</button></td></div></tbody></table>
</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:8  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:11  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:14  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:15  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:16  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:16  data-fold  is not used on <div>',
    'a.html:17  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:19  data-fold  is not used on <div>',
    '', '9 problems.',
  ]);
});

test('responsive tables hide the default summary of details without a summary', () => {
  const html = `<div role="region" tabindex="0"><table data-stack role="table">
<thead><tr><th><details>Options</details></th></tr></thead>
<tbody><tr>
<td><details data-fold>More</details><details>Fees</details></td>
<td><details data-fold><button>Pay</button></details><details hidden>Fees</details><details inert>Tax</details></td>
<td><details data-fold>More</details><details><summary hidden>Fees</summary></details></td>
</tr></tbody></table></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  thead hides a control when the table stacks',
    'a.html:4  td with details[data-fold] hides a control outside the fold in wide tables',
    ...P2,
  ]);
});

test('responsive tables report a nested control in a wide fold cell despite its stacked warning', () => {
  const html = `<div role="region" tabindex="0"><table data-stack role="table"><tbody><tr>
<td><details data-fold><summary>More</summary></details><table><tr>
<td data-hide="stacked"><button>Pay</button></td>
</tr></table></td>
<td data-hide="stacked"><details data-fold><summary>More</summary></details><button>Pay</button></td>
</tr></tbody></table></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:2  td with details[data-fold] hides a control outside the fold in wide tables',
    'a.html:3  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:5  td[data-hide="stacked"] hides a control when the table stacks',
    'a.html:5  details[data-fold] is in td[data-hide="stacked"], so it never shows',
    ...P4,
  ]);
});

test('responsive tables defer bracketed bindings but a button with a bound type remains active', () => {
  const html = `<div role="region" tabindex="0"><table data-stack role="table">
<thead><tr><th><input [type]="kind"><button [disabled]="busy">Sort</button></th></tr></thead>
<tbody><tr>
<td><details data-fold><summary>More</summary></details><input [attr.type]="kind"></td>
<td><details data-fold><summary>More</summary></details><span [hidden]="busy"><button>Pay</button></span></td>
<td><details data-fold><summary>More</summary></details><span [attr.inert]="busy"><a href="/pay">Pay</a></span></td>
<td><details data-fold><summary>More</summary></details><input [type]="kind"><button [type]="action">Pay</button></td>
</tr></tbody></table></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:7  td with details[data-fold] hides a control outside the fold in wide tables',
    ...P1,
  ]);
});

test('a td without data-label in table[data-stack] is not a problem', () => {
  const html = '<table data-stack role="table"><tbody><tr><td>title</td><td>a</td></tr></tbody></table>';
  assert.deepEqual(check({ 'a.html': html }), { code: 0, lines: NONE });
});

test('optional table tags keep controls in their own cells and rows', () => {
  const html = `<table data-stack role="table"><tbody>
<tr aria-busy="true"><th data-hide="stacked"><p>Status
<td><button type="button">Edit</button>
<tr><td data-hide="stacked">Details<span data-skeleton="whole">Preparing</span>
<th scope="row"><a href="/details">Open</a>
<tr><td data-hide="stacked">Other
<tr><td><a href="/other">Open</a>
<tr><th data-hide="stacked"><button type="button">Hidden</button>
</table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:8  th[data-hide="stacked"] hides a control when the table stacks', ...P1],
  });
});

test('row groups close the preceding cells and rows when end tags are omitted', () => {
  const html = `<table data-stack role="table">
<thead aria-busy="true"><tr><th data-hide="stacked">Name
<tbody><tr><td><button>Edit</button><span data-skeleton="whole">Loading</span>
<tbody aria-busy="true"><tr><td data-hide="stacked">Fees
<tfoot><tr><td><a href="#">Total</a><span data-skeleton="whole">Loading</span>
</table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 0, lines: NONE });
});

test('a table header closes a column group with an omitted end tag', () => {
  const html = `<table><colgroup aria-busy="true"><col>
<thead><tr><th><span data-skeleton="whole">Title</span>
<tbody><tr><td>Item</table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 0, lines: NONE });
});

test('a row in a nested table stays inside the outer cell', () => {
  const html = `<table><tbody><tr aria-busy="true"><td>
<table><tr><td data-skeleton="whole">Preparing</td></tr></table>
</td></tr></tbody></table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:1  aria-busy="true" region has data-skeleton but no inert', ...P1],
  });
});

test('an inline skeleton stays inside its busy paragraph', () => {
  const html = '<p aria-busy="true"><span data-skeleton="whole">Preparing</span></p>';
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:1  aria-busy="true" region has data-skeleton but no inert', ...P1],
  });
});

test('a region with data-skeleton children needs inert when aria-busy is true', () => {
  const html = `<section aria-busy="true" inert><h2 data-skeleton="none">T</h2></section>
<section aria-busy="true"><h2 data-skeleton="none">T</h2></section>
<section aria-busy="true"><p>x</p></section>
<section aria-busy="false"><h2 data-skeleton="none">T</h2></section>
<section aria-busy="true"><div><p data-skeleton="whole">x</p></div></section>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  aria-busy="true" region has data-skeleton but no inert',
    'a.html:5  aria-busy="true" region has data-skeleton but no inert',
    ...P2,
  ]);
});

test('a busy element that has data-skeleton itself needs inert', () => {
  const html = `<section aria-busy="true" data-skeleton="whole">x</section>
<section aria-busy="true" inert data-skeleton="whole">x</section>
<section data-skeleton="whole">x</section>`;
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:1  aria-busy="true" region has data-skeleton but no inert', ...P1]);
});

test('the page frame .shell is not a part of a card or a section', () => {
  const shell = '<div class="shell"><header>Ledger</header><main>Invoices</main></div>';
  const inside = (parent) => [{ line: 1, message: `.shell is inside ${parent}, but it is the frame of the page` }];
  for (const [html, parent] of [
    [`<section class="card">${shell}</section>`, '.card'],
    [`<div class="card"><div>${shell}</div></div>`, '.card'],
    [`<main>${shell}</main>`, '<main>'],
    [`<dialog><div>${shell}</div></dialog>`, '<dialog>'],
    [`<table><tr><td>${shell}</td></tr></table>`, '<td>'],
  ]) {
    assert.deepEqual(checkHtml(html), inside(parent), html);
    assert.deepEqual(checkHtml(page(html)), inside(parent), html);
  }
  for (const html of [shell, `<div class="stack">${shell}</div>`, `<form>${shell}</form>`, `<my-app>${shell}</my-app>`, `<template>${shell}</template>`]) {
    assert.deepEqual(checkHtml(html), [], html);
    assert.deepEqual(checkHtml(page(html)), [], html);
  }
  assert.deepEqual(checkDist({ 'a.jsx': `<Layout>${shell}</Layout>`, 'b.vue': `<template>${shell}</template>`,
    // A type argument can look like an open element.
    'c.tsx': `const names: Map<string, number> = load();\nexport const Page = () => ${shell};` }).lines, NONE);
  assert.deepEqual(checkHtml(shell, { page: page('<section id="rows"></section>'), target: 'rows' }), inside('<section>'));
});

test('data-show="focus" belongs in a search', () => {
  const html = `<header>
  <button type="button" data-show="focus" aria-label="Close search">x</button>
  <search><div data-show="focus">r</div></search>
</header>
<div data-show="focus">orphan</div>
<search><button data-show="focus" aria-label="x">in search</button></search>
<div data-show="hover">fine</div>`;
  const message = 'data-show="focus" is not inside search';
  assert.deepEqual(check({ 'a.html': page(html) }).lines, [`a.html:2  ${message}`, `a.html:5  ${message}`, ...P2]);
  assert.deepEqual(check({ 'a.html': html }).lines, NONE);
});

test('a rule about a missing ancestor needs a complete page', () => {
  for (const [sample, ancestor, message] of [
    ['<p data-show="focus">Press Enter</p>', 'search', 'data-show="focus" is not inside search'],
    ['<p data-show="changed">Not saved</p>', 'form', 'data-show="changed" is not inside a form or fieldset'],
    ['<p data-show="invalid">Fix</p>', 'fieldset', 'data-show="invalid" is not inside a form or fieldset'],
    ['<ol class="steps"><li>Address</li></ol>', 'nav', 'ol.steps has no role="list"'],
  ]) {
    assert.deepEqual(checkHtml(sample), [], sample);
    assert.deepEqual(checkHtml(page(sample)), [{ line: 1, message }], sample);
    assert.deepEqual(checkHtml(page(`<${ancestor}>${sample}</${ancestor}>`)), [], sample);
    assert.deepEqual(checkHtml(page(`<template>${sample}</template>`)), [], sample);
    const placedIn = (tag) => checkHtml(sample, { page: page(`<${tag} id="rows"></${tag}>`), target: 'rows' });
    assert.deepEqual(placedIn('div'), [{ line: 1, message }], sample);
    assert.deepEqual(placedIn(ancestor), [], sample);
    // A page or a fragment with a server tag stays incomplete.
    const at = (files) => run(files, () => ['rows.html', '--in', 'p.html#rows']).lines;
    assert.deepEqual(at({ 'rows.html': sample, 'p.html': page('<div id="rows">{{ rows }}</div>') }), NONE, sample);
    assert.deepEqual(at({ 'rows.html': `${sample}{{ more }}`, 'p.html': page('<div id="rows"></div>') }), NONE, sample);
    assert.deepEqual(at({ 'rows.html': sample, 'p.html': page('<div id="rows"></div>') }), [`rows.html:1  ${message}`, ...P1], sample);
    // A server tag or a bound id makes the page incomplete.
    assert.deepEqual(checkDist({ 'a.html': sample }).lines, NONE, sample);
    assert.deepEqual(checkDist({ 'a.html': page(`${sample}{{ footer }}`) }).lines, NONE, sample);
    assert.deepEqual(checkDist({ 'a.html': page(`{{ head }}<script></script>${sample}`) }).lines, NONE, sample);
    assert.deepEqual(checkDist({ 'a.html': page(`${sample}<p :id="x">x</p>`) }).lines, NONE, sample);
    assert.deepEqual(checkDist({ 'a.html': page(sample) }).lines, [`a.html:1  ${message}`, ...P1], sample);
  }
});

test('form state parts belong on or inside a form or fieldset', () => {
  const html = `<span data-show="changed">Edited</span>
<span data-show="unchanged">Saved</span>
<output data-show="complete">Ready</output>
<output data-show="incomplete">Missing</output>
<p data-show="invalid">Check the code</p>
<fieldset><div><span data-show="changed">Edited</span></div></fieldset>
<form><p data-show="invalid">Check the code</p></form>
<form data-show="incomplete"></form>
<fieldset data-show="complete"></fieldset>`;
  const template = '<%= open_form %><div><output data-show="changed">Edited</output></div><%= close_form %>';
  const part = '<div><output data-show="changed">Edited</output></div>';
  // Only a complete page shows each ancestor, so no other file gives a report.
  assert.deepEqual(checkDist({ 'a.html': html }).lines, NONE);
  assert.deepEqual(checkDist({
    'a.html': page(html),
    'b.erb': template,
    'c.tsx': `<Form>${part}</Form>`,
    'd.jsx': `<custom-form>${part}</custom-form>`,
    'e.vue': `<template><component :is="tag">${part}</component></template>`,
    'f.jsx': part,
    'g.html': page(`<custom-form>${part}</custom-form>`),
    'h.blade.php': `<p>Use ops@example.org</p>${part}`,
    'i.blade.php': `<h1>List {5}</h1>${part}`,
    'j.blade.php': `@form($case)${part}@endform`,
    'k.blade.php': `{!! $open !!}${part}`,
  }), { code: 1, lines: [
    'a.html:1  data-show="changed" is not inside a form or fieldset',
    'a.html:2  data-show="unchanged" is not inside a form or fieldset',
    'a.html:3  data-show="complete" is not inside a form or fieldset',
    'a.html:4  data-show="incomplete" is not inside a form or fieldset',
    'a.html:5  data-show="invalid" is not inside a form or fieldset',
    'g.html:1  data-show="changed" is not inside a form or fieldset',
    '', '6 problems.',
  ] });
});

test('form state outputs on complete pages name controls of the same form', () => {
  const html = `<html><body>
<form id="a"><input id="seal">
<output data-show="complete" for="seal weight">Ready</output>
<output data-show="incomplete" for="code">Missing</output>
<output data-show="complete" for="seal cost">Checked</output>
<output data-show="changed" for="weight">Edited</output>
<button id="submit" form="b">Send</button><output data-show="complete" for="submit">Ready</output>
<output data-show="complete" for="bound">Unknown</output></form>
<form id="b"><select id="weight"></select></form>
<textarea id="code"></textarea><input id="cost" form="a"><input id="bound" :form="owner">
</body></html>`;
  const fragment = '<form><output data-show="complete" for="x">Ready</output></form><input id="x">';
  const template = `<html>${fragment}<%= more %></html>`;
  assert.deepEqual(checkDist({ 'a.html': html, 'b.html': fragment, 'c.html': template }), { code: 1, lines: [
    'a.html:3  output[data-show="complete"] names #weight outside its form',
    'a.html:4  output[data-show="incomplete"] names #code outside its form',
    'a.html:7  output[data-show="complete"] names #submit outside its form',
    ...P3,
  ] });
});

test('a form state output that names a missing or repeated id gives no report about its form', () => {
  const output = (id) => `<form><output data-show="complete" for="${id}">Ready</output></form>`;
  assert.deepEqual(checkHtml(page(`${output('none')}<input id="code">`)), []);
  assert.deepEqual(checkHtml(page(`${output('code')}<input id="code"><input id="code">`)), []);
  assert.deepEqual(checkHtml(page(`${output('code')}<input id="code">`)), [report(1, 'output[data-show="complete"] names #code outside its form')]);
});

test('a style attribute may set custom properties only', () => {
  const html = `<div style="--gap: 2rem">a</div>
<div style="color: red; --gap: 1rem; margin:0">b</div>
<div style="background: url(a;b); --x: 'a;b'">c</div>
<div style="">d</div>
<div style="color: {{ c }}">e</div>
<div style={{ color: 'red' }}>f</div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  style sets color, not a custom property',
    'a.html:2  style sets margin, not a custom property',
    'a.html:3  style sets background, not a custom property',
    ...P3,
  ]);
});

test('a markup rule reports the line of the start tag, an attribute its own line', () => {
  const html = '<table\n  data-stack\n  class="stack made-up">\n</table>';
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:1  table[data-stack] has no role="table"', 'a.html:3  .made-up', ...P2]);
});

// Summary and exit code

// Tree builder

test('an implied end tag closes an open element of the same name', () => {
  const html = `<menu popover>
<li>a<li>b</li>
<td>a<td>b</td>
<th>a<th>b</th>
<tr>a<tr>b</tr>
<p>a<p>b</p>
<option>a<option>b</option>
<dt>a<dt>b</dt>
<dd>a<dd>b</dd>
<i>x</i></menu>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:3  <td> in menu[popover] is not li',
    'a.html:3  <td> in menu[popover] is not li',
    'a.html:4  <th> in menu[popover] is not li',
    'a.html:4  <th> in menu[popover] is not li',
    'a.html:5  <tr> in menu[popover] is not li',
    'a.html:5  <tr> in menu[popover] is not li',
    'a.html:6  <p> in menu[popover] is not li',
    'a.html:6  <p> in menu[popover] is not li',
    'a.html:7  <option> in menu[popover] is not li',
    'a.html:7  <option> in menu[popover] is not li',
    'a.html:8  <dt> in menu[popover] is not li',
    'a.html:8  <dt> in menu[popover] is not li',
    'a.html:9  <dd> in menu[popover] is not li',
    'a.html:9  <dd> in menu[popover] is not li',
    'a.html:10  <i> in menu[popover] is not li',
    '',
    '15 problems.',
  ]);
});

test('a void element has no children, and a self-closing tag closes itself', () => {
  const html = `<menu popover>
<area><base><br><col><embed><hr><img src="x"><input><link><meta><source><track><wbr>
<x-item/>
<i>x</i></menu>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:2  <area> in menu[popover] is not li',
    'a.html:2  <base> in menu[popover] is not li',
    'a.html:2  <br> in menu[popover] is not li',
    'a.html:2  <col> in menu[popover] is not li',
    'a.html:2  <embed> in menu[popover] is not li',
    'a.html:2  <hr> in menu[popover] is not li',
    'a.html:2  <img> in menu[popover] is not li',
    'a.html:2  <input> in menu[popover] is not li',
    'a.html:2  <link> in menu[popover] is not li',
    'a.html:2  <meta> in menu[popover] is not li',
    'a.html:2  <source> in menu[popover] is not li',
    'a.html:2  <track> in menu[popover] is not li',
    'a.html:2  <wbr> in menu[popover] is not li',
    'a.html:3  <x-item> in menu[popover] is not li',
    'a.html:4  <i> in menu[popover] is not li',
    '',
    '15 problems.',
  ]);
});

test('script, style, textarea and title keep no markup', () => {
  const html = `<script><u data-tooltip="x"></script>
<style><u data-tooltip="x"></style>
<textarea><u data-tooltip="x"></textarea>
<title><u data-tooltip="x"></title>
<SCRIPT type="module"><u data-tooltip="x"></SCRIPT >
<button data-tooltip="x">after</button>`;
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:6  <button> has data-tooltip but no aria-label', ...P1]);
});

test('source lines count CR, CRLF and LF once each', () => {
  const html = '<!-- hidden -->\r<p\r\nclass="first-error">\n</p>\r<button data-tooltip>';
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 1, lines: [
    'a.html:3  .first-error',
    'a.html:5  <button> has data-tooltip but no aria-label',
    ...P2,
  ] });
});

test('comments, doctypes and stray end tags do not change the tree', () => {
  const html = `<!doctype html><html><body>
<!-- <menu popover><p class="made-up">x</p></menu> -->
</div><search></b><div data-show="focus">1</div></search>
<search><div></search><div data-show="focus">2</div>
<span>a < b</span><p class="other-up">3</p></div`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:4  data-show="focus" is not inside search',
    'a.html:5  .other-up',
    ...P2,
  ]);
  assert.deepEqual(check({ 'a.html': html.replace('<html><body>', '') }).lines, ['a.html:5  .other-up', ...P1]);
  assert.deepEqual(check({ 'a.html': '<p>x</p>\n<!-- never closed\n<div class="made-up">' }), { code: 0, lines: NONE });
  assert.deepEqual(check({ 'a.html': '<menu popover><!--<b--><li>x</li <b>y</b></menu>' }), { code: 0, lines: NONE });
});

test('attributes in single, double and no quotes, with ">" inside a value', () => {
  const html = `<div class=made-up>1</div>
<div class='other-up'>2</div>
<div title="a>b" data-x class="third-up" disabled>3</div>
<div
  class="fourth-up">4</div>
<div className="fifth-up" onClick={() => go("a>b")} />
<p className="sixth-up" />`;
  assert.deepEqual(check({ 'a.jsx': html }).lines, [
    'a.jsx:1  .made-up',
    'a.jsx:2  .other-up',
    'a.jsx:3  .third-up',
    'a.jsx:5  .fourth-up',
    'a.jsx:6  .fifth-up',
    'a.jsx:7  .sixth-up',
    ...P6,
  ]);
});

// Edge cases that the mutation test found

test('classes come from dist/alloy.css as well as from --css', () => {
  assert.deepEqual(check({ 'a.html': '<span class="visually-hidden">x</span>' }), { code: 0, lines: NONE });
});

test('a string, a bracket, an escape or a ";" in parentheses keeps its text out of the class list', () => {
  const css = `.sa:lang(".fake-a"), .sb:lang('.fake-b') { color: red }
.sc[x=.fake-c "xy"], .sd[x=.fake-d 'xy'], .se[x=.fake-e] { color: red }
.sf"xy" { color: red }
.sg\\{h, .sh { color: red }
.u1 { background: url(a.png); &:hover { color: red } }
.u2:not(.u3; .u4) { color: red }
.qs[title="x;y"] { color: red }
.qt[title='x;y'] { color: red }`;
  const html = '<p class="sa sb sc sd se sf sh u1 u2 u3 u4 qs qt fake-a fake-b fake-c fake-d fake-e png">x</p>';
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:1  .fake-a',
    'a.html:1  .fake-b',
    'a.html:1  .fake-c',
    'a.html:1  .fake-d',
    'a.html:1  .fake-e',
    'a.html:1  .png',
    ...P6,
  ]);
});

test('a rule that starts right after "{" keeps its element type', () => {
  const css = '.outer {[data-variant=a] { color: red }}';
  assert.deepEqual(check({ 'a.html': '<p data-variant="a">x</p>', 'own.css': css }, '--css', 'own.css'), { code: 0, lines: NONE });
});

test('an attribute selector is read with spaces, without a value, with long values and with quoted brackets', () => {
  const css = `.x[ data-variant=a], [xdata-variant=phantom], [data-solo], .x[data-variant="aa"], .x[data-variant='bb'], .x[data-variant=cc] { color: red }
.esc\\[b[data-tone=a] { color: red }
.qq[data-variant="a]b"], .qq[data-variant='d]e'], .qq[data-variant=f] { color: red }
p:not(.y):nth-child(2n of [data-variant=nth]) { color: red }`;
  const html = `<p data-variant="missing">1</p>
<p data-variant="a">2</p>
<p data-tone="a">3</p>
<p data-variant="aa">4</p>
<p data-variant="bb">5</p>
<p data-variant="cc">6</p>
<p data-tone="q">7</p>
<p data-variant="a]b">8</p>
<p data-variant='d]e'>9</p>
<p data-variant="f">10</p>
<p data-variant="nth">11</p>
<p data-variant="phantom">12</p>`;
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:1  data-variant="missing"  is not in the vocabulary',
    'a.html:7  data-tone="q"  is not in the vocabulary',
    'a.html:11  data-variant="nth"  is not in the vocabulary',
    'a.html:12  data-variant="phantom"  is not in the vocabulary',
    ...P4,
  ]);
});

test('the element type comes from the start of a compound selector, after a comma or a space', () => {
  const css = `div:is(.y)[data-variant=v], :is(button, a:hover)[data-tone=v] { color: red }
.s1,b[data-size=v] { color: red }
p b[data-width=v] { color: red }`;
  const html = `<p data-variant="v">1</p>
<p data-tone="v">2</p>
<i data-size="v">3</i>
<b data-width="v">4</b>`;
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:1  data-variant="v"  is not used on <p>',
    'a.html:2  data-tone="v"  is not used on <p> here',
    'a.html:3  data-size="v"  is not used on <i>',
    ...P3,
  ]);
});

test('a free-text attribute takes any value, even when a stylesheet lists values for it', () => {
  assert.deepEqual(check({ 'a.html': '<p data-label="anything">x</p>', 'own.css': '[data-label=known], p[data-label] { color: red }' }, '--css', 'own.css'), { code: 0, lines: NONE });
});

test('styling one application state does not restrict other states', () => {
  const css = 'button[data-page-mode=live] {}';
  const html = '<p data-page-mode="test"></p><div data-page-mode="live"></div>';
  assert.deepEqual(checkDist({ 'a.html': `<style>${css}</style>${html}` }), { code: 0, lines: NONE });
  assert.deepEqual(check({ 'a.html': html, 'own.css': css }, '--css', 'own.css'), { code: 0, lines: NONE });
});

test('only distribution attributes reserve prefixes in inline or external CSS', () => {
  const css = '[data-tones=red] {} [data-page] {}';
  const html = '<div data-tones="red" data-page data-page-title>x</div>';
  const expected = ['a.html:2  data-tones starts with the kit attribute data-tone', ...P1];
  assert.deepEqual(checkDist({ 'a.html': `<style>${css}</style>\n${html}` }), { code: 1, lines: expected });
  assert.deepEqual(run({ 'a.html': `\n${html}`, 'own.css': css }, () => ['--css', 'own.css']), { code: 1, lines: expected });
  assert.deepEqual(checkDist({ 'a.html': `<style>${css}</style>\n<div data-page data-page-title>x</div>` }), { code: 0, lines: NONE });
  assert.deepEqual(run({ 'a.html': '<div data-page data-page-title>x</div>', 'own.css': css }, () => ['--css', 'own.css']), { code: 0, lines: NONE });
});

test('a style attribute is split at ";" outside quotes and escapes, and a property is trimmed', () => {
  const html = `<div style="--x: 'a;b'; color: red">1</div>
<div style='--y: "c;d"; margin: 0'>2</div>
<div style="--z: a\\;b">3</div>
<div style="--a: 1; ">4</div>
<div style="padding : 0">5</div>`;
  assert.deepEqual(check({ 'a.html': html }).lines, [
    'a.html:1  style sets color, not a custom property',
    'a.html:2  style sets margin, not a custom property',
    'a.html:5  style sets padding, not a custom property',
    ...P3,
  ]);
});

test('an attribute without a value, an empty value and extra spaces in class are accepted', () => {
  assert.deepEqual(check({ 'a.html': '<p class>1</p>\n<p class="">2</p>\n<p class=" stack ">3</p>\n<p style>4</p>' }), { code: 0, lines: NONE });
});

test('a page <style> block with attributes counts for that page', () => {
  assert.deepEqual(check({ 'a.html': '<style media="screen">.mine { color: red }</style>\n<p class="mine">x</p>' }), { code: 0, lines: NONE });
});

test('a tag is read to its end when a value holds ">", a brace expression holds ">" or the file ends inside the tag', () => {
  const html = `<div onClick={() => go("a>b")} className="n1-up" />
<div title={{ a: { b: 1 }, c: ">" }} className="n2-up" />
<div title={a >} className="n3-up" />
<div title="a>" className="n4-up" />
<p className="n5-up`;
  assert.deepEqual(check({ 'a.jsx': html }).lines, [
    'a.jsx:1  .n1-up',
    'a.jsx:2  .n2-up',
    'a.jsx:3  .n3-up',
    'a.jsx:4  .n4-up',
    'a.jsx:5  .n5-up',
    ...P5,
  ]);
});

test('a comment that starts with "<!-->" runs to the next "-->"', () => {
  const html = '<p>x</p>\n<!--><div class="hidden-up"></div>-->\n<p class="after-up">y</p>';
  assert.deepEqual(check({ 'a.html': html }).lines, ['a.html:3  .after-up', ...P1]);
});

// Files and options

test('walks skip directory links, check linked files and continue after broken links', () => {
  const named = run({ 'source/page.html': '<p class="made-up">', 'pages/z.html': '<p class="unknown-last">' }, () => {
    symlinkSync('../source', 'pages/directory.html', 'dir');
    symlinkSync('../source/page.html', 'pages/file.html', 'file');
    symlinkSync('missing', 'pages/broken', 'file');
    assert.deepEqual(resultOf(['pages']), {
      code: 2,
      stdout: 'pages/file.html:1  .made-up\npages/z.html:1  .unknown-last\n\n2 problems.',
      stderr: ['semantik check: cannot resolve pages/broken'],
    });
    mkdirSync('loop');
    symlinkSync('self', 'loop/self', 'file');
    assert.deepEqual(resultOf(['loop']), { code: 2, stdout: '', stderr: ['semantik check: cannot resolve loop/self'] });
    return ['pages/directory.html'];
  });
  assert.deepEqual(named, { code: 1, lines: ['pages/directory.html/page.html:1  .made-up', ...P1] });
});

test('folder diagnostics use UTF-16 order even when UTF-8 sorts the names differently', () => {
  const files = { '\uE000.html': '<p class="second-error">', '\u{10000}.html': '<p class="first-error">' };
  assert.deepEqual(checkDist(files), { code: 1, lines: [
    '\u{10000}.html:1  .first-error', '\uE000.html:1  .second-error', ...P2,
  ] });
});

test('folders are walked, and only markup files outside the skipped folders count', () => {
  const bad = '<p class="made-up">x</p>';
  const files = {
    'sub/deep/a.html': bad,
    'notes.txt': bad,
    'node_modules/x/a.html': bad,
    '.git/a.html': bad,
    'vendor/a.html': bad,
    'dist/a.html': bad,
    'build/a.html': bad,
    '.next/a.html': bad,
    '.hidden/a.html': bad,
  };
  assert.deepEqual(check(files).lines, ['sub/deep/a.html:1  .made-up', ...P1]);
});

test('each markup extension is checked, and a text file is not', () => {
  const bad = '<p class="made-up">x</p>';
  const files = {
    'f.html': bad, 'f.htm': bad, 'f.erb': bad, 'f.php': bad, 'f.blade.php': bad, 'f.twig': bad, 'f.jinja': bad, 'f.j2': bad, 'f.njk': bad,
    'f.hbs': bad, 'f.liquid': bad, 'f.vue': bad, 'f.svelte': bad, 'f.jsx': bad, 'f.tsx': bad, 'f.astro': bad, 'f.heex': bad, 'f.templ': bad,
    'f.txt': bad,
  };
  assert.deepEqual(check(files).lines, [
    'f.astro:1  .made-up',
    'f.blade.php:1  .made-up',
    'f.erb:1  .made-up',
    'f.hbs:1  .made-up',
    'f.heex:1  .made-up',
    'f.htm:1  .made-up',
    'f.html:1  .made-up',
    'f.j2:1  .made-up',
    'f.jinja:1  .made-up',
    'f.jsx:1  .made-up',
    'f.liquid:1  .made-up',
    'f.njk:1  .made-up',
    'f.php:1  .made-up',
    'f.svelte:1  .made-up',
    'f.templ:1  .made-up',
    'f.tsx:1  .made-up',
    'f.twig:1  .made-up',
    'f.vue:1  .made-up',
    '',
    '18 problems.',
  ]);
});

test('only the named path is checked', () => {
  const bad = '<p class="made-up">x</p>';
  const result = run({ 'sub/a.html': bad, 'other/b.html': bad }, (dir) => ['--css', kit, join(dir, 'sub')]);
  assert.deepEqual(result, { code: 1, lines: ['sub/a.html:1  .made-up', ...P1] });
});

test('without a path, the current folder is checked', () => {
  assert.deepEqual(checkHere({ 'a.html': '<p class="made-up">x</p>' }).lines, ['a.html:1  .made-up', ...P1]);
});

test('--help and -h print the usage and exit 0', () => {
  assert.deepEqual(check({}, '--help'), { code: 0, lines: [USAGE] });
  assert.deepEqual(check({}, '-h'), { code: 0, lines: [USAGE] });
});

// Fixes after the verification report (U11c)

test('a free-text or boolean attribute on an element that the kit does not style with it fails', () => {
  const html = `<section><div data-stack>a</div></section>
<table data-stack role="table"><tr><td data-label="Notes"><div data-fold>b</div></td></tr></table>
<span data-label>c</span>
<div data-tooltip aria-label="x">d</div>`;
  assert.deepEqual(check({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  data-stack  is not used on <div>',
      'a.html:2  data-fold  is not used on <div>',
      'a.html:3  data-label  is not used on <span>',
      'a.html:4  data-tooltip  is not used on <div>',
      ...P4,
    ],
  });
});

test('a free-text or boolean attribute on the element that the kit styles it on passes', () => {
  const html = `<table data-stack role="table"></table>
<details data-fold></details>
<td data-label="x"></td>
<button data-tooltip aria-label="x"></button>
<a href="#" data-tooltip aria-label="x"></a>`;
  assert.deepEqual(check({ 'a.html': html }), { code: 0, lines: NONE });
});

test('is and where keep the subject type while has and ancestors use their own types', () => {
  const css = `button:is([data-variant=custom], [data-variant=alt]) {}
    a:where([data-variant=link]) {}
    ul:has(> li[data-variant=item]) {}
    button:is(section[data-variant=area] > .child) {}
    :is(i[data-variant=icon], em[data-variant=emphasis]) {}`;
  const html = `<button data-variant="custom"></button><button data-variant="alt"></button>
<a data-variant="link"></a><li data-variant="item"></li><section data-variant="area"></section>
<div data-variant="custom"></div><div data-variant="link"></div>
<ul data-variant="item"></ul><em data-variant="icon"></em>`;
  const expected = { code: 1, lines: [
    'a.html:3  data-variant="custom"  is not used on <div>',
    'a.html:3  data-variant="link"  is not used on <div>',
    'a.html:4  data-variant="item"  is not used on <ul>',
    'a.html:4  data-variant="icon"  is not used on <em>',
    ...P4,
  ] };
  assert.deepEqual(checkDist({ 'a.html': `${html}<style>${css}</style>` }), expected);
  assert.deepEqual(check({ 'a.html': html, 'extra.css': css }, '--css', 'extra.css'), expected);
});

test('escaped selector punctuation and quoted separators keep the element types', () => {
  const css = String.raw`button:is(.a\,b\+c\[d[data-variant=escaped]) {}
a[title='x]), + > ~;{.quoted'][data-tone=quoted] {}`;
  const html = `<button class="a,b+c[d" data-variant="escaped"></button><a data-tone="quoted"></a>
<div data-variant="escaped" data-tone="quoted" class="quoted"></div>`;
  assert.deepEqual(check({ 'a.html': html, 'extra.css': css }, '--css', 'extra.css'), {
    code: 1,
    lines: [
      'a.html:2  data-variant="escaped"  is not used on <div>',
      'a.html:2  data-tone="quoted"  is not used on <div>',
      'a.html:2  .quoted',
      ...P3,
    ],
  });
});

test('an escaped line break keeps punctuation inside a CSS string', () => {
  const css = String.raw`a[title='x\
};{.quoted'][data-tone=continued] {}`;
  const html = `<a data-tone="continued"></a>
<div data-tone="continued" class="quoted"></div>`;
  assert.deepEqual(check({ 'a.html': html, 'extra.css': css }, '--css', 'extra.css'), {
    code: 1,
    lines: ['a.html:2  data-tone="continued"  is not used on <div>', 'a.html:2  .quoted', ...P2],
  });
});

test('comments preserve selector types and keep declaration text out of the class list', () => {
  const css = `.wrapper { --sample: .from-value/**/; }
button/**/[data-variant=commented] {}`;
  const html = `<button data-variant="commented"></button>
<div data-variant="commented" class="from-value"></div>`;
  assert.deepEqual(check({ 'a.html': html, 'extra.css': css }, '--css', 'extra.css'), {
    code: 1,
    lines: ['a.html:2  data-variant="commented"  is not used on <div>', 'a.html:2  .from-value', ...P2],
  });
});

test('selector arguments retain their type when they contain an escaped colon', () => {
  const css = String.raw`p:is([data-variant=literal].ends\:has) {}
p:has(data-fold[title]) {}`;
  const html = `<p class="ends:has" data-variant="literal" data-fold></p>
<div data-variant="literal"></div>`;
  assert.deepEqual(check({ 'a.html': html, 'extra.css': css }, '--css', 'extra.css'), {
    code: 1,
    lines: ['a.html:1  data-fold  is not used on <p>', 'a.html:2  data-variant="literal"  is not used on <div>', ...P2],
  });
});

test('typed selector alternatives must also match the outer host', () => {
  const html = `<style>
    .item:is(b[data-variant=bold], i[data-variant=italic]) {}
    button:where(button[data-variant=extra], a[data-variant=extra]) {}
  </style>
  <b class="item" data-variant="bold"></b><i class="item" data-variant="italic"></i>
  <button data-variant="extra"></button>
  <a data-variant="extra"></a>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1, lines: ['a.html:7  data-variant="extra"  is not used on <a>', ...P1],
  });
});

test('a compound inside :not() takes the element types of the compound that holds it', () => {
  const css = 'p:not([data-label]) { color: red }';
  assert.deepEqual(check({ 'a.html': '<p data-label>1</p>\n<div data-label>2</div>', 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:2  data-label  is not used on <div>',
    ...P1,
  ]);
});

test('the element types of a selector are all kept, and a :has() argument has its own', () => {
  const css = 'p[data-label], b[data-label] { color: red }\nul:has(> i[data-variant=one]) { color: red }';
  assert.deepEqual(check({ 'a.html': '<p data-label>1</p>\n<b data-label>2</b>\n<td data-label>3</td>\n<i data-variant="one">4</i>\n<ul data-variant="one">5</ul>', 'own.css': css }, '--css', 'own.css').lines, [
    'a.html:5  data-variant="one"  is not used on <ul>',
    ...P1,
  ]);
});

test('a page <style> block can style a free-text or boolean attribute on any element, for that page only', () => {
  const styled = '<style>[data-stack] { color: red }</style>\n<div data-stack>x</div>';
  assert.deepEqual(check({ 'a.html': styled, 'b.html': '<div data-stack>x</div>' }).lines, ['b.html:1  data-stack  is not used on <div>', ...P1]);
});

test('a value that the kit limits to some elements fails on another element', () => {
  const html = `<div data-tooltip aria-label="x" data-placement="up">1</div>
<div data-variant="secondary">2</div>
<div data-hide="stacked">3</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }).lines, [
    'a.html:1  data-tooltip  is not used on <div>',
    'a.html:1  data-placement="up"  is not used on <div>',
    'a.html:2  data-variant="secondary"  is not used on <div>',
    'a.html:3  data-hide="stacked"  is not used on <div>',
    ...P4,
  ]);
});

test('a value that the kit limits to some elements passes on those elements', () => {
  const html = `<button data-tooltip aria-label="x" data-placement="up">1</button>
<a href="#" data-tooltip aria-label="x" data-placement="end">2</a>
<a href="#" data-variant="secondary">3</a>
<button data-variant="secondary">4</button>
<label data-variant="secondary">5</label>
<span data-variant="secondary">6</span>
<table data-stack role="table"><tr><td data-hide="stacked">7</td><th data-hide="stacked">8</th></tr></table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 0, lines: NONE });
});

test('PHP and Svelte expressions in a class or data value are skipped', () => {
  const php = `<div class="card <?php echo $x; ?>">1</div>
<div class="<?= $c ?>">2</div>
<div data-tone="<?= $t ?>">3</div>
<?php if ($ok) { ?>
<p class="stack">4</p>
<?php } ?>
<p class="stack">5</p>`;
  assert.deepEqual(check({ 'a.php': php }), { code: 0, lines: NONE });
  const svelte = `<div class="card {active ? 'on' : ''}" data-tone={tone}>1</div>
<div class="stack">2</div>`;
  assert.deepEqual(check({ 'a.svelte': svelte }), { code: 0, lines: NONE });
});

test('a named file is checked whatever its extension, and a folder walk keeps the extension list', () => {
  const bad = '<p class="made-up">x</p>';
  assert.deepEqual(run({ 'page.ejs': bad }, (dir) => ['--css', kit, join(dir, 'page.ejs')]), { code: 1, lines: ['page.ejs:1  .made-up', ...P1] });
  assert.deepEqual(run({ 'notes.txt': bad }, (dir) => ['--css', kit, join(dir, 'notes.txt')]), { code: 1, lines: ['notes.txt:1  .made-up', ...P1] });
  assert.deepEqual(check({ 'page.ejs': bad, 'page.html': bad }), { code: 1, lines: ['page.html:1  .made-up', ...P1] });
});

test('a Vue bound aria-label counts as an aria-label', () => {
  const vue = `<button data-tooltip :aria-label="name">a</button>
<button data-tooltip v-bind:aria-label="name">b</button>
<button data-tooltip>c</button>`;
  assert.deepEqual(check({ 'a.vue': vue }).lines, ['a.vue:3  <button> has data-tooltip but no aria-label', ...P1]);
});

test('a JSX component keeps its case, so it is not a void or raw text element', () => {
  const nested = '<Link to="/"><span class="card">x</span></Link>\n<menu popover><li>a</li></menu>';
  assert.deepEqual(check({ 'a.jsx': nested }), { code: 0, lines: NONE });
  const inMenu = '<menu popover><Link to="/"><div>x</div></Link></menu>';
  assert.deepEqual(check({ 'a.jsx': inMenu }).lines, ['a.jsx:1  <Link> in menu[popover] is not li', ...P1]);
  const digit = '<menu popover><H1Title>x</H1Title></menu>\n<dIv data-variant="primary">y</dIv>';
  assert.deepEqual(check({ 'a.jsx': digit }).lines, ['a.jsx:1  <H1Title> in menu[popover] is not li', 'a.jsx:2  data-variant="primary"  is not used on <div>', ...P2]);
  const raw = '<Title>x<b class="made-up">y</b></Title>';
  assert.deepEqual(check({ 'a.jsx': raw }).lines, ['a.jsx:1  .made-up', ...P1]);
});

test('page CSS comes from the style elements of the tree', () => {
  const outside = '<style>.mine{}</style>\n<p class="mine made-up">x.made-up {}</p>';
  assert.deepEqual(check({ 'a.html': outside }).lines, ['a.html:2  .made-up', ...P1]);
  const commented = '<!-- <style>.mine{}</style> -->\n<p class="mine">x</p>';
  assert.deepEqual(check({ 'a.html': commented }).lines, ['a.html:2  .mine', ...P1]);
  const upper = '<STYLE>.mine{}</STYLE>\n<p class="mine">x</p>';
  assert.deepEqual(check({ 'a.html': upper }), { code: 0, lines: NONE });
  const media = '<style media="screen">.mine::after { content: "x" }</style>\n<p class="mine">x</p>';
  assert.deepEqual(check({ 'a.html': media }), { code: 0, lines: NONE });
});

test('raw text outside a style element cannot define a page class', () => {
  const html = `<script>const sample = \`.script-only { color: red }\`;</script>
<textarea>.example-only { color: red }</textarea>
<p class="script-only example-only">Sample</p>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:3  .script-only', 'a.html:3  .example-only', ...P2],
  });
});

test('checking continues after an empty JSX style element', () => {
  const invalid = '<><style /><p className="made-up">Hi</p></>';
  assert.deepEqual(checkDist({ 'a.jsx': invalid }), { code: 1, lines: ['a.jsx:1  .made-up', ...P1] });
  const valid = '<><style /><p className="stack">Hi</p></>';
  assert.deepEqual(checkDist({ 'a.jsx': valid }), { code: 0, lines: NONE });
});

test('native templates have local styles and IDs in either document order', () => {
  const template = `<template>
<style>.inert-only{}</style>
<p class="inert-only">Template</p>
<div id="notice"></div>
<button popovertarget="notice">No popover</button>
<div id="local" popover="manual" role="alert"></div>
<button popovertarget="local">Template alert</button>
</template>`;
  const live = `<button popovertarget="notice">Live alert</button>
<div id="notice" popover="manual" role="status"></div>
<p class="inert-only">Live</p>`;
  assert.deepEqual(checkDist({ 'first.html': `${template}\n${live}`, 'last.html': `${live}\n${template}` }), {
    code: 1,
    lines: [
      'first.html:7  <button> toggles the status popover #local: add popovertargetaction="show"',
      'first.html:9  <button> toggles the status popover #notice: add popovertargetaction="show"',
      'first.html:11  .inert-only',
      'last.html:1  <button> toggles the status popover #notice: add popovertargetaction="show"',
      'last.html:3  .inert-only',
      'last.html:10  <button> toggles the status popover #local: add popovertargetaction="show"',
      ...P6,
    ],
  });
});

test('native templates keep inert descendants out of live markup rules', () => {
  const html = `<div aria-busy="true"><template><p data-skeleton="whole">Inert</p></template></div>
<search><template><p data-show="focus">Inert</p></template></search>`;
  // A template can go anywhere, so its ancestors are not known.
  assert.deepEqual(checkDist({ 'a.html': page(html) }), { code: 0, lines: NONE });
});

test('a row template inside a table cell can use its local styles', () => {
  const html = `<table><tbody><tr><td><template>
<style>.row-template { color: red }</style>
<tr class="row-template"><td>New row</td></tr>
</template></td></tr></tbody></table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 0, lines: NONE });
});

test('a literal Svelte template isolates styles and IDs from live content', () => {
  const html = `<template><style>.sample{color:red}</style><div id="notice" class="sample"></div></template>
<div id="notice" popover="manual" role="status"></div>
<button popovertarget="notice" class="sample">Show</button>`;
  assert.deepEqual(checkDist({ 'page.svelte': html }), { code: 1, lines: [
    'page.svelte:3  .sample',
    'page.svelte:3  <button> toggles the status popover #notice: add popovertargetaction="show"',
    ...P2,
  ] });
});

test('a Vue template and Svelte fragment can use their file styles', () => {
  const vue = '<template><p class="framework-only">Vue</p></template>\n<style>.framework-only{}</style>';
  const svelte = '<svelte:fragment><p class="framework-only">Svelte</p></svelte:fragment>\n<style>.framework-only{}</style>';
  assert.deepEqual(checkDist({ 'a.vue': vue, 'a.svelte': svelte }), { code: 0, lines: NONE });
});

test('numeric character references match plain class and data values at the source line', () => {
  const encoded = `<button
  class="stack&#32;cluster&#xA;made-up"
  data-variant="pr&#105;m&#X61;ry">1</button>
<button class=stack&#x20;cluster data-variant=pr&#105mary>2</button>`;
  const plain = `<button
  class="stack cluster made-up"
  data-variant="primary">1</button>
<button class="stack cluster" data-variant="primary">2</button>`;
  assert.deepEqual(checkDist({ 'encoded.html': encoded, 'plain.html': plain }), {
    code: 1,
    lines: ['encoded.html:2  .made-up', 'plain.html:2  .made-up', ...P2],
  });
});

test('static references decode before markup checks and preserve literal braces', () => {
  const html = `<p class="stack&Tab;cluster&NewLine;card">1</p>
<p class="stack&nbsp;cluster">2</p>
<p class="&#123;literal">3</p>
<p class="{{ name &amp; value }}">4</p>
<button aria-label="&#32;" data-tooltip>5</button>
<button popovertarget="&#97;&#38;&#34;&#39;&#60;&#62;€">6</button>
<div id="a&amp;&quot;&apos;&lt;&gt;&#128;" role="st&#97;tus" popover="man&#117;al"></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:2  .stack\u00a0cluster',
      'a.html:3  .{literal',
      'a.html:5  <button> has data-tooltip but aria-label is blank',
      'a.html:6  <button> toggles the status popover #a&"\'<>€: add popovertargetaction="show"',
      ...P4,
    ],
  });
});

test('uppercase named references and numeric references resolve to the same ID', () => {
  const html = `<button popovertarget="a&#38;&#34;&#60;&#62;&#160;z">Show</button>
<div id="a&AMP;&QUOT;&LT;&GT;&NonBreakingSpace;z" role="status" popover="manual">Ready</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:1  <button> toggles the status popover #a&"<>\u00a0z: add popovertargetaction="show"', ...P1],
  });
});

test('numeric references preserve Unicode boundaries and replace invalid code points', () => {
  const html = `<p class="zero-&#0; above-max-&#x110000;">Invalid</p>
<p class="surrogate-start-&#xD800; surrogate-end-&#xDFFF;">Surrogates</p>
<p class="private-use-&#xE000; maximum-&#x10FFFF; windows-&#x9F;">Valid</p>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  .zero-\ufffd',
      'a.html:1  .above-max-\ufffd',
      'a.html:2  .surrogate-start-\ufffd',
      'a.html:2  .surrogate-end-\ufffd',
      'a.html:3  .private-use-\ue000',
      'a.html:3  .maximum-\u{10ffff}',
      'a.html:3  .windows-Ÿ',
      '',
      '7 problems.',
    ],
  });
});

test('class tokens split on all HTML ASCII whitespace', () => {
  const html = '<p class="stack&#9;cluster&#10;card&#12;badge&#13;center&#32;made-up">Text</p>';
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 1, lines: ['a.html:1  .made-up', ...P1] });
});

// Capture both output streams, including diagnostics for incomplete scans.
function resultOf(args) {
  const out = [];
  const err = [];
  const code = checkFiles(args, line => out.push(line), line => err.push(line));
  return { code, stdout: out.join('\n'), stderr: err.join('\n').split('\n') };
}

test('a folder with no eligible files fails unless another input supplies a file', () => {
  const named = run({ 'notes/readme.txt': '<p>Notes</p>', 'pages/page.html': '<p>Page</p>' }, () => {
    assert.deepEqual(resultOf(['notes']), {
      code: 2,
      stdout: '',
      stderr: ['semantik check: no markup files found. Name a file or a folder with markup.'],
    });
    assert.deepEqual(resultOf(['notes', 'pages']), { code: 0, stdout: 'No problems found.', stderr: [''] });
    return ['notes/readme.txt'];
  });
  assert.deepEqual(named, { code: 0, lines: NONE });
});

test('a usage error prints the reason and the usage to stderr and exits with code 2', () => {
  assert.deepEqual(resultOf(['missing.html']), { code: 2, stdout: '', stderr: ['semantik check: missing.html does not exist', USAGE] });
  assert.deepEqual(resultOf(['--css']), { code: 2, stdout: '', stderr: ['semantik check: --css needs a file', USAGE] });
  assert.deepEqual(resultOf(['--css', 'missing.css']), { code: 2, stdout: '', stderr: ['semantik check: missing.css does not exist', USAGE] });
  assert.deepEqual(resultOf(['--css', '.']), { code: 2, stdout: '', stderr: ['semantik check: . is a folder, not a stylesheet', USAGE] });
  assert.deepEqual(resultOf(['--allow']), { code: 2, stdout: '', stderr: ['semantik check: --allow needs a list of class names', USAGE] });
});

test('a second option cannot supply the value of the first', () => {
  assert.deepEqual(resultOf(['--allow', '--help']), { code: 2, stdout: '', stderr: ['semantik check: --allow needs a list of class names', USAGE] });
  assert.deepEqual(resultOf(['--css', '--allow', 'icon']), { code: 2, stdout: '', stderr: ['semantik check: --css needs a file', USAGE] });
  assert.deepEqual(resultOf(['--allow', '-h']), { code: 2, stdout: '', stderr: ['semantik check: --allow needs a list of class names', USAGE] });
});

test('native HTML tag names ignore case and raw text ends only at the matching end tag', () => {
  const html = `<Button data-tooltip aria-label="Print">Print</Button>
<Script type="application/json">"</scripture><span class=made-up>"</script>
<textarea>Example </textarea-more><i class="unused"></textarea>
<Table data-stack></table>`;
  assert.deepEqual(checkDist({ 'a.htm': html, 'a.html': html }), {
    code: 1,
    lines: ['a.htm:4  table[data-stack] has no role="table"', 'a.html:4  table[data-stack] has no role="table"', ...P2],
  });
});

test('a new list item closes the preceding item and its paragraph', () => {
  const html = '<menu popover><li><p>One<li>Two</li>\n<div>Three</div></menu>';
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 1, lines: ['a.html:2  <div> in menu[popover] is not li', ...P1] });
});

test('comments in inline CSS do not add or conceal declarations', () => {
  const html = `<div style="/* spacing; */ --gap: 1rem; --text: '/*'; /* note */ color: red"></div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), { code: 1, lines: ['a.html:1  style sets color, not a custom property', ...P1] });
});

test('a comment cannot join two hyphens into a custom property', () => {
  const html = '<div style="-/**/-gap: 1rem"></div>';
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:1  style sets - -gap, not a custom property', ...P1],
  });
});

test('a directory scan checks mixed-case HTML extensions', () => {
  assert.deepEqual(checkDist({ 'page.HTML': '<p class="oops">' }), { code: 1, lines: ['page.HTML:1  .oops', ...P1] });
});

test('allowed classes and extra styles stay local to each check', () => {
  const files = { 'page.html': '<p class="a-ok b-ok">', 'own.css': '.b-ok {}' };
  assert.deepEqual(check(files, '--allow', 'a-ok', '--css', 'own.css'), { code: 0, lines: NONE });
  assert.deepEqual(checkDist(files), { code: 1, lines: ['page.html:1  .a-ok', 'page.html:1  .b-ok', ...P2] });
});

test('the checker script scans the current folder when run directly without paths', () => {
  const script = fileURLToPath(new URL('../bin/check.mjs', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'semantik-check-script-'));
  try {
    writeFileSync(join(dir, 'page.html'), '<p class="made-up">Text</p>');
    const result = spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, 'page.html:1  .made-up\n\n1 problem.\n');
    assert.equal(result.stderr, '');
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('bound attributes and attribute spreads defer missing-attribute rules while keeping static errors', () => {
  const html = `<button data-tooltip="Edit" x-bind:aria-label="label">1</button>
<button data-tooltip="Edit" v-bind="attrs">2</button>
<button data-tooltip="Edit" x-bind="attrs">3</button>
<button data-tooltip="Edit" aria-label="" v-bind="attrs">4</button>
<table data-stack :role="role"></table>
<table data-stack v-bind="attrs"></table>
<table data-stack role="grid" v-bind="attrs"></table>
<section aria-busy="true" :inert="busy"><p data-skeleton="whole">x</p></section>
<section aria-busy="true" v-bind="attrs"><p data-skeleton="whole">x</p></section>
<button popovertarget="note" :popovertargetaction="act">5</button>
<button popovertarget="note" v-bind="attrs">6</button>
<button popovertarget="note" popovertargetaction="toggle" v-bind="attrs">7</button>
<button popovertarget="note" :popovertarget="id">8</button>
<button popovertarget="dyn-role">9</button>
<div id="note" popover="manual" role="status"></div>
<div id="dyn-role" popover="manual" role="status" :role="r"></div>
<table data-stack role="table"><tbody><tr><td data-hide="stacked"><input type="text" :type="kind"></td></tr></tbody></table>`;
  const jsx = `<button data-tooltip="Edit" {...props}>1</button>
<table data-stack {...props}></table>
<section aria-busy="true" {...props}><p data-skeleton="whole">x</p></section>
<button popovertarget="note" {...props}>2</button>
<div id="note" popover="manual" role="status"></div>`;
  const complete = `<!doctype html><html><body>
<button commandfor="missing" :commandfor="id" command="show-modal">A</button>
<button popovertarget="missing" :popovertarget="id">B</button>
</body></html>`;
  assert.deepEqual(checkDist({ 'a.html': html, 'b.jsx': jsx, 'c.html': complete }), {
    code: 1,
    lines: [
      'a.html:4  <button> has data-tooltip but aria-label is blank',
      'a.html:7  table[data-stack] has no role="table"',
      'a.html:12  <button> toggles the status popover #note: add popovertargetaction="show"',
      ...P3,
    ],
  });
});

test('checkHtml validates rendered HTML with literal attributes, CSS strings, and allow lists', () => {
  const html = `<!doctype html><html><body>
<p class="bad{literal} app-ok icon-ok">1</p>
<p data-tones="warn" data-page-mode="draft">2</p>
<script>const tpl = "{{ ignored }}";</script>
<button commandfor="missing" command="show-modal">Open</button>
<p class = 'single-bad' data-stack><input disabled /><span class=bare-bad>x</span></p>
<div class="card"/><p class="after-self-close">y</p>
<p class="unclosed-quote" title="open
</body></html>`;
  const findings = checkHtml(html, {
    css: ['.app-ok {} [data-tones] {} [data-page-mode="live"] {}'],
    allow: ['icon-ok'],
  });
  assert.deepEqual(findings, [
    { line: 2, message: '.bad{literal}' },
    { line: 3, message: 'data-tones starts with the kit attribute data-tone' },
    { line: 5, message: '<button> names #missing in commandfor, but the page has no such id' },
    { line: 6, message: '.single-bad' },
    { line: 6, message: 'data-stack  is not used on <p>' },
    { line: 6, message: '.bare-bad' },
    { line: 7, message: '.after-self-close' },
    { line: 8, message: '.unclosed-quote' },
  ]);
  assert.deepEqual(checkHtml('<span class="unclosed-eof'), [{ line: 1, message: '.unclosed-eof' }]);
  assert.deepEqual(checkHtml("<span class='unclosed-single"), [{ line: 1, message: '.unclosed-single' }]);
  assert.deepEqual(checkHtml('<div class="toggle"/><section class="toggle">sibling</section>'), []);
});

test('checkHtml works in a fresh process before any CLI check call and handles fragments', () => {
  const mod = new URL('../bin/check.mjs', import.meta.url).href;
  const code = `import { checkHtml } from ${JSON.stringify(mod)};
console.log(JSON.stringify(checkHtml('<p class="oops">x</p><button popovertarget="gone">y</button>')));`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [{ line: 1, message: '.oops' }]);
});

test('the rules run where no Node module is available', () => {
  const rules = new URL('../bin/rules.mjs', import.meta.url).href;
  const sheet = readFileSync(new URL('../dist/alloy.css', import.meta.url), 'utf8');
  const code = `import { registerHooks } from 'node:module';
registerHooks({ resolve(name, context, next) {
  const found = next(name, context);
  if (found.format === 'builtin') throw new Error('Node module ' + name);
  return found;
} });
const { checkHtml, loadKit } = await import(${JSON.stringify(rules)});
let sheet = '';
for await (const part of process.stdin.setEncoding('utf8')) sheet += part;
loadKit(sheet);
console.log(JSON.stringify([checkHtml('<p class="oops">x</p>'), checkHtml('<p class="badge">x</p>')]));`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', input: sheet });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [[{ line: 1, message: '.oops' }], []]);
});

test('complete pages skip raw-text server-like syntax and report duplicate targeted IDs', () => {
  const fileHtml = `<!doctype html><html><body>
<script>const x = "{{ not a template }}";</script>
<button popovertarget="dup" popovertargetaction="show">A</button>
<button popovertarget="dup" popovertargetaction="show">B</button>
<button commandfor="dlg" command="show-modal">C</button>
<div id="dup" popover="manual" role="status">1</div>
<div id="dup" popover="manual" role="status">2</div>
<div id="dup" popover="manual" role="status">3</div>
<dialog id="dlg"></dialog>
<dialog id="dlg"></dialog>
<div id="plain">1</div>
<div id="plain">2</div>
<template><div id="dup" popover="manual" role="status">4</div></template>
</body></html>`;
  assert.deepEqual(checkDist({ 'page.html': fileHtml }), {
    code: 1,
    lines: [
      'page.html:7  duplicate id "dup" (first on line 6)',
      'page.html:8  duplicate id "dup" (first on line 6)',
      'page.html:10  duplicate id "dlg" (first on line 9)',
      ...P3,
    ],
  });
  assert.deepEqual(checkHtml(fileHtml), [
    { line: 7, message: 'duplicate id "dup" (first on line 6)' },
    { line: 8, message: 'duplicate id "dup" (first on line 6)' },
    { line: 10, message: 'duplicate id "dlg" (first on line 9)' },
  ]);
});

test('check reads rendered HTML from stdin with - and rejects empty, mixed, repeated, or unreadable stdin', () => {
  const runStdin = (args, reader) => {
    const out = [];
    const err = [];
    const code = checkFiles(args, (line) => out.push(line), (line) => err.push(line), reader);
    return { code, out: out.length ? out.join('\n').split('\n') : [], err };
  };

  assert.deepEqual(runStdin(['-'], () => '<p class="card">Ok</p>'), { code: 0, out: ['No problems found.'], err: [] });
  assert.deepEqual(runStdin(['-'], () => '<p class="bad{x}">No</p>'), {
    code: 1,
    out: ['-:1  .bad{x}', '', '1 problem.'],
    err: [],
  });
  assert.deepEqual(runStdin(['-'], () => '<p class="a-bad b-bad">No</p>'), {
    code: 1,
    out: ['-:1  .a-bad', '-:1  .b-bad', '', '2 problems.'],
    err: [],
  });
  assert.deepEqual(runStdin(['-', '--allow', 'custom-icon'], () => '<i class="custom-icon">x</i>'), {
    code: 0,
    out: ['No problems found.'],
    err: [],
  });

  const dir = mkdtempSync(join(tmpdir(), 'semantik-stdin-'));
  try {
    const cssFile = join(dir, 'app.css');
    writeFileSync(cssFile, '.app-tag {}');
    assert.deepEqual(runStdin(['-', '--css', cssFile], () => '<span class="app-tag">x</span>'), {
      code: 0,
      out: ['No problems found.'],
      err: [],
    });
  } finally {
    rmSync(dir, { recursive: true });
  }

  assert.deepEqual(runStdin(['-'], () => '   \n\t '), {
    code: 2,
    out: [],
    err: ['semantik check: stdin is empty.'],
  });

  let called = false;
  const failRead = () => {
    called = true;
    throw new Error('EAGAIN');
  };
  const dupDash = runStdin(['-', '-'], failRead);
  assert.equal(dupDash.code, 2);
  assert.match(dupDash.err[0], /- may only be given once/);
  assert.equal(called, false);
  const mixed = runStdin(['-', 'example.html'], failRead);
  assert.equal(mixed.code, 2);
  assert.match(mixed.err[0], /cannot combine - with file paths/);
  assert.equal(called, false);
  assert.equal(runStdin(['--help'], failRead).code, 0);
  assert.equal(called, false);

  const errRun = runStdin(['-'], failRead);
  assert.equal(errRun.code, 2);
  assert.equal(errRun.out.length, 0);
  assert.match(errRun.err[0], /cannot read stdin: EAGAIN/);

  const script = fileURLToPath(new URL('../bin/check.mjs', import.meta.url));
  const piped = spawnSync(process.execPath, [script, '-'], { input: '<p class="oops">x</p>', encoding: 'utf8' });
  assert.equal(piped.status, 1);
  assert.equal(piped.stdout, '-:1  .oops\n\n1 problem.\n');
});

test('details[data-fold] inside td[data-hide="stacked"] in a stacked table is reported', () => {
  const html = `<div role="region" tabindex="0"><table role="table" data-stack><tbody><tr>
<td data-hide="stacked"><details data-fold><summary>One</summary></details></td>
<td><details data-fold><summary>Ok</summary></details></td>
<td data-hide="stacked"><details><summary>Not a fold</summary></details></td>
</tr></tbody></table></div>
<table><tbody><tr><td data-hide="stacked"><details data-fold><summary>Plain table</summary></details></td></tr></tbody></table>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:2  details[data-fold] is in td[data-hide="stacked"], so it never shows',
      'a.html:6  data-hide="stacked"  has no effect on <td> here',
      ...P2,
    ],
  });
});

test('unreachable panels or tabs in .tabs are reported on complete pages while preserving nav and wrapped rows', () => {
  // Each set has its own radio name, as two sets on one page must.
  let sets = 0;
  const makeRadios = (n, set = ++sets) => Array.from({ length: n }, (_, i) => `<label><input type="radio" name="t${set}">T${i + 1} <span>${i}</span></label>`).join('');
  const makeSections = (n) => Array.from({ length: n }, (_, i) => `<section>P${i + 1}</section>`).join('');
  const makeLinks = (n) => Array.from({ length: n }, (_, i) => `<a href="#${i}">L${i + 1}</a>`).join('');

  const page = `<!doctype html><html><body>
<div class="tabs"><div role="radiogroup">${makeRadios(13)}</div>${makeSections(13)}</div>
<div class="tabs"><div role="radiogroup">${makeRadios(2)}</div>${makeSections(3)}</div>
<div class="tabs"><div role="radiogroup">${makeRadios(3)}</div>${makeSections(2)}</div>
<div class="tabs"><nav>${makeLinks(2)}</nav>${makeSections(2)}</div>
<div class="tabs"><div>${makeRadios(2)}</div>${makeSections(2)}</div>
<div class="tabs"><nav>${makeLinks(14)}</nav>${makeSections(1)}</div>
<div class="tabs"><div><p>Lead</p><div><div role="radiogroup">${makeRadios(2)}<span>extra</span><div><input type="radio">not-label</div><label><span type="radio">not-input</span></label><label><input type>empty-type</label><label><input>no-type</label><label><input type="checkbox">box</label><label><span>plain</span></label></div></div></div>${makeSections(2)}</div>
<div class="tabs"><div role="radiogroup">${makeRadios(12)}</div>${makeSections(12)}</div>
<div class="tabs"><nav>${makeLinks(2)}</nav></div>
<div class="tabs"><div><template><div role="radiogroup">${makeRadios(2)}</div></template></div>${makeSections(2)}</div>
</body></html>`;
  const fragment = `<div class="tabs"><div role="radiogroup">${makeRadios(13)}</div>${makeSections(13)}</div>`;

  assert.deepEqual(checkDist({ 'a.html': page, 'frag.html': fragment }), {
    code: 1,
    lines: [
      'a.html:2  section in .tabs has no matching tab, so it never shows',
      'a.html:2  tab in .tabs has no visible panel',
      'a.html:3  section in .tabs has no matching tab, so it never shows',
      'a.html:4  tab in .tabs has no visible panel',
      'a.html:5  section in .tabs has no matching tab, so it never shows',
      'a.html:6  section in .tabs has no matching tab, so it never shows',
      'a.html:11  section in .tabs has no matching tab, so it never shows',
      ...P7,
    ],
  });
});

test('.tabs panel positions count every direct label and keep the first panel as fallback', () => {
  const page = `<html><body>
<div class="tabs"><header><div role="radiogroup">
<label><input type="radio" name="t">One</label>
<label>Plain</label>
<label><input type="radio" name="t">Three</label>
</div></header><section>One</section>
<section>Two</section></div>
<div class="tabs"><div role="radiogroup"><label>Plain</label><span>Extra</span>
<label><input type="radio">Two</label><label>Trailing</label>
</div><section>Fallback</section><section>Two</section></div>
<div class="tabs"><div role="radiogroup"><label><input type="radio">One</label>
<label><input :type="kind">Two</label></div><section>One</section><section>Two</section></div>
<div class="tabs"><div :role="group"><label><input type="radio" name="x">One</label>
<label><input type="radio" name="x">Two</label></div><section>One</section><section>Two</section></div>
<div class="tabs"><nav><a :role="kind" href="/">A</a></nav><section>One</section><section>Two</section></div>
<div class="tabs"><div :role="group"><label><input type="radio">One</label></div><section>One</section><section>Two</section></div>
<div class="tabs"><div [role]="group"><label>A</label><label><input type="radio">B</label></div><section>A</section><section>B</section></div>
<div class="tabs"><div [attr.role]="group"><label>A</label><label><input type="radio">B</label></div><section>A</section><section>B</section></div>
<div class="tabs"><div role="radiogroup"><label>A</label><label><input [type]="t">B</label><label><input [attr.type]="t">C</label></div><section>A</section><section>B</section><section>C</section></div>
<div class="tabs"></div>
<div class="tabs"><template role="radiogroup"><label><input type="radio" name="t">A</label><label><input type="radio" name="t">B</label></template><section>A</section><section>B</section></div>
</body></html>`;
  assert.deepEqual(checkHtml(page), [
    { line: 5, message: 'tab in .tabs has no visible panel' },
    { line: 7, message: 'section in .tabs has no matching tab, so it never shows' },
    { line: 15, message: 'section in .tabs has no matching tab, so it never shows' },
    { line: 16, message: 'section in .tabs has no matching tab, so it never shows' },
    { line: 21, message: 'section in .tabs has no matching tab, so it never shows' },
  ]);
});

test('.tabs radios in a row must share an exact nonempty name when known', () => {
  const row = (a, b) => `<div class="tabs"><div role="radiogroup"><label><input type="radio" ${a}>One</label><label><input type="radio" ${b}>Two</label></div><section>One</section><section>Two</section></div>`;
  const page = `<html><body>
${row('', '')}
${row('name', 'name="b"')}
${row('name="c"', 'name=""')}
${row('name="d"', 'name="D"')}
${row('name="e"', 'name="e "')}
${row('name=" "', 'name=" "')}
${row('name="f"', 'name="&#102;"')}
${row('name="g"', ':name="group"')}
${row('name="h"', '[name]="group"')}
${row('name="i"', '[attr.name]="group"')}
</body></html>`;
  const message = 'radios in .tabs must share a nonempty name';
  assert.deepEqual(checkHtml(page), [
    { line: 2, message },
    { line: 3, message },
    { line: 4, message },
    { line: 5, message },
    { line: 6, message },
  ]);
  assert.deepEqual(checkHtml(row('', '')), []);

  const newlines = `<html><body>
${row('name="a&#13;b"', 'name="a\rb"')}
${row('name="c\r\nd"', 'name="c\nd"')}
${row('name="e\rf"', 'name="e\nf"')}
</body></html>`;
  assert.deepEqual(checkHtml(newlines), [{ line: 2, message }]);
  assert.deepEqual(checkDist({ 'a.html': newlines }), {
    code: 1,
    lines: ['a.html:2  radios in .tabs must share a nonempty name', ...P1],
  });
});

test('ol.steps requires role="list" outside nav and at most one aria-current="step" on complete pages', () => {
  const page = `<!doctype html><html><body>
<ol class="steps"><li>One</li></ol>
<ol class="steps" role="menu"><li>One</li></ol>
<ol class="steps" role="list"><li>One</li><li>Two</li></ol>
<ol class="steps" role="list"><li aria-current="step">One</li><li aria-current="step">Two</li><span aria-current="step">Not li</span></ol>
<nav><ol class="steps"><li>One</li></ol></nav>
<ol><li>Plain list</li></ol>
<ul class="steps"><li>Wrong tag</li></ul>
</body></html>`;
  const dynamic = `<ol class="steps" :role="r"><li>One</li></ol>
<ol class="steps" v-bind="a"><li>One</li></ol>
<ol class="steps" role="list"><li aria-current="step">Branch A</li><li aria-current="step">Branch B</li></ol>`;
  assert.deepEqual(checkDist({ 'a.html': page, 'b.html': dynamic }), {
    code: 1,
    lines: [
      'a.html:2  ol.steps has no role="list"',
      'a.html:3  ol.steps has no role="list"',
      'a.html:5  ol.steps has more than one aria-current="step"',
      'a.html:8  .steps  is not used on <ul>',
      ...P4,
    ],
  });
  assert.deepEqual(checkHtml(`<html><body><ol class="steps" :role="r"><li>One</li></ol></body></html>`), []);
});

test('label in .float-label must directly follow its field', () => {
  const html = `<div class="float-label"><label for="a">A</label><input id="a" placeholder=" "></div>
<div class="float-label"><input id="b" placeholder=" "><span>x</span><label for="b">B</label></div>
<div class="float-label"><input id="c" placeholder=" "><label for="c">C</label></div>
<div class="float-label"><select id="d"><option>1</option></select><label for="d">D</label></div>
<div class="float-label"><textarea id="e" placeholder=" "></textarea><label for="e">E</label></div>
<div class="float-label"><input id="f"><label for="f">F</label></div>`;
  const jsx = `<div className="float-label"><TextField id="g" /><label for="g">G</label></div>
<div className="card   float-label"><label for="h">H</label><input id="h" placeholder=" " /></div>`;
  assert.deepEqual(checkDist({ 'a.html': html, 'b.jsx': jsx }), {
    code: 1,
    lines: [
      'a.html:1  label in .float-label must directly follow its input, select or textarea',
      'a.html:2  label in .float-label must directly follow its input, select or textarea',
      'b.jsx:2  label in .float-label must directly follow its input, select or textarea',
      ...P3,
    ],
  });
});

test('a step scopes form state parts only in an ol that is or can be .steps', () => {
  const step = (list) => page(`<${list}><li><details name="s"><summary>One <span data-show="changed">Edited</span></summary></details></li></${list.split(' ')[0]}>`);
  const orphan = report(1, 'data-show="changed" is not inside a form or fieldset');
  assert.deepEqual(checkHtml(step('ol class="steps" role="list"')), []);
  assert.deepEqual(checkHtml(step('ol :class="kind"')), []);
  assert.deepEqual(checkHtml(step('ol')), [orphan]);
  assert.deepEqual(checkHtml(step('ul class="steps"')), [report(1, '.steps  is not used on <ul>'), orphan]);
});

test('.interval has no rule for a child that is not an li', () => {
  const row = '<li><input type="radio" name="a" value="1"><input type="radio" name="b" value="1"></li>';
  assert.deepEqual(checkHtml(page(`<ol class="interval">${row}<script></script>${row}</ol>`)), []);
});

test('each .interval row needs two radios with the same value, with at most two names per list', () => {
  const html = `<ol class="interval">
<li><input type="radio" name="a" value="1"><input type="checkbox"></li>
<li><input type="radio" name="a"><input type="radio" name="b"><input type="radio" name="b"></li>
<li><label><input type="radio" name="a" value="2">A</label><label><input type="radio" name="b" value="3">B</label></li>
<li><input type="radio" name="a" value="4"><input type="radio" name="c" value="4"></li>
<li><input type="radio" name="a"><input type="radio" name="b" value="X"></li>
<li><input type="radio" name="a" value><input type="radio" name="b" value="X"></li>
</ol>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  ol.interval has more than two radio names',
      'a.html:2  li in .interval must have exactly two radios',
      'a.html:3  li in .interval must have exactly two radios',
      'a.html:4  radios in the same .interval row must have the same value',
      'a.html:6  radios in the same .interval row must have the same value',
      'a.html:7  radios in the same .interval row must have the same value',
      ...P6,
    ],
  });
});

test('.interval checks each list separately and leaves server tags and bound attributes to the renderer', () => {
  const html = `<html><ol class="interval">
<li><label><input type="RADIO" name="a" value="1">A</label><label><input type="radio" name="b" value="1">B</label>
<span data-show="included">Included</span><ul><li><input type="radio" name="other"></li></ul></li>
<li><input type="radio" name="a" :value="id"><input type="radio" :name="end" value="2"></li>
<li><input type="radio" name="a"><input :type="kind" name="b"></li>
<li><input type="radio" name="a"><input type="radio" name="b" value="on"></li>
<li><input type="radio" name="a" value><input type="radio" name="b" value=""></li>
<li><input type="radio" name="a" v-bind="attrs"><input type="radio" name="b" value="X"></li>
</ol>
<ol class="interval">
<li><input type="radio" name="x:" value="3"><input type="radio" name="y" value="3"></li>
<li><input type="radio" name="x&colon;" value="M&colon;2"><input type="radio" name="y" value="M:2"></li>
</ol></html>`;
  const server = '<html><ol class="interval"><li>{% include "radios.html" %}</li></ol></html>';
  assert.deepEqual(checkDist({ 'a.html': html, 'server.html': server }), { code: 0, lines: NONE });
});

test('nested .toggle in the same scope is reported while sibling and template toggles pass', () => {
  const html = `<section class="toggle">
<label class="toggle"><input type="checkbox"><span data-show="on">On</span></label>
<template><label class="toggle"><input type="checkbox"><span data-show="on">Ok</span></label></template>
</section>
<section class="toggle"><label><input type="checkbox">A</label><span data-show="on">B</span></section>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: ['a.html:2  .toggle cannot be nested inside .toggle', ...P1],
  });
});

test('dialog commands on a button must target a dialog on complete pages', () => {
  const page = `<!doctype html><html><body>
<button commandfor="box" command="show-modal">1</button>
<button commandfor="box" command="CLOSE">2</button>
<button commandfor="box" command="request-close">3</button>
<button commandfor="dlg" command="show-modal">4</button>
<button commandfor="pop" command="toggle-popover">5</button>
<button commandfor="box" command="--refresh">6</button>
<button commandfor="box" command="show-modal" :command="c">7</button>
<button commandfor="box" command="show-modal" :commandfor="t">8</button>
<button command="show-modal">9</button>
<div commandfor="box" command="show-modal">10</div>
<div id="box"></div>
<dialog id="dlg"></dialog>
<div id="pop" popover></div>
</body></html>`;
  const fragment = '<button commandfor="box" command="show-modal">1</button><div id="box"></div>';
  assert.deepEqual(checkDist({ 'a.html': page, 'frag.html': fragment }), {
    code: 1,
    lines: [
      'a.html:2  <button> uses command="show-modal" on #box, which is <div>, not <dialog>',
      'a.html:3  <button> uses command="CLOSE" on #box, which is <div>, not <dialog>',
      'a.html:4  <button> uses command="request-close" on #box, which is <div>, not <dialog>',
      ...P3,
    ],
  });
});

test('field data-variant="bare" and data-size="lg" stay restricted to valid field elements', () => {
  const html = `<input data-variant="bare" data-size="lg">
<select data-variant="bare" data-size="sm"><option>1</option></select>
<textarea data-variant="bare" data-size="lg"></textarea>
<p data-variant="bare">No</p>
<div data-size="lg">No</div>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:4  data-variant="bare"  is not used on <p>',
      'a.html:5  data-size="lg"  is not used on <div>',
      ...P2,
    ],
  });
});

test('checker parses minified CSS with the same vocabulary and findings as expanded CSS', () => {
  const scss = `
@layer page {
  section.page-card[data-page-mode="dense"] {
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><path d='M0 0'/></svg>");
  }
  :is(button, a)[data-variant="promo"] { color: inherit; }
  .w-1\\/2 { inline-size: 50%; }
  @media (width < 769px) {
    .page-card > [data-page-flag] { display: none; }
  }
}
`;
  const expanded = compileString(scss, { style: 'expanded' }).css;
  const compressed = compileString(scss, { style: 'compressed' }).css;
  const sample = `<section class="page-card w-1/2" data-page-mode="dense">
<a href="#" data-variant="promo" data-page-flag>Go</a>
</section>
<p class="page-unknown" data-variant="promo" data-size="promo">Bad</p>`;
  const expected = [
    { line: 4, message: '.page-unknown' },
    { line: 4, message: 'data-variant="promo"  is not used on <p>' },
    { line: 4, message: 'data-size="promo"  is not in the vocabulary' },
  ];
  assert.deepEqual(checkHtml(sample, { css: [expanded] }), expected);
  assert.deepEqual(checkHtml(sample, { css: [compressed] }), expected);

  const rootExample = readFileSync(fileURLToPath(new URL('../example.html', import.meta.url)), 'utf8');
  const alloyMin = readFileSync(fileURLToPath(new URL('../dist/alloy.min.css', import.meta.url)), 'utf8');
  assert.deepEqual(checkHtml(rootExample, { css: [alloyMin] }), []);
  assert.deepEqual(
    checkHtml('<p class="made-up" data-variant="bare">x</p>', { css: [alloyMin] }),
    checkHtml('<p class="made-up" data-variant="bare">x</p>'),
  );
});

test('nested same-subject & selectors preserve parent host element types like flat selectors', () => {
  const sample = `<div class="steps" data-variant="promo">1</div>
<p class="steps" data-variant="promo">2</p>
<button type="button" data-variant="promo">3</button>
<a href="#" data-variant="promo">4</a>`;

  // Single host (both --css / checkHtml and inline <style>)
  const nestedSingle = 'div { color: red; &.steps { &[data-variant="promo"] { color: blue } } }';
  const flatSingle = 'div.steps[data-variant="promo"] { color: blue }';
  assert.deepEqual(checkHtml(sample, { css: [nestedSingle] }), checkHtml(sample, { css: [flatSingle] }));
  assert.deepEqual(checkHtml(sample, { css: [nestedSingle] }), [
    { line: 2, message: '.steps  is not used on <p>' },
    { line: 2, message: 'data-variant="promo"  is not used on <p>' },
    { line: 3, message: 'data-variant="promo"  is not used on <button>' },
    { line: 4, message: 'data-variant="promo"  is not used on <a>' },
  ]);
  assert.deepEqual(checkDist({ 'a.html': `<style>${nestedSingle}</style>\n${sample}` }), {
    code: 1,
    lines: [
      'a.html:3  .steps  is not used on <p>',
      'a.html:3  data-variant="promo"  is not used on <p>',
      'a.html:4  data-variant="promo"  is not used on <button>',
      'a.html:5  data-variant="promo"  is not used on <a>',
      '',
      '4 problems.',
    ],
  });

  // Selector list parent, typed narrowing, and mixed typed + untyped list
  assert.deepEqual(
    checkHtml(sample, { css: ['button, a { &[data-variant="promo"] { color: red } }'] }),
    checkHtml(sample, { css: ['button[data-variant="promo"], a[data-variant="promo"] { color: red }'] }),
  );
  assert.deepEqual(
    checkHtml('<button type="button" data-variant="promo">1</button>\n<a href="#" data-variant="promo">2</a>', {
      css: ['button, a { a&[data-variant="promo"] { color: red } }'],
    }),
    [{ line: 1, message: 'data-variant="promo"  is not used on <button>' }],
  );
  assert.deepEqual(
    checkHtml('<div class="any" data-variant="promo">1</div>\n<p class="any" data-variant="promo">2</p>', {
      css: ['button, .any { &[data-variant="promo"] { color: red } }'],
    }),
    [],
  );
  // Impossible narrowing (a& inside div) stays empty even through deeper & nesting
  assert.deepEqual(
    checkHtml('<div class="steps">1</div>\n<a href="#" class="steps">2</a>', {
      css: ['div { a& { &.steps { color: red } } }'],
    }),
    [
      { line: 1, message: '.steps  is not used on <div>' },
      { line: 2, message: '.steps  is not used on <a>' },
    ],
  );
});

test('nested conditional at-rules pass through parent host types while @scope stays conservative', () => {
  const sample = '<div class="steps">1</div>\n<p class="steps">2</p>';
  for (const atRule of [
    '@MEDIA (min-width: 40rem)',
    '@supports (display: grid)',
    '@layer page',
    '@container (inline-size > 20rem)',
    '@starting-style',
  ]) {
    assert.deepEqual(
      checkHtml(sample, { css: [`div { ${atRule} { &.steps { color: red } } }`] }),
      [{ line: 2, message: '.steps  is not used on <p>' }],
      atRule,
    );
  }
  assert.deepEqual(
    checkHtml(sample, { css: ['div { @scope ([data-x="@media"]) { &.steps { color: red } } }'] }),
    [],
  );
  // Top-level conditional at-rule and top-level & stay unconstrained
  assert.deepEqual(
    checkHtml(sample, { css: ['@media (min-width: 40rem) { .steps { color: red } }'] }),
    [],
  );
  assert.deepEqual(checkHtml(sample, { css: ['&.steps { color: red }'] }), []);
});

test('nested descendants, combinators, pseudo-functions and popped blocks do not inherit parent host types', () => {
  const pSteps = '<p class="steps">1</p>';
  for (const css of [
    'div { .steps { color: red } }',
    'div { & > .steps { color: red } }',
    'div { & .steps { color: red } }',
    'div { & + .steps { color: red } }',
    'div { & ~ .steps { color: red } }',
    'div { > .steps { color: red } }',
    'div { > { &.steps { color: red } } }',
    'div { .wrap { &.steps { color: red } } }',
    'div { [data-label="a & b"].steps { color: red } }',
    'div { .\\&.steps { color: red } }',
    'div { &:has(.steps) { color: red } }',
    'div { :where(&).steps { color: red } }',
    'ol { :nth-child(2n of .steps) { color: red } }',
    'div { &.badge { color: red } } .other { &.steps { color: blue } }',
    'div { &.badge { color: red } } .steps { color: blue }',
  ]) {
    assert.deepEqual(checkHtml(pSteps, { css: [css] }), [], css);
  }

  // Same-subject compound left or right of a combinator, mixed list, and &:is()
  assert.deepEqual(
    checkHtml('<div class="steps">1</div>\n<p class="steps">2</p>\n<p class="stats">3</p>', {
      css: ['div { &.steps > .stats { color: red } }'],
    }),
    [{ line: 2, message: '.steps  is not used on <p>' }],
  );
  assert.deepEqual(
    checkHtml('<div class="steps">1</div>\n<p class="steps">2</p>', {
      css: ['div { .wrap &.steps { color: red } }'],
    }),
    [{ line: 2, message: '.steps  is not used on <p>' }],
  );
  assert.deepEqual(
    checkHtml('<div class="steps">1</div>\n<p class="steps">2</p>\n<p class="stats">3</p>', {
      css: ['div { &.steps, .stats { color: red } }'],
    }),
    [{ line: 2, message: '.steps  is not used on <p>' }],
  );
  assert.deepEqual(
    checkHtml('<div class="steps">1</div>\n<p class="steps">2</p>', {
      css: ['div { &:is(.steps) { color: red } }'],
    }),
    [{ line: 2, message: '.steps  is not used on <p>' }],
  );
  // Popped nested blocks, empty blocks and declarations without whitespace keep the outer host
  for (const css of [
    'div { span { color: red }&.steps { color: blue } }',
    'div { {} &.steps { color: red } }',
    'div { color:red;&.steps { color: blue } }',
    'div { p/*c*/:1;&.steps { color: blue } }',
  ]) {
    assert.deepEqual(
      checkHtml('<div class="steps">1</div>\n<p class="steps">2</p>', { css: [css] }),
      [{ line: 2, message: '.steps  is not used on <p>' }],
      css,
    );
  }
});

test('angular and attribute bindings silence popovertarget, commandfor and command checks', () => {
  const page = `<!doctype html><html><body>
<button type="button" popovertarget="missing" [attr.popovertarget]="target">1</button>
<button type="button" popovertarget="missing" [popovertarget]="target">2</button>
<button type="button" commandfor="missing" [attr.commandfor]="target" command="show-modal">3</button>
<button type="button" commandfor="box" command="show-modal" [attr.command]="cmd">4</button>
<button type="button" popovertarget="note" [attr.popovertarget]="target">5</button>
<button type="button" popovertarget="box" [popovertarget]="target">6</button>
<button type="button" popovertarget="note" [popovertargetaction]="action">7</button>
<div id="box"></div>
<div id="note" popover="manual" role="status"></div>
</body></html>`;
  assert.deepEqual(checkDist({ 'a.html': page }), { code: 0, lines: NONE });
});

test('empty popovertarget and commandfor attributes are reported on invoker elements', () => {
  const html = `<button type="button" popovertarget>1</button>
<button type="button" popovertarget="   ">2</button>
<button type="button" commandfor="">3</button>
<input type="button" popovertarget="" value="4">
<button type="button" :popovertarget="">5</button>
<button type="button" popovertarget="" [attr.popovertarget]="t">6</button>
<div popovertarget>7</div>
<input type="button" commandfor="" value="8">
<button type="button" popovertarget="{{ id }}">9</button>
<button type="button" commandfor>10</button>`;
  assert.deepEqual(checkDist({ 'a.html': html }), {
    code: 1,
    lines: [
      'a.html:1  <button> has an empty popovertarget attribute',
      'a.html:2  <button> has an empty popovertarget attribute',
      'a.html:3  <button> has an empty commandfor attribute',
      'a.html:4  <input> has an empty popovertarget attribute',
      'a.html:10  <button> has an empty commandfor attribute',
      '',
      '5 problems.',
    ],
  });
});

test('a character reference that the checker does not decode names no known element', () => {
  const invoker = (id) => `<button type="button" popovertarget="${id}">Open</button>`;
  const panel = (id) => `<div popover id="${id}"></div>`;
  for (const body of [
    `${invoker('caf&eacute;')}${panel('caf\u00e9')}`,
    `${invoker('caf\u00e9')}${panel('caf&eacute;')}`,
    `${invoker('caf&eacute;')}${panel('caf&eacute;')}`,
    `<button type="button" commandfor="caf&eacute;" command="show-modal">Open</button><dialog id="caf\u00e9" aria-label="Menu"></dialog>`,
    // The text of the reference is the id of another element.
    '<button type="button" commandfor="a&colon;b" command="show-modal">Open</button><div id="a&amp;colon;b"></div>',
    `${invoker('a&colon;b')}<div popover="manual" role="status" id="a&amp;colon;b"></div>`,
  ]) assert.deepEqual(checkHtml(page(body)), [], body);
  assert.deepEqual(checkHtml(page(`${invoker('caf&#233;')}${panel('cafe')}`)),
    [report(1, '<button> names #caf\u00e9 in popovertarget, but the page has no such id')]);
  // Another element with such an id does not hide a wrong name.
  assert.deepEqual(checkHtml(page(`${invoker('menuu')}${panel('menu')}<p id="caf&eacute;">Text</p>`)),
    [report(1, '<button> names #menuu in popovertarget, but the page has no such id')]);
});

test('complete pages report popovertarget pointing at a unique HTML element without popover', () => {
  const page = `<!doctype html><html><body>
<button type="button" popovertarget="box">1</button>
<input type="button" popovertarget="box" value="2">
<button type="button" popovertarget="ok">3</button>
<button type="button" popovertarget="vue-pop">4</button>
<button type="button" popovertarget="ng-pop">5</button>
<button type="button" popovertarget="dup">6</button>
<button type="button" popovertarget="custom">7</button>
<div id="box"></div>
<div id="ok" popover></div>
<div id="vue-pop" :popover="m"></div>
<div id="ng-pop" [attr.popover]="m"></div>
<div id="dup"></div>
<div id="dup"></div>
<my-panel id="custom"></my-panel>
</body></html>`;
  const spread = `<!doctype html><html><body>
<button type="button" popovertarget="spread-pop">1</button>
<div id="spread-pop" v-bind="attrs"></div>
</body></html>`;
  const unresolvedTargets = `<!doctype html><html><body>
<button type="button" popovertarget="a&colon;b">1</button>
<button type="button" popovertarget="c&amp;colon;d">2</button>
<button type="button" popovertarget="dyn-box">3</button>
<div id="a&amp;colon;b"></div>
<div id="c&colon;d"></div>
<div id="dyn-box" [id]="other"></div>
</body></html>`;
  const fragment = '<button type="button" popovertarget="box">Open</button><div id="box"></div>';
  assert.deepEqual(checkDist({ 'a.html': page, 'spread.html': spread, 'unresolved.html': unresolvedTargets, 'frag.html': fragment }), {
    code: 1,
    lines: [
      'a.html:2  <button> targets #box in popovertarget, which has no popover attribute',
      'a.html:3  <input> targets #box in popovertarget, which has no popover attribute',
      'a.html:14  duplicate id "dup" (first on line 13)',
      ...P3,
    ],
  });
});

test('form-owned invoker buttons require type="button"', () => {
  const page = `<!doctype html><html><body>
<form id="f">
  <button popovertarget="m">1</button>
  <button commandfor="d" command="show-modal">2</button>
  <button type="submit" popovertarget="m">3</button>
  <button type="reset" commandfor="d" command="close">4</button>
  <button type="invalid" popovertarget="m">5</button>
  <button type="button" popovertarget="m">6</button>
  <button type="BUTTON" commandfor="d" command="show-modal">7</button>
  <button form="missing" popovertarget="m">8</button>
  <button form="" popovertarget="m">9</button>
  <button form popovertarget="m">10</button>
  <button form="plain" popovertarget="m">11</button>
  <button form="custom" popovertarget="m">12</button>
  <button :type="t" popovertarget="m">13</button>
  <button [attr.type]="t" popovertarget="m">14</button>
  <button [form]="x" popovertarget="m">15</button>
  <input type="button" popovertarget="m" value="16">
  <input type="submit" popovertarget="m" value="17">
  <button popovertarget="">18</button>
  <button popovertarget="   ">19</button>
  <button type popovertarget="m">20</button>
  <button :popovertarget="x">21</button>
  <button type="submit" popovertarget="m" form="f">22</button>
  <template><button popovertarget="m">23</button></template>
</form>
<button popovertarget="m">24</button>
<button form="f" popovertarget="m">25</button>
<div id="plain"></div>
<my-form id="custom"></my-form>
<div id="m" popover></div>
<dialog id="d"></dialog>
</body></html>`;
  const unresolved = `<!doctype html><html><body>
<form id="a:b"><button form="a&colon;b" popovertarget="m">1</button></form>
<form id="x&colon;y"></form>
<form id="f" [id]="dyn"></form>
<button form="f" popovertarget="m">2</button>
<button form="other" popovertarget="m">3</button>
<button form="x&amp;colon;y" popovertarget="m">4</button>
<div id="m" popover></div>
</body></html>`;
  const spread = `<form><button v-bind="attrs" popovertarget="m">1</button></form>`;
  const server = `<form><button popovertarget="m" <%= attrs %>>1</button><button popovertarget="m">2</button></form>`;
  const fragment = `<button form="f" popovertarget="m">1</button><form id="f"></form>`;
  const msg = '<button> invokes a control inside a form: add type="button"';
  assert.deepEqual(checkDist({ 'a.html': page, 'u.html': unresolved, 'sp.html': spread, 's.html': server, 'frag.html': fragment }), {
    code: 1,
    lines: [
      `a.html:3  ${msg}`,
      `a.html:4  ${msg}`,
      `a.html:5  ${msg}`,
      `a.html:6  ${msg}`,
      `a.html:7  ${msg}`,
      'a.html:20  <button> has an empty popovertarget attribute',
      'a.html:21  <button> has an empty popovertarget attribute',
      `a.html:22  ${msg}`,
      `a.html:24  ${msg}`,
      `a.html:28  ${msg}`,
      `s.html:1  ${msg}`,
      '',
      '11 problems.',
    ],
  });
});

test('radios in .tabs must share a form owner on complete pages', () => {
  // Each set has its own radio name, as two sets on one page must.
  let sets = 0;
  const row = (a, b, name = `t${++sets}`) => `<div class="tabs"><div role="radiogroup"><label><input type="radio" name="${name}" ${a}>One</label><label><input type="radio" name="${name}" ${b}>Two</label></div><section>One</section><section>Two</section></div>`;
  const page = `<!doctype html><html><body>
<form id="a"></form>
<form id="b"></form>
${row('form="a"', 'form="b"')}
${row('form="a"', '')}
<form id="wrap">${row('', 'form=""')}</form>
<form id="wrap2">${row('', 'form="b"')}</form>
<form id="same">${row('', '')}</form>
${row('form="a"', 'form="a"')}
${row('', '')}
${row('form="a"', ':form="f"')}
${row(':form="f"', 'form="a"')}
<template>${row('form="a"', 'form="b"')}</template>
</body></html>`;
  const spread = `<!doctype html><html><body>
<form id="a"></form>
${row('form="a"', 'v-bind="attrs"')}
</body></html>`;
  const refs = `<!doctype html><html><body>
<form id="a:b"></form>
${row('form="a:b"', 'form="a&colon;b"')}
${row('form="a:b"', 'form="a&amp;colon;b"')}
</body></html>`;
  const unresolvedForm = `<!doctype html><html><body>
<form id="x&colon;y"></form>
<form id="wrap">${row('', 'form="other"')}</form>
<form id="wrap2">${row('', 'form=""')}</form>
</body></html>`;
  const dynamicFormId = `<!doctype html><html><body>
<form [id]="dyn"></form>
<form id="wrap">${row('', 'form="other"')}</form>
</body></html>`;
  const unresolvedNonForm = `<!doctype html><html><body>
<div id="x&colon;y"></div>
<form id="wrap">${row('', 'form="other"')}</form>
</body></html>`;
  const unresolvedTargetMatch = `<!doctype html><html><body>
<form id="a&colon;b"></form>
<form id="wrap">${row('', 'form="a&amp;colon;b"')}</form>
</body></html>`;
  const customFormTarget = `<!doctype html><html><body>
<my-form id="custom"></my-form>
<form id="wrap">${row('', 'form="custom"')}</form>
</body></html>`;
  const unresolvedNonFormShadow = `<!doctype html><html><body>
<form id="a&colon;b">${row('', 'form="a:b"')}</form>
<div id="a:b"></div>
</body></html>`;
  const plainNonFormTarget = `<!doctype html><html><body>
<form id="wrap">${row('', 'form="plain"')}</form>
<div id="plain"></div>
</body></html>`;
  const msg = 'radios in .tabs must belong to the same form';
  assert.deepEqual(checkDist({
    'a.html': page,
    'sp.html': spread,
    'r.html': refs,
    'uf.html': unresolvedForm,
    'df.html': dynamicFormId,
    'un.html': unresolvedNonForm,
    'ut.html': unresolvedTargetMatch,
    'cf.html': customFormTarget,
    'us.html': unresolvedNonFormShadow,
    'pn.html': plainNonFormTarget,
  }), {
    code: 1,
    lines: [
      `a.html:4  ${msg}`,
      `a.html:5  ${msg}`,
      `a.html:6  ${msg}`,
      `a.html:7  ${msg}`,
      `pn.html:2  ${msg}`,
      `r.html:4  ${msg}`,
      `uf.html:4  ${msg}`,
      `un.html:3  ${msg}`,
      '',
      '8 problems.',
    ],
  });
  assert.deepEqual(checkHtml(refs), [{ line: 4, message: msg }]);
});

test('.revisions needs the two radio values on a complete page, and no form control in ins or del', () => {
  const radios = (values, name = 'view') => `<fieldset>${values.map((value) => `<label><input type="radio" name="${name}" value="${value}">${value}</label>`).join('')}</fieldset>`;
  const page = `<!doctype html><html><body>
<article class="revisions">${radios(['changes', 'revised', 'original'])}<p>Pay in <del>30</del> <ins>45</ins> days.</p></article>
<article class="revisions">${radios(['changes', 'revised'], 'view-2')}<p>Text</p></article>
<article class="revisions"><p>Text</p><div>${radios(['revised', 'original'])}</div></article>
<article class="revisions">${radios(['revised', 'original'], 'view-4')}
<p><del><input name="old"></del> <ins><select name="new"><option>1</option></select></ins></p>
<del><p><textarea name="note"></textarea> <button type="button">Fine</button></p></del>
<p><input name="kept"></p></article>
<p><del><input name="outside"></del></p>
</body></html>`;
  // A part of a page: the server can add the radios, and it gives a radio its value.
  const part = `<article class="revisions"><p>Text</p></article>
<article class="revisions"><% if draft %><p><ins><input name="x"></ins></p><% end %></article>`;
  const bound = `<!doctype html><html><body>
<article class="revisions"><fieldset><label><input type="radio" name="view" :value="view">View</label></fieldset></article>
</body></html>`;
  const submits = (tag, change) => `<${tag}> in <${change}> in .revisions still submits when the view hides it`;
  const missing = (value) => `.revisions has no radio with value="${value}" in a fieldset child`;
  assert.deepEqual(checkDist({ 'a.html': page, 'b.erb': part, 'c.html': bound }), {
    code: 1,
    lines: [
      `a.html:3  ${missing('original')}`,
      `a.html:4  ${missing('revised')}`,
      `a.html:4  ${missing('original')}`,
      `a.html:6  ${submits('input', 'del')}`,
      `a.html:6  ${submits('select', 'ins')}`,
      `a.html:7  ${submits('textarea', 'del')}`,
      `b.erb:2  ${submits('input', 'ins')}`,
      ...P7,
    ],
  });
});

test('details in ol.steps share a nonempty name, forbid aria-current="step" and scope form state parts', () => {
  const page = `<!doctype html><html><body>
<ol class="steps" role="list">
  <li><details name="flow" open><summary>Client <span data-show="invalid">Fix</span></summary><input required></details></li>
  <li data-show="incomplete"><details name="flow"><summary>Scope <output data-show="complete">Done</output></summary><input></details></li>
</ol>
<ol class="steps" role="list">
  <li><details><summary>Missing name</summary></details></li>
  <li><details name="flow"><summary>Named</summary></details></li>
</ol>
<ol class="steps" role="list">
  <li><details name="a"><summary>One</summary></details></li>
  <li><details name="b"><summary>Two</summary></details></li>
</ol>
<ol class="steps" role="list">
  <li><details name=""><summary>Blank</summary></details></li>
</ol>
<ol class="steps" role="list">
  <li aria-current="step"><details name="flow"><summary>Conflict</summary></details></li>
  <li aria-current="false"><details name="flow"><summary>Not step</summary></details></li>
</ol>
<ol class="steps" role="list">
  <li>Plain step <span data-show="invalid">No details here</span></li>
</ol>
<ol>
  <li><details name="flow"><summary><span data-show="changed">Not ol.steps</span></summary></details></li>
</ol>
</body></html>`;
  const erb = `<ol class="steps" role="list">
  <% steps.each do |s| %>
    <li <%= s.item_attrs %>><details <%= s.details_attrs %>><summary><%= s.title %> <span data-show="invalid">Fix</span></summary></details></li>
  <% end %>
</ol>
<ol class="steps" role="list">
  <% if full %><li><details name="full"><summary>Full</summary></details></li><% else %><li><details name="lite"><summary>Lite</summary></details></li><% end %>
</ol>
<ol class="steps" role="list">
  <% steps.each do |s| %><li><details><summary><%= s.title %></summary></details></li><% end %>
</ol>`;
  const bound = `<!doctype html><html><body>
<ol class="steps" role="list">
  <li :aria-current="c"><details :name="group"><summary><span data-show="unchanged">Saved</span></summary></details></li>
  <li><details name="&#102;low"><summary>Entity</summary></details></li>
  <li><details name="flow"><summary>Literal</summary></details></li>
</ol>
</body></html>`;
  assert.deepEqual(checkDist({ 'a.html': page, 'b.erb': erb, 'c.html': bound }), {
    code: 1,
    lines: [
      'a.html:7  details in ol.steps must share a nonempty name',
      'a.html:12  details in ol.steps must share a nonempty name',
      'a.html:15  details in ol.steps must share a nonempty name',
      'a.html:18  li with details in ol.steps cannot have aria-current="step"',
      'a.html:22  data-show="invalid" is not inside a form or fieldset',
      'a.html:25  data-show="changed" is not inside a form or fieldset',
      'b.erb:10  details in ol.steps must share a nonempty name',
      ...P7,
    ],
  });
});

const page = (body, head = '') => `<html><head>${head}</head><body>${body}</body></html>`;
const styled = (body, css) => page(body, `<style>${css}</style>`);
const effectless = (attribute, tag) => ({ line: 1, message: `${attribute}  has no effect on <${tag}> here` });

test('check reports a kit attribute that has no effect on its element', () => {
  for (const [sample, attribute, tag] of [
    ['<p class="card" data-size="sm">x</p>', 'data-size="sm"', 'p'],
    ['<span class="badge" data-placement="end">x</span>', 'data-placement="end"', 'span'],
    ['<div class="cluster" data-width="narrow">x</div>', 'data-width="narrow"', 'div'],
    ['<a href="#" data-size="sm">x</a>', 'data-size="sm"', 'a'],
    ['<template><style>a[data-size]{font-size:12px}</style></template><a href="/" data-size="sm">x</a>', 'data-size="sm"', 'a'],
    [page('<template><style>p[data-size]{color:red}</style></template><template><p data-size="sm">x</p></template>'), 'data-size="sm"', 'p'],
    [page('<details><summary>More</summary><p data-show="closed">Text</p></details>'), 'data-show="closed"', 'p'],
    ['<table><tbody><tr><td data-label="Name">x</td></tr></tbody></table>', 'data-label="Name"', 'td'],
    ['<style>.card[data-label] {}</style><p data-label>x</p>', 'data-label', 'p'],
  ]) assert.deepEqual(checkHtml(sample), [effectless(attribute, tag)], sample);
  const result = checkDist({ 'a.html': '<a href="#" data-size="sm">x</a>' });
  assert.equal(result.code, 1);
  assert.deepEqual(result.lines, ['a.html:1  data-size="sm"  has no effect on <a> here', ...P1]);
});

test('check accepts each attribute on an element where it has an effect', () => {
  for (const sample of [
    '<button type="button" data-size="sm">x</button>',
    '<a href="#" data-variant="secondary" data-size="sm">x</a>',
    '<style>a[data-size]{font-size:12px}</style><a href="/" data-size="sm">x</a>',
    '<details><summary><span data-show="closed">More</span></summary></details>',
    '<span class="avatar" data-size="sm">AB</span>',
    '<div popover data-placement="end">x</div>',
    '<button type="button" aria-label="x" data-tooltip="x" data-placement="end">x</button>',
    '<div class="center" data-width="narrow">x</div>',
    '<table data-size="sm"></table>',
  ]) assert.deepEqual(checkHtml(page(sample)), [], sample);
});

test('check reports a missing ancestor on a complete page, not in a fragment', () => {
  const sample = '<div class="card" data-show="open">x</div>';
  assert.deepEqual(checkHtml(page(sample)), [effectless('data-show="open"', 'div')]);
  assert.deepEqual(checkHtml(sample), []);
  assert.deepEqual(checkHtml(page(`<template>${sample}</template>`)), []);
  const cloned = '<div class="callout"><template><p data-size="sm">x</p></template></div>';
  assert.deepEqual(checkHtml(styled(cloned, '[data-size]:not(.callout *) { color: red }')), []);
  assert.deepEqual(checkHtml(page(`<details><summary>${sample}</summary></details>`)), []);
});

test('check allows for a state and for content that can come later', () => {
  for (const sample of [
    page('<p class="stack" data-skeleton="whole">x</p>'),
    page('<table data-variant="striped"></table>'),
    page('<div class="grid" data-variant="aligned"></div>'),
    styled('<div class="card"><p data-size="sm">x</p></div>', '.card:has(img) > [data-size] { color: red }'),
    styled('<p data-size="sm">x</p>', 'h2 + [data-size] { color: red }'),
  ]) assert.deepEqual(checkHtml(sample), [], sample);
});

test('check reports a value that no rule names for its element', () => {
  const link = '<a href="#" data-variant="aligned">x</a>';
  const unused = (value, tag) => [{ line: 1, message: `data-variant="${value}"  is not used on <${tag}> here` }];
  for (const [html, value, tag] of [
    [link, 'aligned', 'a'],
    ['<button type="button" data-variant="aligned">x</button>', 'aligned', 'button'],
    ['<input type="submit" data-variant="bare">', 'bare', 'input'],
    [`<div class="grid" data-variant="aligned">${link}</div>`, 'aligned', 'a'],
  ]) {
    assert.deepEqual(checkHtml(html), unused(value, tag), html);
    assert.deepEqual(checkHtml(page(html)), unused(value, tag), html);
  }
  for (const html of [
    '<div class="grid" data-variant="aligned"></div>',
    '<a href="#" data-variant="secondary">x</a>',
    '<input data-variant="bare">',
    '<input type="checkbox" data-variant="stroke">',
    // The badge is neutral without the attribute too.
    '<span class="badge" data-tone="neutral">x</span>',
    '<button type="button" aria-label="x" data-tooltip="Any text">x</button>',
    '<button type="button" aria-label="x" data-tooltip="x" data-placement="up end">x</button>',
    `<style>a[data-variant="aligned"] { color: red }</style>${link}`,
    `<style>a[data-variant] { color: red }</style>${link}`,
  ]) {
    assert.deepEqual(checkHtml(html), [], html);
    assert.deepEqual(checkHtml(page(html)), [], html);
  }
  for (const css of ['a[data-variant="aligned"] { color: red }', 'a[data-variant] { color: red }']) {
    assert.deepEqual(checkHtml(link, { css: [css] }), [], css);
  }
  // The class of a template can be .grid.
  assert.deepEqual(checkDist({ 'a.vue': '<div :class="layout" data-variant="aligned"></div>' }).lines, NONE);
});

test('the danger variant is for a button', () => {
  for (const html of ['<p data-variant="danger">x</p>', '<input data-variant="danger">', '<input type="checkbox" data-variant="danger">']) {
    assert.equal(checkHtml(html).length, 1, html);
  }
  for (const html of [
    '<button type="button" data-variant="danger">x</button>',
    '<a href="#" data-variant="danger">x</a>',
    '<label data-variant="danger">x</label>',
    '<span data-variant="danger">x</span>',
    '<input type="submit" data-variant="danger">',
  ]) assert.deepEqual(checkHtml(html), [], html);
});

test('a page rule with an id counts only for the elements that it can match', () => {
  const css = '<style>#letters a[data-variant] { color: red }</style>';
  assert.deepEqual(checkHtml(page(`${css}<div id="letters"><a href="#" data-variant="aligned">A</a></div>`)), []);
  assert.deepEqual(checkHtml(page(`${css}<p data-variant="aligned">x</p>`)), [
    { line: 1, message: 'data-variant="aligned"  has no effect on <p> here' },
  ]);
});

test('the CSS of the page and of --css counts for an attribute', () => {
  const sized = '<p class="card" data-size="sm">x</p>';
  const boxed = `<div class="stack">${sized}</div>`;
  for (const [css, sample] of [
    ['p.card[data-size="sm"] { color: red }', sized],
    ['p:not([data-size]) { color: red }', sized],
    [':is([data-size], [data-size="sm"]) { color: red }', sized],
    ['[data-size~="sm"] { color: red }', sized],
    ['[data-size="SM"  i] { color: red }', sized],
    // An operator that the reader does not compare stays possible.
    ['[data-size^="s"] { color: red }', sized],
    ['p[data-label=""] { color: red }', '<p data-label>x</p>'],
    ['[type=TEXT] > [data-size] { color: red }', '<div type="text"><p data-size="sm">x</p></div>'],
    // These attributes can change after the load.
    ['[enctype] > [data-size] { color: red }', sized],
    ['[popovertarget] > [data-size] { color: red }', sized],
    ['.x\\:y[data-size] { color: red }', sized],
    ['.stack:has(+ [data-size]) { color: red }', `<div class="stack"></div>${sized}`],
    ['.stack:has(+ [data-size]) { color: red }', `<div class="stack"></div><i v-if="visible"></i>${sized}`],
    ['.stack:has(~ [data-size]) { color: red }', `<div class="stack"></div><i></i>${sized}`],
    ['.stack:has(> [data-size]) { color: red }', boxed],
    ['.stack:has(> h2 + [data-size]) { color: red }', boxed],
    ['caption:has(+ tbody > tr[data-size]) { color: red }', '<table><caption>Test</caption><tr data-size="sm"><td>x</td></tr></table>'],
    ['[data-size]:not(:has(> b)) { color: red }', '<p data-size="sm"><i><b>x</b></i></p>'],
    ['[data-size]:not(.callout + *) { color: red }', `<div class="callout"></div><i></i>${sized}`],
    ['[data-size]:not(.callout ~ *) { color: red }', `${sized}<div class="callout"></div>`],
    ['.card { &[data-size="sm"] { color: red } }', sized],
    ['.stack { p[data-size] { color: red } }', boxed],
    ['.stack { > [data-size] { color: red } }', boxed],
    ['.stack:has([data-size]) { color: red }', boxed],
    ['.stack > h2 + [data-size] { color: red }', boxed],
    [':host([data-size]) { color: red }', sized],
    ['p:nth-child(1 of [data-size]) { color: red }', sized],
  ]) {
    assert.deepEqual(checkHtml(styled(sample, css)), [], css);
    assert.deepEqual(checkHtml(page(sample), { css: [css] }), [], css);
  }
  for (const [css, sample] of [
    ['[data-size="lg"] { color: red }', sized],
    [':is(p, [data-size]) { color: red }', sized],
    ['.callout { &[data-size="sm"] { color: red } }', sized],
    ['.callout { p[data-size] { color: red } }', sized],
    ['.callout:has([data-size]) { color: red }', boxed],
    ['.stack:has(> [data-size]) { color: red }', `<div class="stack"><div>${sized}</div></div>`],
    ['.stack:has(> h2 + [data-size]) { color: red }', `<div class="stack"><article>${sized}</article></div>`],
    ['.stack:has(+ [data-size]) { color: red }', `<div class="stack"></div><i></i>${sized}`],
    ['.stack:has(~ [data-size]) { color: red }', `${sized}<div class="stack"></div>`],
    ['.stack:has(p) > ul[data-size] { color: red }', boxed],
    ['.card:has([data-size]) { color: red }', sized],
    ['[data-size=\'lg\'] { color: red }', sized],
    ['[data-size=SM] { color: red }', sized],
    ['[data-size="LG"  i] { color: red }', sized],
    ['[data-size~="lg"] { color: red }', sized],
    [':is(*, [data-size]) { color: red }', sized],
    [':is([data-x], [data-size]) { color: red }', '<p data-x data-size="sm">x</p>'],
    ['p[data-size]:not(div[data-size] *) { color: red }', `<div data-size="sm">${sized}</div>`],
    // A swap can add a sibling, but it has the same ancestors.
    ['.callout > h2 + [data-size] { color: red }', boxed],
    ['.callout h2 ~ [data-size] { color: red }', boxed],
    ['.callout  >  [data-size] { color: red }', boxed],
    ['.callout   [data-size] { color: red }', sized],
    ['.callout:nth-child(2) [data-size] { color: red }', sized],
    ['.callout:nth-child(odd of :not([hidden])) [data-size] { color: red }', sized],
    ['[data-size]:not(.callout *) { color: red }', `<div class="callout">${sized}</div>`],
    ['[data-size]:not(:has(> b)) { color: red }', '<p data-size="sm"><b>x</b></p>'],
    ['[data-size]:not(.callout + *) { color: red }', `<div class="callout"></div>${sized}`],
    ['[data-size]:not(.callout ~ *) { color: red }', `<div class="callout"></div><i></i>${sized}`],
  ]) assert.deepEqual(checkHtml(styled(sample, css)), [effectless('data-size="sm"', 'p')], css);

  const files = { 'a.html': page(sized), 'page.css': 'p[data-size] { color: red }' };
  assert.deepEqual(run(files, (dir) => ['--css', `${dir}/page.css`, dir]).lines, NONE);
});

test('check does not guess what a template, a component or a custom element renders', () => {
  const result = checkDist({
    'a.html': '<p class="{{ c }}" data-size="sm">x</p>\n<p {{ attrs }} data-size="sm">x</p>',
    'b.jsx': '<Card data-show="open">x</Card>\n<p className={c} data-size="sm">x</p>',
    'd.html': '<style>[data-x] > [data-size] {}</style><div {{ a }}><p data-size="sm">x</p></div>',
    // A server block can put a wrapper around the table.
    'c.html': '<style>.card > [data-width] {}</style><div>{% if a %}<table data-width="narrow"></table>{% endif %}</div>',
  });
  assert.deepEqual(result.lines, NONE);
  assert.deepEqual(checkHtml(page('<my-icon data-show="open">x</my-icon>')), []);
  for (const [sample, css] of [
    // A custom element can add a class to itself.
    ['<my-card><p data-size="sm">x</p></my-card>', '.card p[data-size] { color: red }'],
    ['<my-card><p data-size="sm">x</p></my-card>', '[data-x] > [data-size] { color: red }'],
    // In quirks mode the table stays in the paragraph, in standards mode it does not.
    ['<div class="card"><p><table data-width="narrow"></table></div>', '.card > [data-width] { color: red }'],
  ]) assert.deepEqual(checkHtml(styled(sample, css)), [], sample);
});

test('check reads an omitted tag as the browser does', () => {
  for (const [sample, css] of [
    ['<p>a<div data-size="sm">b</div>', 'div[data-size]:not(p *) { color: red }'],
    ['<dl><dt>a<dd data-size="sm">b</dl>', 'dl > [data-size] { color: red }'],
    ['<dl><dd>a<dt data-size="sm">b</dl>', 'dl > [data-size] { color: red }'],
    ['<dl><dt><p>a<dd data-size="sm">b</dl>', 'dl > [data-size] { color: red }'],
    ['<select><optgroup label="First"><option>1<optgroup label="Second"><option data-size="sm">2</select>',
      'optgroup:has(+ optgroup > option[data-size]) { color: red }'],
    ['<table><caption>Test</caption><tr><td>1</td></tr><script></script><tr data-size="sm"><td>2</td></tr></table>',
      'caption:has(+ tbody > tr[data-size]) { color: red }'],
    ['<table><tr><td data-size="sm">x</table>', 'table > tbody > tr > [data-size] { color: red }'],
    ['<table><tr><td data-size="sm">x</table>', 'tbody [data-size] { color: red }'],
  ]) assert.deepEqual(checkHtml(styled(sample, css)), [], sample);
  const bare = (css) => `<html><style>${css}</style><p data-size="sm">x</p></html>`;
  assert.deepEqual(checkHtml(bare('body > [data-size] { color: red }')), []);
  assert.deepEqual(checkHtml(bare('html > [data-size], body.callout > [data-size] { color: red }')), [effectless('data-size="sm"', 'p')]);
  const css = '[data-size]:not(tbody *), tbody.callout [data-size] { color: red }';
  assert.deepEqual(checkHtml(styled('<table><tr><td data-size="sm">x</table>', css)), [effectless('data-size="sm"', 'td')]);
});

test('a more specific message about an attribute is the only one', () => {
  assert.deepEqual(checkHtml(page('<div data-show="focus">x</div>')), [
    { line: 1, message: 'data-show="focus" is not inside search' },
  ]);
  assert.deepEqual(checkHtml(page('<table data-stack role="table"></table>')), [
    { line: 1, message: 'table[data-stack] is not directly inside role="region" with tabindex, so it never stacks' },
  ]);
});

test('check accepts data-theme on any element', () => {
  assert.deepEqual(checkHtml('<html data-theme="dark"><body></body></html>'), []);
});

const placed = (fragment, body, target = 'rows') => checkHtml(fragment, { page: page(body), target });
const report = (line, message) => ({ line, message });
const pageReport = (line, message) => ({ line, message, page: true });
const unfocused = 'data-show="focus" is not inside search';
const focus = '<p data-show="focus">x</p>';

test('a fragment is read in the element that receives it', () => {
  const rows = '<tr><td data-label="A">1</td><td data-hide="stacked">2</td></tr>';
  const flat = '<table><tbody id="rows"></tbody></table>';
  const stacked = '<div role="region" aria-label="x" tabindex="0"><table role="table" data-stack><tbody id="rows"></tbody></table></div>';
  assert.deepEqual(checkHtml(rows), []);
  assert.deepEqual(placed(rows, flat), [
    report(1, 'data-label="A"  has no effect on <td> here'),
    report(1, 'data-hide="stacked"  has no effect on <td> here'),
  ]);
  assert.deepEqual(placed(rows, stacked), []);
  const menu = '<menu id="rows" popover><li>One</li></menu>';
  assert.deepEqual(placed('<li>Two</li><a href="/copy">Copy</a>', menu), [report(1, '<a> in menu[popover] is not li')]);
  // The style elements of the page and of the fragment both count.
  assert.deepEqual(placed('<p class="mine">x</p>', '<style>.mine {}</style><div id="rows"></div>'), []);
  assert.deepEqual(placed('<style>.fresh {}</style><p class="fresh">x</p>', '<div id="rows"></div>'), []);
});

test('a fragment swapped into a native template is checked in its scope', () => {
  const template = (content) => `<template id="rows">${content}</template>`;
  const fragment = `<div><button type="button" popovertarget="tip">Open</button>
<p class="made-up">x</p></div>`;
  const expected = [report(2, '.made-up')];
  assert.deepEqual(checkHtml(page(template(fragment))), expected);
  assert.deepEqual(placed(fragment, template('')), expected);
});

test('a root element with an id of the page takes the place of that element', () => {
  const table = (attributes) => `<table ${attributes} role="table" data-stack><tbody><tr><td>1</td></tr></tbody></table>`;
  const region = `<div role="region" aria-label="x" tabindex="0">${table('id="rows"')}</div>`;
  const nested = 'table[data-stack] is not directly inside role="region" with tabindex, so it never stacks';
  assert.deepEqual(placed(table('id="rows"'), region), []);
  assert.deepEqual(placed(table(''), region), [report(1, nested)]);
  // A second root takes the place of another element. The first root still goes into the target.
  const hinted = '<div id="rows"></div><search><p id="hint">x</p></search>';
  assert.deepEqual(placed(`${focus}\n<p id="hint" data-show="focus">y</p>`, hinted), [report(1, unfocused)]);
  // A root that replaces the target, or its wrapper, keeps the other roots next to it.
  assert.deepEqual(placed(`<div id="rows">a</div>\n${focus}`, '<div id="rows"></div>'), [report(2, unfocused)]);
  assert.deepEqual(placed(`<div id="rows">a</div>\n${focus}`, '<search><div id="rows"></div></search>'), []);
  assert.deepEqual(placed(`<div id="panel">${focus}</div>\n${focus}`, '<div id="panel"><div id="rows"></div></div>'), [report(1, unfocused), report(2, unfocused)]);
  assert.deepEqual(placed(`<div id="rows">${focus}</div>\n${focus}`, '<div id="rows"></div>'), [report(1, unfocused), report(2, unfocused)]);
  // A root whose old element goes with another root is still in the report.
  const card = '<div id="card"><div id="rows"><p id="hint">x</p></div></div>';
  const hint = '<p id="hint" class="oops">y</p>';
  for (const fragment of [`<div id="rows">a</div>\n${hint}`, `<div id="card">a</div>\n${hint}`]) {
    assert.deepEqual(placed(fragment, card), [report(2, '.oops')], fragment);
  }
  assert.deepEqual(placed(`<div id="rows">a</div>\n<div id="card">b</div>\n${hint}\n${focus}`, card), [report(3, '.oops'), report(4, unfocused)]);
  // The first element with the target id receives the fragment, as in a browser.
  assert.deepEqual(placed(focus, '<search><div id="rows"></div></search><div id="rows"></div>'), []);
  // A page that is only a part of a document also receives a fragment.
  assert.deepEqual(checkHtml('<div id="rows" class="oops"></div>', { page: '<div id="rows"></div>', target: 'rows' }), [report(1, '.oops')]);
});

test('only the roots with an id of the page leave the content of the target', () => {
  const invoker = '<button type="button" popovertarget="tip">?</button>';
  const gone = '<button> names #tip in popovertarget, but the page has no such id';
  const body = `<div id="rows">${invoker}</div><div id="box"><div id="tip" popover>a</div></div>`;
  assert.deepEqual(placed('<div id="box">new</div>', body), [pageReport(1, gone)]);
  // The same applies when each id is in the target: the other content stays.
  const list = `${invoker}<ul id="rows"><li id="one">1</li><li id="tip" popover>2</li></ul>`;
  assert.deepEqual(placed(`<li id="one">${focus}</li>`, list), [report(1, unfocused)]);
  // All other roots, and a fragment with no element, replace the content.
  assert.deepEqual(placed('<div id="box">new</div><p>x</p>', body), []);
  assert.deepEqual(placed('Removed', `<div id="rows"><div id="tip" popover>a</div></div>${invoker}`), [pageReport(1, gone)]);
});

test('an id of the old content is new content, not a duplicate', () => {
  const invoker = '<button type="button" popovertarget="tip">?</button>';
  const tip = '<div id="tip" popover>a</div>';
  const old = `${invoker}<div id="rows">${tip}</div>`;
  assert.deepEqual(placed(`${tip}<p>new</p>`, old), []);
  assert.deepEqual(placed(`<div>${tip}</div>`, old), []);
  // A list reload sends the rows that the list has, and new rows.
  const list = '<ul id="rows"><li id="one">1</li></ul>';
  assert.deepEqual(placed(`<li id="one">${focus}</li><li>2</li>`, list), [report(1, unfocused)]);
});

test('a fragment reports its own lines, and names the file of each other line', () => {
  const invoker = '<button type="button" popovertarget="tip">?</button>';
  const tip = '<div id="tip" popover>a</div>';
  const nested = `<div>\n${tip}</div>`;
  const long = `<p>a</p>\r\n<p>b</p>\r<p>c</p>\n`.repeat(20);
  assert.deepEqual(placed(`<p>a</p>\n<p class="made-up">b</p>`, `${long}<div id="rows"></div>`), [report(2, '.made-up')]);
  // The first id is in the page.
  assert.deepEqual(placed(nested, `${invoker}\n${tip}<div id="rows"></div>`), [report(2, 'duplicate id "tip" (first on line 2 of the page)')]);
  // The first id is in the fragment.
  assert.deepEqual(placed(nested, `${invoker}\n<div id="rows"></div>\n${tip}`), [pageReport(3, 'duplicate id "tip" (first on line 2 of the fragment)')]);
  // Both are in the fragment, or both are in the page.
  assert.deepEqual(placed(`<div>${tip}</div>\n<div>${tip}</div>`, `${invoker}<div id="rows"></div>`), [report(2, 'duplicate id "tip" (first on line 1)')]);
  assert.deepEqual(placed(invoker, `<div id="rows"></div>\n${tip}\n${tip}`), [pageReport(3, 'duplicate id "tip" (first on line 2)')]);
});

test('a fragment report omits diagnostics already reported on the page', () => {
  const invoker = (id) => `<button type="button" popovertarget="${id}">?</button>`;
  const gone = (id) => `<button> names #${id} in popovertarget, but the page has no such id`;
  const body = `<p class="made-up">x</p>${invoker('gone')}\n${invoker('tip')}\n<div id="rows"><div id="tip" popover>a</div></div>`;
  assert.deepEqual(placed('<div id="tip" popover>b</div>', body), []);
  assert.deepEqual(placed('<p>new</p>', body), [pageReport(2, gone('tip'))]);
  // A page on one line can get a second problem with the text of an old one.
  const minified = `<div id="rows"></div>${invoker('a')}<i id="a"></i><i id="a"></i>`;
  assert.deepEqual(placed('<div><b id="a"></b></div>', minified), [pageReport(1, 'duplicate id "a" (first on line 1 of the fragment)')]);
  // An old duplicate stays old when a fragment comes to hold the first id.
  const twice = `<div id="rows"></div>${invoker('a')}${'\n'.repeat(9)}<i id="a"></i>\n<i id="a"></i>`;
  assert.deepEqual(placed('<div><b id="a"></b></div>', twice), [pageReport(10, 'duplicate id "a" (first on line 1 of the fragment)')]);

  const files = { 'rows.html': '<p class="oops">x</p>', 'p.html': `<!doctype html><html><body>\n${body}</body></html>` };
  assert.deepEqual(run(files, () => ['rows.html', '--in', 'p.html#rows']), { code: 1, lines: [
    `p.html:3  ${gone('tip')}`, 'rows.html:1  .oops', ...P2,
  ] });
});

test('a fragment can expose a missing id by removing the last binding', () => {
  const body = `<button type="button" popovertarget="tip">Open</button>
<div id="rows"><div :id="name" popover></div></div>`;
  assert.deepEqual(checkHtml(page(body)), []);
  assert.deepEqual(placed('<p>new</p>', body), [
    pageReport(1, '<button> names #tip in popovertarget, but the page has no such id'),
  ]);
});

test('the page is read with its own extension, and the fragment with its own', () => {
  const at = (fragment, pageName) => run(
    { [fragment]: focus, [pageName]: page('<div id="rows"></div>') },
    () => [fragment, '--in', `${pageName}#rows`],
  ).lines;
  assert.deepEqual(at('rows.html', 'p.html'), [`rows.html:1  ${unfocused}`, ...P1]);
  assert.deepEqual(at('rows.erb', 'p.html'), NONE);
  assert.deepEqual(at('rows.html', 'p.erb'), NONE);
});

test('--in applies to each path and to standard input', () => {
  const files = { 'a.html': focus, 'b.html': `\n${focus}`, 'p.html': page('<div id="rows"></div>') };
  assert.deepEqual(run(files, () => ['a.html', 'b.html', '--in', 'p.html#rows']).lines, [
    `a.html:1  ${unfocused}`, `b.html:2  ${unfocused}`, ...P2,
  ]);
  const dir = mkdtempSync(join(tmpdir(), 'semantik-in-'));
  try {
    writeFileSync(join(dir, 'p#1.html'), page('<div id="rows"></div><search><div id="found"></div></search>'));
    const at = (target) => {
      const out = [];
      const code = checkFiles(['-', '--in', `${join(dir, 'p#1.html')}#${target}`], (line) => out.push(line), undefined, () => focus);
      return [code, ...out.join('\n').split('\n')];
    };
    assert.deepEqual(at('rows'), [1, `-:1  ${unfocused}`, ...P1]);
    assert.deepEqual(at('found'), [0, ...NONE]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('a wrong --in is a usage error', () => {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-in-'));
  const cwd = process.cwd();
  try {
    process.chdir(dir);
    writeFileSync('rows.html', '<p>x</p>');
    writeFileSync('p.html', page('<div id="rows"></div><template><p id="cloned"></p></template><p id="{{ n }}"></p>'));
    writeFileSync('full.html', page('<p>x</p>'));
    const needs = '--in needs page.html#id';
    for (const [args, reason] of [
      [['--in'], needs],
      [['--in', '--allow'], needs],
      [['--in', 'p.html'], needs],
      [['--in', 'p.html#'], needs],
      [['--in', '#rows'], needs],
      [['--in', 'p.html#rows', '--in', 'p.html#rows'], '--in may only be given once'],
      [['--in', 'none.html#rows'], 'none.html does not exist'],
      [['--in', '.#rows'], '. is a folder, not a page'],
      [['--in', 'p.html#none'], 'p.html has no element with id "none"'],
      [['--in', 'p.html#cloned'], 'p.html has no element with id "cloned"'],
      [['--in', 'p.html#{{ n }}'], 'p.html has no element with id "{{ n }}"'],
    ]) assert.deepEqual(resultOf(['rows.html', ...args]), { code: 2, stdout: '', stderr: [`semantik check: ${reason}`, USAGE] }, args.join(' '));
    const complete = 'has an html element, so it is a complete page, not a fragment';
    assert.deepEqual(resultOf(['full.html', '--in', 'p.html#rows']), {
      code: 2, stdout: '', stderr: [`semantik check: full.html ${complete}`, USAGE],
    });
    const err = [];
    assert.equal(checkFiles(['-', '--in', 'p.html#rows'], () => {}, (line) => err.push(line), () => page('<p>x</p>')), 2);
    assert.deepEqual(err, [`semantik check: stdin ${complete}\n${USAGE}`]);
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true });
  }
  const rows = page('<div id="rows"></div>');
  assert.throws(() => checkHtml('<p>x</p>', { page: rows, target: 'none' }), { message: 'the page has no element with id "none"' });
  assert.throws(() => checkHtml(page('<p>x</p>'), { page: rows, target: 'rows' }), { message: 'the fragment has an html element, so it is a complete page, not a fragment' });
  assert.throws(() => checkHtml('<p>x</p>', { page: rows }), { message: 'checkHtml needs both page and target' });
  assert.throws(() => checkHtml('<p>x</p>', { target: 'rows' }), { message: 'checkHtml needs both page and target' });
});

const tabs = (name, attributes = '', rows = 1, panel = '') => {
  const radio = `<label><input type="radio" name="${name}" ${attributes}>T</label>`;
  const row = `<div role="radiogroup">${radio}${radio}</div>`;
  return `<div class="tabs"><div>${row.repeat(rows)}</div><section>1${panel}</section><section>2</section></div>`;
};
const sharedName = (line, kind = '.tabs', other = '.tabs') => `radios in ${kind} share the name "t" with the ${other} on line ${line}, so each set changes the other`;
const forms = '<form id="a"></form><form id="b"></form>';

test('two .tabs on a complete page do not share a radio name and a form', () => {
  for (const [body, ...lines] of [
    [`${tabs('t')}\n${tabs('t')}`, 2],
    [`${tabs('t')}\n${tabs('t')}\n${tabs('t')}`, 2, 3],
    [`${tabs('t', '', 1, `\n${tabs('t')}`)}`, 2],
    [`<form>${tabs('t')}\n${tabs('t')}</form>`, 2],
    [`${forms}${tabs('t', 'form="a"')}\n${tabs('t', 'form="a"')}`, 2],
    [`<template><form>${tabs('t')}\n${tabs('t')}</form></template>`, 2],
    // The copies of a template can go into two forms.
    [`<template>${tabs('t')}\n${tabs('t')}</template>`],
    [`${tabs('t', '', 2)}`],
    [`${tabs('t', '', 1, tabs('u'))}`],
    [`${tabs('t')}\n${tabs('u')}`],
    [`${tabs('t')}\n${tabs('T')}`],
    [`<form>${tabs('t')}</form>\n${tabs('t')}`],
    [`${forms}${tabs('t', 'form="a"')}\n${tabs('t', 'form="b"')}`],
    [`${tabs('t', ':name="n"')}\n${tabs('t', ':name="n"')}`],
    [`${tabs('t', ':form="f"')}\n${tabs('t', ':form="f"')}`],
    [`<template>${tabs('t')}</template>\n${tabs('t')}`],
    [`<form><template>${tabs('t')}</template>\n${tabs('t')}</form>`],
  ]) assert.deepEqual(checkHtml(page(body)), lines.map((line) => report(line, sharedName(1))), body);
  assert.deepEqual(checkHtml(`${tabs('t')}\n${tabs('t')}`), []);
});

test('a radio name that the checker does not decode is not compared', () => {
  const pair = (first, second) => page(tabs('t').replace('name="t"', `name="${first}"`).replace('name="t"', `name="${second}"`));
  assert.deepEqual(checkHtml(pair('caf&eacute;', 'caf\u00e9')), []);
  // The text of the reference is the name of another set.
  assert.deepEqual(checkHtml(page(`${tabs('a&colon;b')}\n${tabs('a&amp;colon;b')}`)), []);
  assert.deepEqual(checkHtml(pair('caf&#233;', 'caf\u00e9')), []);
  assert.deepEqual(checkHtml(pair('cafe', 'caf\u00e9')), [report(1, 'radios in .tabs must share a nonempty name')]);
});

test('.revisions does not share a radio name and a form with another set of views', () => {
  const doc = (name, attributes = '') => `<article class="revisions"><fieldset>${['revised', 'original']
    .map((value) => `<label><input type="radio" name="${name}" value="${value}" ${attributes}>${value}</label>`).join('')}</fieldset><p>Text</p></article>`;
  for (const [body, ...messages] of [
    [`${doc('t')}\n${doc('t')}`, sharedName(1, '.revisions', '.revisions')],
    [`<form>${doc('t')}\n${doc('t')}</form>`, sharedName(1, '.revisions', '.revisions')],
    [`${forms}${doc('t', 'form="a"')}\n${doc('t', 'form="a"')}`, sharedName(1, '.revisions', '.revisions')],
    [`${tabs('t')}\n${doc('t')}`, sharedName(1, '.revisions', '.tabs')],
    [`${doc('t')}\n${tabs('t')}`, sharedName(1, '.tabs', '.revisions')],
    [`${doc('t')}\n${doc('u')}`],
    [`${tabs('t')}\n${doc('u')}`],
    [`<form>${doc('t')}</form>\n${doc('t')}`],
    [`${forms}${doc('t', 'form="a"')}\n${doc('t', 'form="b"')}`],
    [`${doc('t', ':name="n"')}\n${doc('t', ':name="n"')}`],
    [`<template>${doc('t')}</template>\n${doc('t')}`],
  ]) assert.deepEqual(checkHtml(page(body)), messages.map((message) => report(2, message)), body);
  assert.deepEqual(checkHtml(`${doc('t')}\n${doc('t')}`), []);
  // One row of radios can select a panel and a version. It is one set.
  const both = `<article class="revisions"><fieldset class="tabs"><div role="radiogroup">${['revised', 'original']
    .map((value) => `<label><input type="radio" name="t" value="${value}">${value}</label>`).join('')}</div><section>1</section><section>2</section></fieldset></article>`;
  assert.deepEqual(checkHtml(page(both)), []);
  assert.deepEqual(checkHtml(page(`${tabs('t')}\n${both}`)), [report(2, sharedName(1, '.revisions', '.tabs'))]);
  assert.deepEqual(placed(doc('t'), `${doc('t')}\n<div id="rows"></div>`), [report(1, sharedName('1 of the page', '.revisions', '.revisions'))]);
  // An old report stays old when it names a .tabs of the fragment and not the .revisions of the page.
  assert.deepEqual(placed(tabs('t'), `<div id="rows"></div>\n${doc('t')}\n${doc('t')}`),
    [pageReport(2, sharedName('1 of the fragment', '.revisions', '.tabs'))]);
});

test('a fragment with .tabs does not take the radio name of a set in the page', () => {
  const after = `${tabs('t')}\n<div id="rows"></div>`;
  const before = `<div id="rows"></div>\n${tabs('t')}`;
  assert.deepEqual(placed(tabs('t'), after), [report(1, sharedName('1 of the page'))]);
  assert.deepEqual(placed(tabs('t'), before), [pageReport(2, sharedName('1 of the fragment'))]);
  assert.deepEqual(placed(tabs('u'), after), []);
  // The old set of the target leaves with the content.
  assert.deepEqual(placed(tabs('t'), `<div id="rows">${tabs('t')}</div>`), []);
  assert.deepEqual(placed(`${tabs('t')}\n${tabs('t')}`, '<div id="rows"></div>'), [report(2, sharedName(1))]);
  // An old report stays old when the set that it names moves into the fragment.
  assert.deepEqual(placed(tabs('t'), `${before}\n${tabs('t')}`), [pageReport(2, sharedName('1 of the fragment'))]);
});

// The attributes of each element that starts on the line, for example { td: ['data-label="text"'] }.
function optionsAt(files, address, ...args) {
  const { code, lines } = run(files, () => ['--options', address, ...args]);
  assert.equal(code, 0, lines.join('\n'));
  const elements = [];
  for (const line of lines) {
    if (line.startsWith('  ')) elements.at(-1)[1].push(line.trim());
    else elements.push([line, []]);
  }
  return elements;
}
const stackedTable = (row) => page(`<div role="region" tabindex="0" aria-label="T"><table role="table" data-stack><tbody role="rowgroup">
<tr role="row" id="row">
${row}
</tr></tbody></table></div>`);

test('--options lists the attributes that an element accepts in its place', () => {
  const cell = '<td role="cell">1</td>';
  assert.deepEqual(run({ 'a.html': stackedTable(cell) }, () => ['--options', 'a.html:3']), { code: 0, lines: [
    'a.html:3  <td>',
    '  data-hide="stacked|xs|md-up|print"',
    '  data-label="text"',
    '  data-show="hover|late|early"',
    '  data-skeleton="none|whole"',
    '  data-theme="light|dark|auto"',
    '  data-tone="neutral|accent|info|success|danger"',
  ] });
  const [[, plain]] = optionsAt({ 'a.html': page(`<table><tr>\n${cell}</tr></table>`) }, 'a.html:2');
  assert.ok(plain.includes('data-hide="xs|md-up|print"'), plain.join());
  assert.ok(!plain.some((option) => option.startsWith('data-label')), plain.join());
});

test('--options depends on the other attributes of the element, not on the present value', () => {
  const variants = (html) => optionsAt({ 'a.html': page(html) }, 'a.html:1').at(-1)[1]
    .filter((option) => /^data-(?:variant|size|tooltip)/.test(option));
  const variant = 'data-variant="danger|primary|ghost|secondary"';
  assert.deepEqual(variants('<a href="#">x</a>'), [variant]);
  assert.deepEqual(variants('<a href="#" data-variant="ghost">x</a>'), ['data-size="sm|lg"', variant]);
  assert.deepEqual(variants('<a href="#" data-variant="aligned">x</a>').at(-1), variant);
  assert.deepEqual(variants('<button type="button" aria-label="x">x</button>'), ['data-size="sm|lg"', 'data-tooltip="text"', variant]);
});

test('--options names a flag, a number and each element that starts on the line', () => {
  const html = `<div role="region" tabindex="0" aria-label="T">
<table role="table"><tr role="row"></tr></table></div>`;
  const [table, row, ...rest] = optionsAt({ 'a.html': page(html) }, 'a.html:2');
  assert.deepEqual([table[0], row[0], rest], ['a.html:2  <table>', 'a.html:2  <tr>', []]);
  assert.ok(table[1].includes('data-stack') && table[1].includes('data-bars="number"'), table[1].join());
  const tip = '<button type="button" aria-label="x" data-tooltip="x">x</button>';
  assert.ok(optionsAt({ 'a.html': page(tip) }, 'a.html:1').at(-1)[1].includes('data-placement="end|up|up end"'));
});

test('the values that --options tries on one element do not stay for the next element', () => {
  const files = { 'a.html': page('<dl><div></div></dl>'), 'own.css': 'dl[data-width="mine"] > div[data-size="sm"] { color: red }' };
  const [list, item] = optionsAt(files, 'a.html:1', '--css', 'own.css').slice(-2);
  assert.ok(list[1].some((option) => /^data-width=.*\bmine\b/.test(option)), list[1].join());
  assert.ok(!item[1].some((option) => option.startsWith('data-size')), item[1].join());
});

test('--options reads standard input, a fragment in its page, and --css', () => {
  const files = { 'p.html': stackedTable(''), 'row.html': '\n<td></td>', 'own.css': 'td[data-tone="mint"] { color: green }' };
  const [[name, options]] = optionsAt(files, 'row.html:2', '--in', 'p.html#row', '--css', 'own.css');
  assert.equal(name, 'row.html:2  <td>');
  assert.ok(options.includes('data-label="text"'), options.join());
  assert.ok(options.includes('data-tone="neutral|accent|info|success|danger|mint"'), options.join());
  const out = [];
  assert.equal(checkFiles(['--options', '-:1'], (line) => out.push(line), undefined, () => '<dialog></dialog>'), 0);
  assert.equal(out[0], '-:1  <dialog>');
  assert.ok(out.includes('  data-placement="end"'), out.join());
  // Standard input is rendered HTML, so a brace is text.
  assert.equal(checkFiles(['--options', '-:2'], (line) => out.push(line), undefined, () => '<p title={>x</p>\n<dialog></dialog>'), 0);
  const err = [];
  assert.equal(checkFiles(['--options', '-:2'], undefined, (line) => err.push(line), () => '<p>x</p>'), 2);
  assert.deepEqual(err, [`semantik check: no element of stdin starts on line 2\n${USAGE}`]);
});

test('--options lists what the checker accepts and nothing else', () => {
  const vocabulary = {};
  for (const [, name, value] of readFileSync(new URL('../dist/alloy.css', import.meta.url), 'utf8').matchAll(/\[(data-[\w-]+)~?=([\w-]+)\]/g)) {
    (vocabulary[name] ??= new Set()).add(value);
  }
  for (const sample of [
    '<p @>x</p>', '<a href="#" @>x</a>', '<input @>', '<input type="submit" @>', '<span class="badge" @>x</span>',
    '<div class="grid" @></div>', '<dl class="stats" @></dl>', '<main class="center" @></main>', '<form><small @>x</small></form>',
    '<details><summary><span @>x</span></summary></details>', '<table><tr><td @>x</td></tr></table>', '<table @></table>',
  ]) {
    const options = optionsAt({ 'a.html': page(sample.replace(' @', '')) }, 'a.html:1').at(-1)[1];
    for (const [name, values] of Object.entries(vocabulary)) {
      const listed = options.find((option) => option.startsWith(`${name}="`))?.slice(name.length + 2, -1).split('|') ?? [];
      for (const value of values) {
        const problems = checkHtml(page(sample.replace('@', `${name}="${value}"`)));
        assert.equal(listed.includes(value), !problems.length, `${sample} ${name}="${value}"`);
      }
    }
  }
});

test('a wrong --options is a usage error', () => {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-options-'));
  const cwd = process.cwd();
  try {
    process.chdir(dir);
    writeFileSync('a.html', page('<p\nclass="card">x</p>'));
    const needs = '--options needs file:line';
    for (const [args, reason] of [
      [['--options'], needs],
      [['--options', '--css'], needs],
      [['--options', 'a.html'], needs],
      [['--options', 'a.html:0'], needs],
      [['--options', 'a.html:1x'], needs],
      [['--options', 'a.html:1', '--options', 'a.html:1'], '--options may only be given once'],
      [['--options', 'a.html:1', 'a.html'], 'cannot combine --options with paths'],
      [['--options', 'none.html:1'], 'none.html does not exist'],
      [['--options', '.:1'], '. is a folder, not a page'],
      [['--options', 'a.html:2'], 'no element of a.html starts on line 2'],
      [['--options', 'a.html:12'], 'no element of a.html starts on line 12'],
      [['--options', 'a.html:1', '--in', 'a.html#none'], 'a.html has an html element, so it is a complete page, not a fragment'],
    ]) assert.deepEqual(resultOf(args), { code: 2, stdout: '', stderr: [`semantik check: ${reason}`, USAGE] }, args.join(' '));
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true });
  }
});
