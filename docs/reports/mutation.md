# Mutation report for the checker

Stryker mutates `bin/check.mjs` and `bin/vocabulary.mjs`. The test runner is `node --test test/check.test.mjs`. The command is `npm run test:mutation`.

## Result

The status of U2 is **closed**. Each surviving mutant has a recorded reason. No test on macOS can kill the 17 survivors in `bin/check.mjs`, as the next sections show.

| File | Mutants | Killed | Timeout | Survived | Score |
| --- | --- | --- | --- | --- | --- |
| `bin/vocabulary.mjs` | 253 | 253 | 0 | 0 | 100.00 |
| `bin/check.mjs` | 890 | 845 | 28 | 17 | 98.09 |
| All files | 1143 | 1098 | 28 | 17 | 98.51 |

This table is the run after U3. U3 added 11 hints to `bin/vocabulary.mjs` and did not change `bin/check.mjs`. The U2 run had 846 kills and 27 timeouts in `bin/check.mjs`. Machine load probably turned one kill into a timeout.

Stryker counts a timeout as a kill. A timeout occurs when a mutant makes the checker loop forever, or when machine load slows the test run.

## How the 143 earlier survivors ended

The first full run left 143 survivors in `bin/check.mjs`. This list gives the outcome for each.

- 114 survivors are now killed by new tests in `test/check.test.mjs`.
- 13 survivors are gone because the code that held them was dead or redundant, and the code is deleted.
- 16 survivors are equivalent mutants. The next section lists them.

## Code changes that removed survivors

Each change keeps the behavior of the checker the same. All earlier tests pass without a change.

- `SKIP_DIRS` no longer lists `.git` and `.next`. The walk skips each folder that starts with a dot. A test still proves it.
- The `.blade.php` clause in `files` is deleted. The extension `.php` already covers it.
- `CSS_TOKEN` loses the alternatives `[(){};]` and `[^\\"'/(){};]+`. The last alternative `[\s\S]` already matches each of these characters, one at a time. A run on 490 KB of CSS took 0.05 seconds.
- `addAttribute` no longer tests `value === undefined`. The value is undefined only when `op` is undefined, and the next test returns in that case.
- The root of the tree is `{ parent: null, children: [] }`. The code never reads `tag`, `attrs` or `hasText` of the root.
- The tests `name.startsWith('data-')` in `problemsIn` are deleted. Each name in `kit.names` starts with `data-`, and a kit name is a prefix of a name only when that name starts with `data-`.

## Equivalent mutants

No input can change the output of the checker under these mutants.

- `bin/check.mjs:38:19`, Regex: the mutant changes `\\[\s\S]` to `\\[\S\S]`. An escaped space then becomes two single tokens. The tokens join into the same text, so the output is the same.
- `bin/check.mjs:46:19`, EqualityOperator: at `i == text.length`, `c` is undefined. The tested separators then return false, and `/[\s>+~]/.test(undefined)` tests the text "undefined".
- `bin/check.mjs:66:17`, ArrayDeclaration: the extra selector "Stryker was here" has no dot and no bracket. It adds no class and no attribute.
- `bin/check.mjs:101:19`, EqualityOperator: at `i == compound.length`, `c` is undefined and no branch matches.
- `bin/check.mjs:153:42`, ArrayDeclaration: the code reads `children` of the root only when the parent is a `header`. The root is never a `header`.
- `bin/check.mjs:160:12`, EqualityOperator: `lineAt` always gets the index of a `<` or of the first character of an attribute name. That character is never a newline.
- `bin/check.mjs:164:29`, StringLiteral: with `indexOf("")` the first pass sets `hasText` of the root and skips one character that is not `<`. Nothing reads `hasText` of the root.
- `bin/check.mjs:170:18`, EqualityOperator: the search for `-->` starts at index 4 or later. The result is -1 or at least 4, never 0.
- `bin/check.mjs:183:18`, EqualityOperator: the search for `>` starts after `</` and a name letter. The result is -1 or at least 3, never 0.
- `bin/check.mjs:212:10`, EqualityOperator: at `i == text.length` no name matches and `i` grows once. The end of the file follows, so no later element sees the changed `selfClosing`.
- `bin/check.mjs:228:38`, EqualityOperator: the search for the closing quote starts at `i + 1`. The result is -1 or at least 1, never 0.
- `bin/check.mjs:229:11`, EqualityOperator: this is the same search as line 228. The result is never 0.
- `bin/check.mjs:233:14`, EqualityOperator: the extra pass at `end == text.length` changes no depth. The end of the file follows, so the value and the position are the same.
- `bin/check.mjs:237:20`, MethodExpression: a braced value always starts with `{`. No rule compares such a value with a plain text, so the exact text never matters.
- `bin/check.mjs:237:34`, ArithmeticOperator: the value loses its last two characters. For `{}` the value is empty. No rule compares a braced value or an empty value with a matching text.
- `bin/check.mjs:304:45`, Regex: `split(/\s/)` gives empty strings for repeated spaces, and `filter(Boolean)` removes them. The list of class names is the same.

## Remaining survivors

One survivor is not equivalent, but no test on macOS can kill it.

- `bin/check.mjs:355:25`, MethodExpression: the mutant removes `.sort()` from `readdirSync(path).sort()`. On APFS, `readdirSync` already returns sorted names. On ext4, `readdir` returns names in hash order, so the test "each markup extension is checked, and a text file is not" probably kills the mutant there. This is not measured, because no Linux runtime is available on the development machine. The publish workflow runs the tests on Linux.

## Run time

The last full run of 1116 mutants took 7 minutes 5 seconds with 8 workers: `npx stryker run --concurrency 8`. Other work on the machine gave a load average of 14 to 28 on 18 CPUs.

An earlier run with the default 17 workers on the same loaded machine gave 184 timeouts. Stryker counts a timeout as a kill, so that run hid survivors. If the timeout count is far above 27, run again with fewer workers.

The first full run of 1137 mutants took 3 minutes 39 seconds with 17 workers. The run on `bin/vocabulary.mjs` alone (226 mutants) took 29 seconds. The initial test run takes about 2.6 seconds. The slowest test takes 115 ms.
