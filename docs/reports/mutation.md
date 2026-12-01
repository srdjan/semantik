# Mutation report for the checker

Stryker mutates `bin/check.mjs` and `bin/vocabulary.mjs`. The test runner is `node --test test/check.test.mjs`. The command is `npm run test:mutation`.

## Result

The status of U4 is **closed**. Each surviving mutant has a recorded reason. No test on macOS can kill the 18 survivors in `bin/check.mjs`, as the next sections show.

| File | Mutants | Killed | Timeout | Survived | Score |
| --- | --- | --- | --- | --- | --- |
| `bin/vocabulary.mjs` | 259 | 238 | 21 | 0 | 100.00 |
| `bin/check.mjs` | 893 | 751 | 126 | 16 | 98.21 |
| All files | 1152 | 989 | 147 | 16 | 98.61 |

This table is the full run after U4. U4 added 2 hints to `bin/vocabulary.mjs` and changed the type pattern `TYPED` and `typesOf` in `bin/check.mjs`. The run took 26 minutes 55 seconds at a load average of 38 on 18 CPUs, and gave 147 timeouts. After U3 the run gave 28. So this run can hide survivors.

15 of the 16 survivors are recorded below. The 16th, `bin/check.mjs:338:26`, is a new equivalent mutant. The recorded survivors at `bin/check.mjs:39:19` and `bin/check.mjs:103:19` did not show, probably because they timed out. The count of 18 includes them.

A second run with 4 workers mutated only the lines that U4 changed: `bin/check.mjs` lines 38 and 94, and `bin/vocabulary.mjs` lines 68 and 93. It killed all 23 mutants, with no timeout: `npx stryker run --concurrency 4 --mutate "bin/check.mjs:38-38,bin/check.mjs:94-94,bin/vocabulary.mjs:68-68,bin/vocabulary.mjs:93-93"`.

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

- `bin/check.mjs:39:19`, Regex: the mutant changes `\\[\s\S]` to `\\[\S\S]`. An escaped space then becomes two single tokens. The tokens join into the same text, so the output is the same.
- `bin/check.mjs:47:19`, EqualityOperator: at `i == text.length`, `c` is undefined. The tested separators then return false, and `/[\s>+~]/.test(undefined)` tests the text "undefined".
- `bin/check.mjs:67:17`, ArrayDeclaration: the extra selector "Stryker was here" has no dot and no bracket. It adds no class and no attribute.
- `bin/check.mjs:103:19`, EqualityOperator: at `i == compound.length`, `c` is undefined and no branch matches.
- `bin/check.mjs:155:42`, ArrayDeclaration: the code reads `children` of the root only when the parent is a `header`. The root is never a `header`.
- `bin/check.mjs:162:12`, EqualityOperator: `lineAt` always gets the index of a `<` or of the first character of an attribute name. That character is never a newline.
- `bin/check.mjs:166:29`, StringLiteral: with `indexOf("")` the first pass sets `hasText` of the root and skips one character that is not `<`. Nothing reads `hasText` of the root.
- `bin/check.mjs:172:18`, EqualityOperator: the search for `-->` starts at index 4 or later. The result is -1 or at least 4, never 0.
- `bin/check.mjs:185:18`, EqualityOperator: the search for `>` starts after `</` and a name letter. The result is -1 or at least 3, never 0.
- `bin/check.mjs:214:10`, EqualityOperator: at `i == text.length` no name matches and `i` grows once. The end of the file follows, so no later element sees the changed `selfClosing`.
- `bin/check.mjs:230:38`, EqualityOperator: the search for the closing quote starts at `i + 1`. The result is -1 or at least 1, never 0.
- `bin/check.mjs:231:11`, EqualityOperator: this is the same search as line 228. The result is never 0.
- `bin/check.mjs:235:14`, EqualityOperator: the extra pass at `end == text.length` changes no depth. The end of the file follows, so the value and the position are the same.
- `bin/check.mjs:239:20`, MethodExpression: a braced value always starts with `{`. No rule compares such a value with a plain text, so the exact text never matters.
- `bin/check.mjs:239:34`, ArithmeticOperator: the value loses its last two characters. For `{}` the value is empty. No rule compares a braced value or an empty value with a matching text.
- `bin/check.mjs:306:45`, Regex: `split(/\s/)` gives empty strings for repeated spaces, and `filter(Boolean)` removes them. The list of class names is the same.
- `bin/check.mjs:338:26`, StringLiteral: the mutant replaces `'material-icons'` in the list of icon font classes with an empty string. Since U4, `dist/alloy.css` has `.material-icons` selectors. The checker always reads that file, so the class is known in any case. A class name is never empty.

## Remaining survivors

One survivor is not equivalent, but no test on macOS can kill it.

- `bin/check.mjs:375:25` (357:25 before U11c), MethodExpression: the mutant removes `.sort()` from `readdirSync(path).sort()`. On APFS, `readdirSync` already returns sorted names. On ext4, `readdir` returns names in hash order, so the test "each markup extension is checked, and a text file is not" probably kills the mutant there. This is not measured, because no Linux runtime is available on the development machine. The publish workflow runs the tests on Linux.

## U11c: checker fixes

U11c changed `bin/check.mjs` for the findings K1 to K5 and K7 to K9 of `docs/reports/verification.md`. A run on the changed lines gave 139 mutants: 136 killed, 2 timeouts and 1 survivor, a score of 99.28. The command is `npx stryker run --concurrency 4 --mutate` with the changed line ranges of `bin/check.mjs`. The run took 1 minute 56 seconds.

The survivor is the `.sort()` mutant, now at `bin/check.mjs:375:25`. It is the same mutant as in the section above, and the same reason applies.

The first run of U11c left 6 survivors. The list gives the outcome for each.

- `:not` test in `scanCompound`, StringLiteral: killed by the test "the element types of a selector are all kept, and a :has() argument has its own".
- `if (!vocab.types.has(name))`, ConditionalExpression: killed by the same test, which reads two selectors of one attribute.
- `tagName`, ConditionalExpression and MethodExpression: these two mutants were equivalent, because a lowercase name is the same when it keeps its case. The code now uses the pattern `COMPONENT`, and the mutants are gone. The test "a JSX component keeps its case, so it is not a void or raw text element" kills the mutants of the pattern. A second run found that removing `^` survived. The tag `dIv` kills it.
- `element.raw` in `parse`, MethodExpression: killed by the test "page CSS comes from the style elements of the tree", which puts a rule-like text outside the style element.
- `?? []` in `checkValue`, ArrayDeclaration: an extra type that no tag has changes nothing, so the mutant was equivalent. The code now reads `vocab.types.get(name)?.has(...)`, and the mutant is gone.

## Run time

A full run of 1116 mutants took 7 minutes 5 seconds with 8 workers: `npx stryker run --concurrency 8`. Other work on the machine gave a load average of 14 to 28 on 18 CPUs. The U4 run of 1152 mutants with 8 workers took 26 minutes 55 seconds at a load average of 38.

An earlier run with the default 17 workers on the same loaded machine gave 184 timeouts. Stryker counts a timeout as a kill, so that run hid survivors. If the timeout count is far above 27, run again with fewer workers.

The first full run of 1137 mutants took 3 minutes 39 seconds with 17 workers. The run on `bin/vocabulary.mjs` alone (226 mutants) took 29 seconds. The initial test run takes about 2.6 seconds. The slowest test takes 115 ms.
