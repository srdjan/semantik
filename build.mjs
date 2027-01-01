// scss/ -> dist/: the kit and each theme, readable and minified.
// dist/alloy.css and docs/reference.md -> llms.txt: the short reference for an AI tool.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { compile } from 'sass';
import { loadKit, prepareVocabulary } from './bin/rules.mjs';
import { BOOLEAN, FREE_TEXT, PERMITTED_LISTS } from './bin/vocabulary.mjs';

const files = {
  alloy: 'scss/alloy.scss',
  contract: 'scss/contract.scss',
  'themes/dark': 'scss/themes/dark.scss',
  'themes/midnight': 'scss/themes/midnight.scss',
  'themes/palette': 'scss/themes/palette.scss',
  'themes/compact': 'scss/themes/compact.scss',
  'themes/round': 'scss/themes/round.scss',
};

const check = process.argv.includes('--check');
function write(path, output) {
  if (!check) writeFileSync(path, output);
  else if (!existsSync(path) || readFileSync(path, 'utf8') !== output) {
    console.error(`${path} is not the output of the build. Run npm run build.`);
    process.exitCode = 1;
  }
}

if (!check) mkdirSync('dist/themes', { recursive: true });
for (const [name, entry] of Object.entries(files)) {
  for (const style of ['expanded', 'compressed']) {
    const { css } = compile(entry, { style, loadPaths: ['scss'] });
    if (name === 'alloy') loadKit(css);
    write(`dist/${name}${style === 'compressed' ? '.min' : ''}.css`, css + '\n');
  }
}
write('llms.txt', shortReference(readFileSync('docs/reference.md', 'utf8')));

if (!check) console.log('built dist/ and llms.txt');

// The names that the checker reads from the kit, then the first paragraph and the first sample
// of each section of the reference.
function shortReference(reference) {
  const { kit } = prepareVocabulary([], []);
  const code = (names) => names.map((name) => `\`${name}\``).join(', ');
  const hosts = (types) => types.has('*') ? 'any element' : code([...types].sort());
  // One line for the names that go on the same elements.
  const lines = (names, line) => [...Map.groupBy(names.keys(), (name) => hosts(names.get(name)))]
    .map(([on, group]) => `- ${line(on, code(group))}`);

  // The classes of the icon fonts are for older pages.
  const classes = new Map([...kit.classes].filter(([name]) => !name.startsWith('material-'))
    .map(([name, types]) => [`.${name}`, types]).sort());
  const attributes = [...kit.types].sort().flatMap(([name, types]) => {
    if (FREE_TEXT.includes(name)) return `- \`${name}\`, with your text, on ${hosts(types)}`;
    if (BOOLEAN.includes(name)) return `- \`${name}\`, without a value, on ${hosts(types)}`;
    const values = kit.values.get(name);
    if (!values) return `- \`${name}\`, with a number, on ${hosts(types)}`;
    // The first value of a list is the one with fewer elements.
    for (const list of PERMITTED_LISTS[name] ?? []) values.set(list, values.get(list.split(' ')[0]));
    return lines(values, (on, group) => `\`${name}\` on ${on}: ${group}`);
  });
  const sections = reference.split(/^(?=##)/m).slice(1).flatMap((section) => {
    const [heading, paragraph] = section.trim().split('\n\n');
    const sample = /^```[\s\S]*?^```$/m.exec(section)?.[0];
    return paragraph ? [heading, paragraph, sample ?? ''] : [];
  }).filter(Boolean).map((text) => text.replaceAll('](#', '](docs/reference.md#'));

  return [
    '# semantik',
    `> One stylesheet for HTML that a server renders. The elements carry the look, and each part works
> with scripts off. The classes and the data attributes below are the full vocabulary.`,
    'This file is the short form of the [reference](docs/reference.md). `npm run build` writes it.',
    `After each change of a page, run the checker and correct each problem that it reports. In a clone, run
\`node bin/cli.mjs check page.html\`. With an installed package, run \`npx @srdjan/semantik check page.html\`.
To see what the element on line 12 accepts, use \`check --options page.html:12\`.`,
    '## Classes',
    lines(classes, (on, group) => `On ${on}: ${group}`).join('\n'),
    '## Data attributes',
    `Some of these names need a class or a parent. The samples below show it, and the checker reports a name
that has no effect on its element.`,
    attributes.join('\n'),
    ...sections,
  ].join('\n\n') + '\n';
}
