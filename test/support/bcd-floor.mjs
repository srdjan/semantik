// Prints the first supporting version per browser for the plan's "confirm" rows
// (plan section 5.6), from @mdn/browser-compat-data.
import bcd from '@mdn/browser-compat-data' with { type: 'json' };

const features = {
  'anchor-name': 'css.properties.anchor-name',
  'position-area': 'css.properties.position-area',
  'position-area: block-end': 'css.properties.position-area.block-end',
  'position-try-fallbacks': 'css.properties.position-try-fallbacks',
  'content alt text': 'css.properties.content.alt_text',
  '@layer': 'css.at-rules.layer',
  ':has()': 'css.selectors.has',
  '<search>': 'html.elements.search',
  '<meter>': 'html.elements.meter',
  'appearance: meter': 'css.properties.appearance.meter',
  '::-webkit-meter-bar': 'css.selectors.-webkit-meter-bar',
  '::-webkit-meter-optimum-value': 'css.selectors.-webkit-meter-optimum-value',
  '::-moz-meter-bar': 'css.selectors.-moz-meter-bar',
};
const browsers = ['chrome', 'edge', 'firefox', 'safari'];

const version = (entry) => {
  const first = [entry].flat().find((s) => !s.prefix && !s.alternative_name && !s.flags && !s.partial_implementation);
  if (!first || first.version_added === false) return 'no';
  return first.version_removed ? `${first.version_added}-${first.version_removed}` : String(first.version_added);
};

console.log(`| Feature | ${browsers.join(' | ')} |`);
console.log(`| --- |${' --- |'.repeat(browsers.length)}`);
for (const [label, path] of Object.entries(features)) {
  const support = path.split('.').reduce((node, key) => node[key], bcd).__compat.support;
  console.log(`| ${label} | ${browsers.map((b) => version(support[b])).join(' | ')} |`);
}
