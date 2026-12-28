// scss/ -> dist/: the kit and each theme, readable and minified.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { compile } from 'sass';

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
if (!check) mkdirSync('dist/themes', { recursive: true });
for (const [name, entry] of Object.entries(files)) {
  for (const style of ['expanded', 'compressed']) {
    const { css } = compile(entry, { style, loadPaths: ['scss'] });
    const path = `dist/${name}${style === 'compressed' ? '.min' : ''}.css`;
    const output = css + '\n';
    if (!check) writeFileSync(path, output);
    else if (!existsSync(path) || readFileSync(path, 'utf8') !== output) {
      console.error(`${path} differs from the Sass build. Run npm run build.`);
      process.exitCode = 1;
    }
  }
}

if (!check) console.log('built dist/');
