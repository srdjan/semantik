#!/usr/bin/env node
// alloy-check: lists every class, data attribute and markup pattern in your
// pages that Alloy CSS does not allow, so a made-up one (an AI's or your own
// typo) can't slip through.
//
//   npx alloy-check [paths...] [--css your.css ...] [--allow name,name]
//
// Paths are files or folders (default: the current folder). The kit's
// vocabulary comes from dist/alloy.css, so it grows with the kit. --css adds
// the classes and data values your own stylesheets define. --allow names
// classes to skip, such as an icon font's. A value written with template
// syntax (class="{{ x }}", <%= %>, {% %}) is skipped, since only the server
// knows what it becomes. Exits 1 when it finds a problem. A warning does not
// change the exit code.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOLEAN, FREE_TEXT, HINTS, PERMITTED_LISTS } from './vocabulary.mjs';

const MARKUP = new Set(['.html', '.htm', '.erb', '.php', '.twig', '.jinja', '.j2', '.njk', '.hbs', '.liquid', '.vue', '.svelte', '.jsx', '.tsx', '.astro', '.heex', '.templ']);
const SKIP_DIRS = new Set(['node_modules', 'vendor', 'dist', 'build']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title']);
// A start tag of one of these closes an open element of the same name.
const IMPLIED_END = new Set(['li', 'td', 'th', 'tr', 'p', 'option', 'dt', 'dd']);

const TEMPLATE = /\{\{|\{%|<%|\$\{|@\{|\{#/;
// A class name starts with a letter, _ or -, so .5rem isn't one.
const CLASS = /\.(-?(?:[_a-zA-Z]|\\.)(?:\\.|[\w-])*)/g;
const STRINGS = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;
const ATTRIBUTE_SELECTORS = /\[(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\]"'])*\]/g;
const DATA_ATTRIBUTE = /^\s*(data-[\w-]+)\s*(?:([~|^$*]?)=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/i;
const SELECTOR_ARGUMENTS = /:(?:is|where|has|not)$/;
const LEADING_IS = /^:(?:is|where)\(([^()]*)\)/;
const TYPE_NAME = /^[a-zA-Z][\w-]*/;
// A type name, alone or with attribute selectors: a, a[data-variant].
const TYPED = /^([a-zA-Z][\w-]*)(?:\[[^\]]*\])*$/;
const CSS_TOKEN = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\\[\s\S]|[\s\S]/g;

// Splits on a separator outside parentheses, brackets, strings and escapes.
function splitTop(text, isSeparator) {
  const parts = [];
  let depth = 0;
  let start = 0;
  let quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') i++;
    else if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (depth === 0 && isSeparator(c)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

// The selectors of a stylesheet: the text before each "{". Declarations end
// at ";" or "}", and at-rule preludes (@layer, @media) are not selectors.
function selectorsIn(css) {
  const found = [];
  let text = '';
  let parens = 0;
  for (const [token] of css.matchAll(CSS_TOKEN)) {
    if (token.startsWith('/*')) continue;
    if (token === '{') {
      found.push(text.trim());
      text = '';
      continue;
    }
    if (token === '}' || (token === ';' && parens <= 0)) {
      text = '';
      continue;
    }
    if (token === '(') parens++;
    else if (token === ')') parens--;
    text += token;
  }
  return found.filter((selector) => selector && !selector.startsWith('@'));
}

// The element types a compound selector allows: its leading type name, or the
// type names of a leading :is() or :where() whose arguments are each a type
// name with no more than attribute selectors. Anything else allows any
// element ('*').
function typesOf(compound) {
  const args = LEADING_IS.exec(compound)?.[1].split(',').map((arg) => arg.trim());
  if (args) return args.every((arg) => TYPED.test(arg)) ? args.map((arg) => TYPED.exec(arg)[1].toLowerCase()) : ['*'];
  return [TYPE_NAME.exec(compound)?.[0].toLowerCase() ?? '*'];
}

function scanCompound(compound, vocab) {
  const types = typesOf(compound);
  let depth = 0;
  let open = 0;
  let quote = '';
  for (let i = 0; i < compound.length; i++) {
    const c = compound[i];
    if (c === '\\') i++;
    else if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') {
      if (depth++ === 0) open = i;
    } else if ((c === ')' || c === ']') && --depth === 0) {
      const inner = compound.slice(open + 1, i);
      if (c === ']') addAttribute(inner, types, vocab);
      else if (SELECTOR_ARGUMENTS.test(compound.slice(0, open))) scanList(inner, vocab);
    }
  }
}

function scanList(list, vocab) {
  for (const selector of splitTop(list, (c) => c === ',')) {
    for (const compound of splitTop(selector, (c) => /[\s>+~]/.test(c))) scanCompound(compound, vocab);
  }
}

function addAttribute(text, types, vocab) {
  const match = DATA_ATTRIBUTE.exec(text);
  if (!match) return;
  const [, rawName, op, double, single, bare] = match;
  const name = rawName.toLowerCase();
  vocab.names.add(name);
  const value = double ?? single ?? bare;
  if (op !== '' && op !== '~') return;
  if (!vocab.values.has(name)) vocab.values.set(name, new Map());
  const byValue = vocab.values.get(name);
  if (!byValue.has(value)) byValue.set(value, new Set());
  for (const type of types) byValue.get(value).add(type);
}

const newVocabulary = () => ({ classes: new Set(), names: new Set(), values: new Map() });

// Reads a stylesheet into a vocabulary: its classes, its data attribute names,
// and each data value with the element types that carry it. Sass writes
// attribute values without quotes, so both forms count.
function readCss(css, vocab) {
  for (const selector of selectorsIn(css)) {
    scanList(selector, vocab);
    const plain = selector.replace(ATTRIBUTE_SELECTORS, '').replace(STRINGS, '');
    for (const [, name] of plain.matchAll(CLASS)) vocab.classes.add(name.replace(/\\(.)/g, '$1'));
  }
}

// The HTML tree, as far as the markup rules need it. Start tags carry their
// attributes and line; raw-text elements keep no content.
function parse(text) {
  const root = { parent: null, children: [] };
  const elements = [];
  let current = root;
  let position = 0;
  let line = 1;
  let counted = 0;
  const lineAt = (index) => {
    for (; counted < index; counted++) if (text[counted] === '\n') line++;
    return line;
  };
  const tagStart = /<(\/?)([a-zA-Z][\w:.-]*)/y;
  for (let i = text.indexOf('<'); i >= 0; i = text.indexOf('<', position)) {
    if (text.slice(position, i).trim()) current.hasText = true;
    tagStart.lastIndex = i;
    const start = tagStart.exec(text);
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4);
      position = end < 0 ? text.length : end + 3;
    } else if (!start) {
      current.hasText = true;
      position = i + 1;
    } else if (start[1]) {
      const tag = start[2].toLowerCase();
      for (let open = current; open.parent; open = open.parent) {
        if (open.tag === tag) {
          current = open.parent;
          break;
        }
      }
      const end = text.indexOf('>', tagStart.lastIndex);
      position = end < 0 ? text.length : end + 1;
    } else {
      const tag = start[2].toLowerCase();
      const elementLine = lineAt(i);
      const { attrs, end, selfClosing } = readAttributes(text, tagStart.lastIndex, lineAt);
      if (IMPLIED_END.has(tag) && current.tag === tag) current = current.parent;
      const element = { tag, attrs, line: elementLine, parent: current, children: [], hasText: false };
      current.children.push(element);
      elements.push(element);
      position = end;
      if (selfClosing || VOID.has(tag)) continue;
      if (RAW_TEXT.has(tag)) {
        const close = new RegExp(`</${tag}[^>]*>`, 'ig');
        close.lastIndex = position;
        position = close.exec(text) ? close.lastIndex : text.length;
      } else current = element;
    }
  }
  return elements;
}

// Attributes in double, single or no quotes, or a {braced} expression (JSX
// and Svelte), up to the ">" that ends the tag.
function readAttributes(text, from, lineAt) {
  const attrs = [];
  const name = /[^\s"'<>\/=]+/y;
  const equals = /\s*=\s*/y;
  const bare = /[^\s>]*/y;
  let i = from;
  while (i < text.length && text[i] !== '>') {
    name.lastIndex = i;
    const found = name.exec(text);
    if (!found) {
      i++;
      continue;
    }
    const attr = { name: found[0].toLowerCase(), value: null, expr: false, line: lineAt(i) };
    attrs.push(attr);
    i = name.lastIndex;
    equals.lastIndex = i;
    if (!equals.exec(text)) continue;
    i = equals.lastIndex;
    const quote = text[i];
    if (quote === '"' || quote === "'") {
      const end = text.indexOf(quote, i + 1);
      attr.value = text.slice(i + 1, end < 0 ? text.length : end);
      i = end < 0 ? text.length : end + 1;
    } else if (quote === '{') {
      let depth = 0;
      let end = i;
      for (; end < text.length; end++) {
        if (text[end] === '{') depth++;
        else if (text[end] === '}' && --depth === 0) break;
      }
      attr.value = text.slice(i, end + 1);
      attr.expr = true;
      i = end + 1;
    } else {
      bare.lastIndex = i;
      attr.value = bare.exec(text)[0];
      i = bare.lastIndex;
    }
  }
  return { attrs, end: i + 1, selfClosing: text[i - 1] === '/' };
}

const attrOf = (element, name) => element.attrs.find((attr) => attr.name === name);
const below = (element) => element.children.flatMap((child) => [child, ...below(child)]);
function ancestor(element, tag) {
  for (let up = element.parent; up; up = up.parent) if (up.tag === tag) return up;
  return undefined;
}

function checkValue(name, value, tag, kit, page) {
  if (FREE_TEXT.includes(name)) return undefined;
  if (BOOLEAN.includes(name)) return value ? `${name}="${value}"  takes no value` : undefined;
  const known = kit.values.get(name);
  if (!known || page.values.get(name)?.has(value) || PERMITTED_LISTS[name]?.includes(value)) return undefined;
  const types = known.get(value);
  if (!types) return `${name}="${value}"  is not in the vocabulary`;
  return types.has('*') || types.has(tag) ? undefined : `${name}="${value}"  is not used on <${tag}>`;
}

// What the markup rules say about one element.
function markupRules(element, report) {
  const { tag } = element;
  if (attrOf(element, 'data-tooltip') && !attrOf(element, 'aria-label')) report(element.line, `<${tag}> has data-tooltip but no aria-label`);
  if (element.parent.tag === 'menu' && attrOf(element.parent, 'popover') && !['li', 'script', 'template'].includes(tag)) {
    report(element.line, `<${tag}> in menu[popover] is not li`);
  }
  if (tag === 'table' && attrOf(element, 'data-stack') && attrOf(element, 'role')?.value !== 'table') {
    report(element.line, 'table[data-stack] has no role="table"');
  }
  const stacked = tag === 'td' && ancestor(element, 'table');
  if (stacked && attrOf(stacked, 'data-stack') && (element.hasText || element.children.length)
    && !attrOf(element, 'data-label') && attrOf(element, 'data-hide')?.value !== 'stacked'
    && !below(element).some((inner) => inner.tag === 'details' && attrOf(inner, 'data-fold'))) {
    report(element.line, 'warning: td in table[data-stack] has no data-label, data-hide="stacked" or details[data-fold]');
  }
  if (attrOf(element, 'aria-busy')?.value === 'true' && !attrOf(element, 'inert') && below(element).some((inner) => attrOf(inner, 'data-skeleton'))) {
    report(element.line, 'aria-busy="true" region has data-skeleton children but no inert');
  }
  const closeButton = tag === 'button' && element.parent.tag === 'header' && element.parent.children[element.parent.children.indexOf(element) + 1]?.tag === 'search';
  if (attrOf(element, 'data-show')?.value === 'focus' && !ancestor(element, 'search') && !closeButton) {
    report(element.line, 'data-show="focus" is not inside search or a button directly before it');
  }
}

function problemsIn(text, kit) {
  const found = [];
  const report = (line, message) => found.push({ line, message });
  // A page's own <style> block counts as defined, for that page.
  const page = newVocabulary();
  for (const [, css] of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) readCss(css, page);
  const kitNames = [...kit.names].sort((a, b) => b.length - a.length);
  const seen = new Set();
  for (const element of parse(text)) {
    for (const attr of element.attrs) {
      const { name, value, line } = attr;
      const plain = value !== null && !attr.expr && !TEMPLATE.test(value);
      if ((name === 'class' || name === 'classname') && plain) {
        for (const className of value.split(/\s+/).filter(Boolean)) {
          if (kit.classes.has(className) || page.classes.has(className) || allowed.has(className) || seen.has(`${line} ${className}`)) continue;
          seen.add(`${line} ${className}`);
          const hint = HINTS.find(([pattern]) => pattern.test(className))?.[1];
          report(line, hint ? `.${className}  2.0: ${hint}` : `.${className}`);
        }
      } else if (name === 'style' && plain) {
        for (const declaration of splitTop(value, (c) => c === ';')) {
          const property = declaration.split(':')[0].trim();
          if (!property.startsWith('--')) report(line, `style sets ${property}, not a custom property`);
        }
      } else if (kit.names.has(name)) {
        if (value === null || plain) {
          const message = checkValue(name, value ?? '', element.tag, kit, page);
          if (message) report(line, message);
        }
      } else {
        const kitName = kitNames.find((candidate) => name.startsWith(candidate));
        if (kitName) report(line, `${name} starts with the kit attribute ${kitName}`);
      }
    }
    markupRules(element, report);
  }
  return found.sort((a, b) => a.line - b.line);
}

const args = process.argv.slice(2);
const paths = [];
const sheets = [join(dirname(fileURLToPath(import.meta.url)), '../dist/alloy.css')];
// Google's Material icon font, which the docs and example.html load for
// icons: its classes come from the font's own stylesheet, so they count as
// known. Without this, the kit's own example failed its first check.
const allowed = new Set(['material-icons', 'material-icons-outlined', 'material-icons-round', 'material-icons-sharp', 'material-icons-two-tone',
  'material-symbols-outlined', 'material-symbols-rounded', 'material-symbols-sharp']);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--css') sheets.push(args[++i]);
  else if (args[i] === '--allow') args[++i].split(',').forEach((name) => allowed.add(name.trim()));
  else if (args[i] === '--help' || args[i] === '-h') {
    console.log('usage: alloy-check [paths...] [--css your.css ...] [--allow name,name]');
    process.exit(0);
  } else paths.push(args[i]);
}
if (!paths.length) paths.push('.');

const kit = newVocabulary();
for (const sheet of sheets) readCss(readFileSync(sheet, 'utf8'), kit);
for (const name of [...FREE_TEXT, ...BOOLEAN, ...Object.keys(PERMITTED_LISTS)]) kit.names.add(name);

function* files(path) {
  if (statSync(path).isDirectory()) {
    // Sorted, so the output order is the same on every file system.
    for (const entry of readdirSync(path).sort()) {
      if (!SKIP_DIRS.has(entry) && !entry.startsWith('.')) yield* files(join(path, entry));
    }
  } else if (MARKUP.has(extname(path))) yield path;
}

let problems = 0;
let warnings = 0;
for (const path of paths) {
  for (const file of files(path)) {
    for (const { line, message } of problemsIn(readFileSync(file, 'utf8'), kit)) {
      console.log(`${file}:${line}  ${message}`);
      if (message.startsWith('warning:')) warnings++;
      else problems++;
    }
  }
}

if (problems + warnings) {
  console.log(`\n${problems} problem${problems === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}. Pass --css for your own stylesheet, or --allow for other classes.`);
  process.exit(problems ? 1 : 0);
}
console.log('No problems found.');
