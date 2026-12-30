// Mutation testing for the checker: npm run test:mutation
export default {
  testRunner: 'command',
  commandRunner: { command: 'node --test test/check.test.mjs' },
  coverageAnalysis: 'off',
  mutate: ['bin/check.mjs', 'bin/rules.mjs', 'bin/selectors.mjs', 'bin/vocabulary.mjs'],
  reporters: ['clear-text', 'progress', 'html'],
};
