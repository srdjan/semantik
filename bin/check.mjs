// semantic check: lists every class, data attribute and markup pattern in your
// pages that Alloy CSS does not allow, so a made-up one (an AI's or your own
// typo) can't slip through.
//
//   semantic check [paths...] [--css your.css ...] [--allow name,name]
//
// Paths are files or folders (default: the current folder). The kit's
// vocabulary comes from dist/alloy.css, so it grows with the kit. --css adds
// the classes and data values your own stylesheets define. --allow names
// classes to skip, such as an icon font's. A value written with template
// syntax (class="{{ x }}", <%= %>, <?= ?>, {expr}) is skipped, since only the
// server knows what it becomes. A path that does not exist, or an option
// without its value, exits 2. A problem exits 1.

import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOLEAN, FREE_TEXT, HINTS, PERMITTED_LISTS } from './vocabulary.mjs';

const MARKUP = new Set(['.html', '.htm', '.erb', '.php', '.twig', '.jinja', '.j2', '.njk', '.hbs', '.liquid', '.vue', '.svelte', '.jsx', '.tsx', '.astro', '.heex', '.templ']);
const FRAMEWORK_TEMPLATES = new Set(['.vue', '.svelte']);
const SKIP_DIRS = new Set(['node_modules', 'vendor', 'dist', 'build']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title']);
// A start tag of one of these closes an open element of the same name.
const IMPLIED_END = new Set(['li', 'p', 'option', 'dt', 'dd']);
const TABLE_CELLS = new Set(['td', 'th']);
const TABLE_BOUNDARIES = new Set(['table', 'tbody', 'thead', 'tfoot', 'template']);

const TEMPLATE = /\{|<[%?]/;
const REFERENCE = /&#(x[\da-f]+|\d+);?|&([a-z][a-z\d]*);/gi;
// Named references need a semicolon. The checker supports only these names.
const NAMED_REFERENCES = new Map([
  ['amp', '&'], ['AMP', '&'], ['apos', "'"], ['gt', '>'], ['GT', '>'], ['lt', '<'], ['LT', '<'],
  ['quot', '"'], ['QUOT', '"'], ['nbsp', '\u00a0'], ['NonBreakingSpace', '\u00a0'], ['Tab', '\t'], ['NewLine', '\n'],
]);
const WINDOWS_1252 = new TextDecoder('windows-1252');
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

// Only the subject of :is(), :where() or :not() shares the outer type.
// A relative selector in :has() describes a different element.
function scanCompound(compound, vocab, inherited) {
  const own = typesOf(compound);
  const types = !inherited || inherited.includes('*') ? own
    : own.includes('*') ? inherited : own.filter((type) => inherited.includes(type));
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
      else if (SELECTOR_ARGUMENTS.test(compound.slice(0, open))) scanList(inner, vocab, compound.slice(0, open).endsWith(':has') ? undefined : types);
    }
  }
}

function scanList(list, vocab, inherited) {
  for (const selector of splitTop(list, (c) => c === ',')) {
    const parts = splitTop(selector, (c) => /[\s>+~]/.test(c));
    parts.forEach((part, i) => scanCompound(part, vocab, i === parts.length - 1 ? inherited : undefined));
  }
}

function addAttribute(text, types, vocab) {
  const match = DATA_ATTRIBUTE.exec(text);
  if (!match) return;
  const [, rawName, op, double, single, bare] = match;
  const name = rawName.toLowerCase();
  if (!vocab.types.has(name)) vocab.types.set(name, new Set());
  for (const type of types) vocab.types.get(name).add(type);
  const value = double ?? single ?? bare;
  if (op !== '' && op !== '~') return;
  if (!vocab.values.has(name)) vocab.values.set(name, new Map());
  const byValue = vocab.values.get(name);
  if (!byValue.has(value)) byValue.set(value, new Set());
  for (const type of types) byValue.get(value).add(type);
}

const newVocabulary = () => ({ classes: new Set(), types: new Map(), values: new Map() });

// Reads a stylesheet into a vocabulary: its classes, its data attribute names
// with the element types of their selectors, and each data value with the
// element types that carry it. Sass writes
// attribute values without quotes, so both forms count.
function readCss(css, vocab) {
  for (const selector of selectorsIn(css)) {
    scanList(selector, vocab);
    const plain = selector.replace(ATTRIBUTE_SELECTORS, '').replace(STRINGS, '');
    for (const [, name] of plain.matchAll(CLASS)) vocab.classes.add(name.replace(/\\(.)/g, '$1'));
  }
}

// A tag name that starts with a capital and has a lowercase letter, such as
// Link, is a component and keeps its case. HTML names are read as lowercase.
const COMPONENT = /^[A-Z].*[a-z]/;

function impliedParent(current, tag) {
  if (tag === 'li' && current.tag === 'p') current = current.parent;
  if (IMPLIED_END.has(tag) && current.tag === tag) return current.parent;
  if (!TABLE_CELLS.has(tag) && tag !== 'tr') return current;

  // A new cell closes either kind of cell. A new row closes the old row
  // and its cells. Stop at the nearest row group, table, or template.
  for (let open = current; open.parent && !TABLE_BOUNDARIES.has(open.tag); open = open.parent) {
    if (open.tag === 'tr') return tag === 'tr' ? open.parent : current;
    if (tag !== 'tr' && TABLE_CELLS.has(open.tag)) return open.parent;
  }
  return current;
}

// The HTML tree, as far as the markup rules need it. Start tags carry their
// attributes and line; a raw-text element keeps its text as raw.
function parse(text, extension) {
  const nativeTemplates = !FRAMEWORK_TEMPLATES.has(extension);
  const html = extension === '.html' || extension === '.htm';
  const tagName = (name) => !html && COMPONENT.test(name) ? name : name.toLowerCase();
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
    tagStart.lastIndex = i;
    const start = tagStart.exec(text);
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4);
      position = end < 0 ? text.length : end + 3;
    } else if (!start) {
      position = i + 1;
    } else if (start[1]) {
      const tag = tagName(start[2]);
      for (let open = current; open.parent; open = open.parent) {
        if (open.tag === tag) {
          current = open.parent;
          break;
        }
      }
      const end = text.indexOf('>', tagStart.lastIndex);
      position = end < 0 ? text.length : end + 1;
    } else {
      const tag = tagName(start[2]);
      const elementLine = lineAt(i);
      const { attrs, end, selfClosing } = readAttributes(text, tagStart.lastIndex, lineAt);
      current = impliedParent(current, tag);
      const scope = nativeTemplates && current.tag === 'template' ? current : current.scope;
      const element = { tag, attrs, line: elementLine, parent: current, children: [], scope };
      current.children.push(element);
      elements.push(element);
      position = end;
      if (selfClosing || VOID.has(tag)) continue;
      if (RAW_TEXT.has(tag)) {
        const close = new RegExp(`</${tag}(?=[\\t\\n\\f\\r />])[^>]*>`, 'ig');
        close.lastIndex = position;
        const closing = close.exec(text);
        element.raw = text.slice(position, closing ? closing.index : text.length);
        position = closing ? close.lastIndex : text.length;
      } else current = element;
    }
  }
  return elements;
}

function decodeAttribute(value) {
  return value.replace(REFERENCE, (reference, number, name) => {
    if (name) return NAMED_REFERENCES.get(name) ?? reference;
    const code = /^x/i.test(number) ? parseInt(number.slice(1), 16) : Number(number);
    if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return '\ufffd';
    if (code >= 0x80 && code <= 0x9f) return WINDOWS_1252.decode(Uint8Array.of(code));
    return String.fromCodePoint(code);
  });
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
    const attr = { name: found[0].toLowerCase(), value: null, line: lineAt(i) };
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
      i = end + 1;
    } else {
      bare.lastIndex = i;
      attr.value = bare.exec(text)[0];
      i = bare.lastIndex;
    }
    attr.dynamic = TEMPLATE.test(attr.value);
    if (!attr.dynamic) attr.value = decodeAttribute(attr.value);
  }
  return { attrs, end: i + 1, selfClosing: text[i - 1] === '/' };
}

const attrOf = (element, name) => element.attrs.find((attr) => attr.name === name);
function someBelow(element, matches) {
  return element.children.some((child) =>
    child.scope === element.scope && (matches(child) || someBelow(child, matches)));
}
function ancestor(element, tag) {
  for (let up = element.parent; up && up.scope === element.scope; up = up.parent) if (up.tag === tag) return up;
  return undefined;
}

function checkValue(name, value, tag, kit, page) {
  if (FREE_TEXT.includes(name) || BOOLEAN.includes(name)) {
    const styled = [kit, page].some((vocab) => vocab.types.get(name)?.has('*') || vocab.types.get(name)?.has(tag));
    if (!styled) return `${name}  is not used on <${tag}>`;
    return BOOLEAN.includes(name) && value ? `${name}="${value}"  takes no value` : undefined;
  }
  const known = kit.values.get(name);
  if (!known) return undefined;
  const parts = PERMITTED_LISTS[name]?.includes(value) ? value.split(' ') : [value];
  const extra = page.values.get(name);
  const typesByPart = parts.map((part) => [known.get(part), extra?.get(part)].filter(Boolean));
  if (typesByPart.some((sets) => !sets.length)) return `${name}="${value}"  is not in the vocabulary`;
  const styled = typesByPart.every((sets) => sets.some((types) => types.has('*') || types.has(tag)));
  return styled ? undefined : `${name}="${value}"  is not used on <${tag}>`;
}

// What the markup rules say about one element.
function markupRules(element, report, byId) {
  const { tag } = element;
  if (attrOf(element, 'data-tooltip') && !attrOf(element, ':aria-label') && !attrOf(element, 'v-bind:aria-label')) {
    const label = attrOf(element, 'aria-label');
    if (!label) report(element.line, `<${tag}> has data-tooltip but no aria-label`);
    else if (!label.value?.trim()) report(element.line, `<${tag}> has data-tooltip but aria-label is blank`);
  }
  if (element.parent.tag === 'menu' && attrOf(element.parent, 'popover') && !['li', 'script', 'template'].includes(tag)) {
    report(element.line, `<${tag}> in menu[popover] is not li`);
  }
  if (tag === 'table' && attrOf(element, 'data-stack') && attrOf(element, 'role')?.value !== 'table') {
    report(element.line, 'table[data-stack] has no role="table"');
  }
  if (attrOf(element, 'aria-busy')?.value === 'true' && !attrOf(element, 'inert') && someBelow(element, (inner) => attrOf(inner, 'data-skeleton'))) {
    report(element.line, 'aria-busy="true" region has data-skeleton children but no inert');
  }
  const target = attrOf(element, 'popovertarget');
  const popover = target?.value != null && !target.dynamic ? byId.get(target.value) : undefined;
  const status = popover && ['status', 'alert'].includes(attrOf(popover, 'role')?.value);
  const action = attrOf(element, 'popovertargetaction')?.value;
  if (['button', 'input'].includes(tag) && popover && attrOf(popover, 'popover')?.value === 'manual' && status && !['show', 'hide'].includes(action)) {
    let inside = false;
    for (let up = element.parent; up; up = up.parent) inside ||= up === popover;
    if (!inside) report(element.line, `<${tag}> toggles the status popover #${target.value}: add popovertargetaction="show"`);
  }
  if (['td', 'th'].includes(tag) && attrOf(element, 'data-hide')?.value === 'stacked' && someBelow(element, (inner) => ['button', 'a'].includes(inner.tag))) {
    report(element.line, `${tag}[data-hide="stacked"] hides a button or link when the table stacks`);
  }
  const closeButton = tag === 'button' && element.parent.tag === 'header' && element.parent.children[element.parent.children.indexOf(element) + 1]?.tag === 'search';
  if (attrOf(element, 'data-show')?.value === 'focus' && !ancestor(element, 'search') && !closeButton) {
    report(element.line, 'data-show="focus" is not inside search or a button directly before it');
  }
}

function problemsIn(text, kit, kitNames, extension) {
  const found = [];
  const report = (line, message) => found.push({ line, message });
  const elements = parse(text, extension);
  const scopes = new Map();
  for (const element of elements) {
    if (!scopes.has(element.scope)) scopes.set(element.scope, { page: newVocabulary(), byId: new Map() });
    const { page, byId } = scopes.get(element.scope);
    const id = attrOf(element, 'id');
    if (id?.value && !id.dynamic && !byId.has(id.value)) byId.set(id.value, element);
    if (element.tag === 'style' && element.raw) readCss(element.raw, page);
  }
  const seen = new Set();
  for (const element of elements) {
    const { page, byId } = scopes.get(element.scope);
    for (const attr of element.attrs) {
      const { name, value, line, dynamic } = attr;
      const plain = value !== null && !dynamic;
      if ((name === 'class' || name === 'classname') && plain) {
        for (const className of value.split(/[\t\n\f\r ]+/).filter(Boolean)) {
          if (kit.classes.has(className) || page.classes.has(className) || seen.has(`${line} ${className}`)) continue;
          seen.add(`${line} ${className}`);
          const hint = HINTS.find(([pattern]) => pattern.test(className))?.[1];
          report(line, hint ? `.${className}  semantic: ${hint}` : `.${className}`);
        }
      } else if (name === 'style' && plain) {
        const css = value.replace(CSS_TOKEN, (token) => token.startsWith('/*') ? ' ' : token);
        for (const declaration of splitTop(css, (c) => c === ';')) {
          const property = declaration.split(':')[0].trim();
          if (!property.startsWith('--')) report(line, `style sets ${property}, not a custom property`);
        }
      } else if (name.startsWith('data-')) {
        const kitName = kitNames.find((candidate) => name.startsWith(candidate));
        if (kitName && kitName !== name) {
          report(line, `${name} starts with the kit attribute ${kitName}`);
        } else if (kit.types.has(name) && (value === null || plain)) {
          const message = checkValue(name, value ?? '', element.tag, kit, page);
          if (message) report(line, message);
        }
      }
    }
    markupRules(element, report, byId);
  }
  return found.sort((a, b) => a.line - b.line);
}

// A file that the command names is checked whatever its extension. A folder
// walk checks the markup extensions only.
function* files(path, named, unresolved) {
  const info = named ? statSync(path) : lstatSync(path);
  if (info.isSymbolicLink()) {
    if (!existsSync(path)) return unresolved(path);
    if (statSync(path).isDirectory()) return;
  }
  if (info.isDirectory()) {
    // Sorted, so the output order is the same on every file system.
    for (const entry of readdirSync(path).sort()) {
      if (!SKIP_DIRS.has(entry) && !entry.startsWith('.')) yield* files(join(path, entry), false, unresolved);
    }
  } else if (named || MARKUP.has(extname(path).toLowerCase())) yield path;
}

// The bundled sheet is shared. Each invocation gets its own page extensions.
let bundled;
export function check(args, print = console.log, error = console.error) {
  const paths = [];
  const sheets = [join(dirname(fileURLToPath(import.meta.url)), '../dist/alloy.css')];
  // Google's Material icon font, which the docs and example.html load for
  // icons: its classes come from the font's own stylesheet, so they count as
  // known. Without this, the kit's own example failed its first check.
  const allowed = ['material-icons', 'material-icons-outlined', 'material-icons-round', 'material-icons-sharp', 'material-icons-two-tone',
    'material-symbols-outlined', 'material-symbols-rounded', 'material-symbols-sharp'];
  const USAGE = 'usage: semantic check [paths...] [--css your.css ...] [--allow name,name]';
  // A usage error goes to stderr with exit code 2, so a problem (exit code 1) stays distinct.
  function fail(reason) {
    error(`semantic check: ${reason}\n${USAGE}`);
    return 2;
  }
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (flag === '--css' || flag === '--allow') {
      const value = args[++i];
      if (!value || value.startsWith('--') || value === '-h') return fail(flag === '--css' ? '--css needs a file' : '--allow needs a list of class names');
      if (flag === '--css') sheets.push(value);
      else for (const name of value.split(',')) allowed.push(name.trim());
    } else if (flag === '--help' || flag === '-h') {
      print(USAGE);
      return 0;
    } else paths.push(flag);
  }
  if (!paths.length) paths.push('.');
  for (const path of [...sheets, ...paths]) if (!existsSync(path)) return fail(`${path} does not exist`);
  for (const sheet of sheets) if (statSync(sheet).isDirectory()) return fail(`${sheet} is a folder, not a stylesheet`);

  const [kitSheet, ...extraSheets] = sheets;
  if (!bundled) {
    const base = newVocabulary();
    readCss(readFileSync(kitSheet, 'utf8'), base);
    bundled = base;
  }
  const kit = structuredClone(bundled);
  for (const name of allowed) kit.classes.add(name);
  const kitNames = [...kit.types.keys()].sort((a, b) => b.length - a.length);
  for (const sheet of extraSheets) readCss(readFileSync(sheet, 'utf8'), kit);

  let problems = 0;
  let incomplete = false;
  function unresolved(path) {
    incomplete = true;
    error(`semantic check: cannot resolve ${path}`);
  }
  for (const path of paths) {
    for (const file of files(path, true, unresolved)) {
      const extension = extname(file).toLowerCase();
      for (const { line, message } of problemsIn(readFileSync(file, 'utf8'), kit, kitNames, extension)) {
        print(`${file}:${line}  ${message}`);
        problems++;
      }
    }
  }

  if (problems) {
    print(`\n${problems} problem${problems === 1 ? '' : 's'}. Pass --css for your own stylesheet, or --allow for other classes.`);
  } else if (!incomplete) print('No problems found.');
  return incomplete ? 2 : problems ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = check(process.argv.slice(2));
