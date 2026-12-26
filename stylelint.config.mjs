// The rules of https://moderncss.ai/ that a linter can check. The browser floor in
// README.md decides the exceptions.
export default {
  extends: ['stylelint-config-modern'],
  customSyntax: 'postcss-scss',
  rules: {
    // overflow-inline and overflow-block need Chrome 135 and Safari 26.
    'property-layout-mappings': ['flow-relative', { ignoreProperties: ['overflow-x', 'overflow-y'] }],
  },
};
