// Scratch config: mutate the CLI with its own tests. Not committed (demos/ is gitignored).
export default {
  testRunner: 'command',
  commandRunner: { command: 'node --test test/cli.test.mjs' },
  coverageAnalysis: 'off',
  mutate: ['bin/cli.mjs'],
  reporters: ['clear-text', 'progress'],
  concurrency: 4,
};
