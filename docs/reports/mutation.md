# Mutation report for the checker

Stryker mutates `bin/check.mjs` and `bin/vocabulary.mjs`. The test runner is `node --test test/check.test.mjs`. The command is `npm run test:mutation`. The section "UX audit: the U1 rules and the CLI" also covers `bin/cli.mjs`.

## Result

The status of U11g is **closed**. Each surviving mutant has a recorded reason. No test on macOS can kill the 18 survivors in `bin/check.mjs`, as the next sections show.

| File | Mutants | Killed | Timeout | Survived | Score |
| --- | --- | --- | --- | --- | --- |
| `bin/vocabulary.mjs` | 268 | 268 | 0 | 0 | 100.00 |
| `bin/check.mjs` | 877 | 831 | 28 | 18 | 97.95 |
| All files | 1145 | 1099 | 28 | 18 | 98.43 |

This table is the second full run of U11g: `npx stryker run --concurrency 4 --timeoutMS 30000`. 17 survivors are equivalent mutants. The 18th is the `.sort()` mutant of the section "Remaining survivors". The section "U11g: full runs after the U11 fixes" gives the details.

The full run after U4 gave 1152 mutants: 989 killed, 147 timeouts and 16 survivors, a score of 98.61. The high timeout count hid 2 recorded survivors. A second run with 4 workers mutated only the lines that U4 changed and killed all 23 mutants, with no timeout: `npx stryker run --concurrency 4 --mutate "bin/check.mjs:38-38,bin/check.mjs:94-94,bin/vocabulary.mjs:68-68,bin/vocabulary.mjs:93-93"`.

Stryker counts a timeout as a kill. A timeout occurs when a mutant makes the checker loop forever, or when machine load slows the test run.

## How the 143 earlier survivors ended

The first full run left 143 survivors in `bin/check.mjs`. This list gives the outcome for each.

- 114 survivors are now killed by new tests in `test/check.test.mjs`.
- 13 survivors are gone because the code that held them was dead or redundant, and the code is deleted.
- 16 survivors were equivalent mutants. The section "Equivalent mutants" lists them, with the changes of later units.

## Code changes that removed survivors

Each change keeps the behavior of the checker the same. All earlier tests pass without a change.

- `SKIP_DIRS` no longer lists `.git` and `.next`. The walk skips each folder that starts with a dot. A test still proves it.
- The `.blade.php` clause in `files` is deleted. The extension `.php` already covers it.
- `CSS_TOKEN` loses the alternatives `[(){};]` and `[^\\"'/(){};]+`. The last alternative `[\s\S]` already matches each of these characters, one at a time. A run on 490 KB of CSS took 0.05 seconds.
- `addAttribute` no longer tests `value === undefined`. The value is undefined only when `op` is undefined, and the next test returns in that case.
- The root of the tree is `{ parent: null, children: [] }`. The code never reads `tag`, `attrs` or `hasText` of the root.
- The tests `name.startsWith('data-')` in `problemsIn` are deleted. Each name in `kit.names` starts with `data-`, and a kit name is a prefix of a name only when that name starts with `data-`.
- U11g deleted the loop that added the names of `FREE_TEXT`, `BOOLEAN` and `PERMITTED_LISTS` to `kit.names`. These are 5 names, and `dist/alloy.css` has a selector for each. The checker always reads that file.
- U11g deleted the attribute field `expr`, which marked a braced value. A braced value starts with `{`, so `TEMPLATE` already matches it.

## Equivalent mutants

No input can change the output of the checker under these mutants. The positions are those of the second U11g run.

- `bin/check.mjs:39:19`, Regex: the mutant changes `\\[\s\S]` to `\\[\S\S]`. An escaped space then becomes two single tokens. The tokens join into the same text, so the output is the same.
- `bin/check.mjs:47:19`, EqualityOperator: at `i == text.length`, `c` is undefined. The tested separators then return false, and `/[\s>+~]/.test(undefined)` tests the text "undefined".
- `bin/check.mjs:67:17`, ArrayDeclaration: the extra selector "Stryker was here" has no dot and no bracket. It adds no class and no attribute.
- `bin/check.mjs:105:19`, EqualityOperator: at `i == compound.length`, `c` is undefined and no branch matches.
- `bin/check.mjs:165:42`, ArrayDeclaration: the code reads `children` of the root only when the parent is a `header`. The root is never a `header`.
- `bin/check.mjs:172:12`, EqualityOperator: `lineAt` always gets the index of a `<` or of the first character of an attribute name. That character is never a newline.
- `bin/check.mjs:176:29`, StringLiteral: with `indexOf("")` the first pass starts at index 0. If that character is not `<`, the pass skips it. If it is `<`, the pass reads the same tag as the original.
- `bin/check.mjs:181:18`, EqualityOperator: the search for `-->` starts at index 4 or later. The result is -1 or at least 4, never 0.
- `bin/check.mjs:193:18`, EqualityOperator: the search for `>` starts after `</` and a name letter. The result is -1 or at least 3, never 0.
- `bin/check.mjs:193:42`, ArithmeticOperator: after an end tag, the next search for `<` starts at `end - 1`, not at `end + 1`. The character at `end` is `>`. If the character at `end - 1` is `<`, then `<>` is not a tag, and the search goes on from `end`. So the next tag is the same.
- `bin/check.mjs:224:10`, EqualityOperator: at `i == text.length` no name matches and `i` grows once. The end of the file follows, so no later element sees the changed `selfClosing`.
- `bin/check.mjs:240:38`, EqualityOperator: the search for the closing quote starts at `i + 1`. The result is -1 or at least 1, never 0.
- `bin/check.mjs:241:11`, EqualityOperator: this is the same search as line 240. The result is never 0.
- `bin/check.mjs:245:14`, EqualityOperator: the extra pass at `end == text.length` changes no depth. The end of the file follows, so the value and the position are the same.
- `bin/check.mjs:249:20`, MethodExpression: the value of a braced attribute becomes the full text of the file. That text holds the `{` of the value, so `TEMPLATE` matches it, as it matches the braced value. The markup rules compare a value only with `table`, `true` or `focus`, and a text with `{` never equals these.
- `bin/check.mjs:314:45`, Regex: `split(/\s/)` gives empty strings for repeated spaces, and `filter(Boolean)` removes them. The list of class names is the same.
- `bin/check.mjs:346:26`, StringLiteral: the mutant replaces `'material-icons'` in the list of icon font classes with an empty string. Since U4, `dist/alloy.css` has `.material-icons` selectors. The checker always reads that file, so the class is known in any case. A class name is never empty.

## Remaining survivors

One survivor is not equivalent, but no test on macOS can kill it.

- `bin/check.mjs:373:25` (357:25 before U11c, 375:25 before U11g), MethodExpression: the mutant removes `.sort()` from `readdirSync(path).sort()`. On APFS, `readdirSync` already returns sorted names. On ext4, `readdir` returns names in hash order, so the test "each markup extension is checked, and a text file is not" probably kills the mutant there. This is not measured, because no Linux runtime is available on the development machine. The publish workflow runs the tests on Linux.

## U11c: checker fixes

U11c changed `bin/check.mjs` for the findings K1 to K5 and K7 to K9 of `docs/reports/verification.md`. A run on the changed lines gave 139 mutants: 136 killed, 2 timeouts and 1 survivor, a score of 99.28. The command is `npx stryker run --concurrency 4 --mutate` with the changed line ranges of `bin/check.mjs`. The run took 1 minute 56 seconds.

The survivor is the `.sort()` mutant, then at `bin/check.mjs:375:25`. It is the same mutant as in the section above, and the same reason applies.

The first run of U11c left 6 survivors. The list gives the outcome for each.

- `:not` test in `scanCompound`, StringLiteral: killed by the test "the element types of a selector are all kept, and a :has() argument has its own".
- `if (!vocab.types.has(name))`, ConditionalExpression: killed by the same test, which reads two selectors of one attribute.
- `tagName`, ConditionalExpression and MethodExpression: these two mutants were equivalent, because a lowercase name is the same when it keeps its case. The code now uses the pattern `COMPONENT`, and the mutants are gone. The test "a JSX component keeps its case, so it is not a void or raw text element" kills the mutants of the pattern. A second run found that removing `^` survived. The tag `dIv` kills it.
- `element.raw` in `parse`, MethodExpression: killed by the test "page CSS comes from the style elements of the tree", which puts a rule-like text outside the style element.
- `?? []` in `checkValue`, ArrayDeclaration: an extra type that no tag has changes nothing, so the mutant was equivalent. The code now reads `vocab.types.get(name)?.has(...)`, and the mutant is gone.

## U11g: full runs after the U11 fixes

U11g ran the full mutation test twice after the fixes of U11a to U11f (decision 6A of the U10 report).

The first run used 8 workers and took 32 minutes 50 seconds. The load average was 4 at the start and 17 at the end, on 18 CPUs. The run gave 259 timeouts, 132 of them in `bin/vocabulary.mjs`, and 26 survivors. The timeouts hid the recorded survivor at `bin/check.mjs:314:45`.

17 of the 26 survivors had a recorded reason. 9 were new. This list gives the outcome for each new survivor, at its position in the first run, and for one recorded survivor.

- `bin/check.mjs:39:19`, two Regex mutants: `\\[^\s\S]` and `\\[\s\s]` break the escape token. The test "escaped names like .w-1\/2 still match" now reads the class `content-['']` from the selector `.content-\[\'\'\]`, and it kills both.
- `bin/check.mjs:181:42`, ArithmeticOperator: with `end - 3`, the parser goes on 3 characters before the `-->`. In `<menu popover><!--<b-->`, it then reads `<b` as a child of the menu. The test "comments, doctypes and stray end tags do not change the tree" kills it.
- `bin/check.mjs:192:32`, StringLiteral: with `indexOf("")`, an end tag ends after its name, not at the next `>`. In `</li <b>`, the parser then reads `<b>` as a child of the menu. The same test kills it.
- `bin/check.mjs:193:42`, ArithmeticOperator: equivalent. The section "Equivalent mutants" gives the reason.
- `bin/check.mjs:250:19`, BooleanLiteral: the mutant set `attr.expr` to false. The field `expr` is deleted, so the mutant is gone.
- `bin/check.mjs:258:24`, ArithmeticOperator: with `end: i - 1`, the raw text of a style element starts 2 characters early. After `<style media="screen">`, it starts with `">`. That quote opens a string up to the next quote, and the string hides the class `.mine`. The test "page CSS comes from the style elements of the tree" kills it.
- `bin/check.mjs:368:20` and `bin/check.mjs:368:81`: two mutants of the loop that added 5 names to `kit.names`. The loop is deleted, so the mutants are gone.
- `bin/check.mjs:249:34`, recorded as equivalent: with `end - 1`, the value `{}` becomes empty. Before U11g, the field `expr` kept the empty value out of the checks. Now an empty value is plain, and the checker reports it. The test "bound data attributes and template values are skipped" has `data-variant={}`, and it kills the mutant.

Before the second run, each new test was run against its mutant by hand: each mutant failed exactly the new test, and `193:42` passed all tests.

The second run used 4 workers and a timeout of 30 seconds. It took 59 minutes 58 seconds, at a load average of 10 at the start and 14 at the end. The section "Result" gives its table. All 28 timeouts are in `bin/check.mjs`, on lines that hold a loop or a position in the text. So the timeouts are probably endless loops, not load. Each of the six killable mutants above has the status Killed in this run.

## UX audit: the U1 rules and the CLI

The UX audit unit U1 added two markup rules to `bin/check.mjs` and changed `bin/cli.mjs`. These runs mutated only the U1 lines of the checker, and the CLI.

### The U1 markup rules

The command is `npx stryker run --concurrency 4 --mutate "bin/check.mjs:294-305,bin/check.mjs:318-322"`. The first run gave 78 mutants: 72 killed and 6 survivors. It took 1 minute 24 seconds. A run on lines 335 and 365-368 killed all 4 mutants. This list gives the outcome for each survivor.

- `bin/check.mjs:298:7`, ConditionalExpression: the mutant removes the check that the opener is a `button` or an `input`. A `div` with `popovertarget` then gets the status-toggle report. The test "popovertarget on a div, or on a target without the popover attribute, is not a status toggle" covers it.
- `bin/check.mjs:298:55`, ConditionalExpression and OptionalChaining: the first mutant removes the check for `popover="manual"` on the target. The second mutant crashes on a target without a `popover` attribute. The same test covers both.
- `bin/check.mjs:303:7`, ConditionalExpression: the mutant removes the check that the cell is a `td`. A `div` with `data-hide="stacked"` that holds a button then gets the stacked-cell report. The test "a th[data-hide="stacked"] cannot hold a button or a link" covers it.
- `bin/check.mjs:321:9`, ConditionalExpression and LogicalOperator: with either mutant, the id map keeps the last element with a repeated id. The browser resolves `popovertarget` to the first element with the id. The test "popovertarget names the first element with a repeated id" covers both.

The `th` test also found a gap in the rule. The kit hides a `th` with `data-hide="stacked"` as well as a `td` (`scss/components/_table.scss:180`). The rule checked only `td`. Now it checks both, and the report names the tag.

The second run, with the three new tests and the `th` fix, killed all 78 mutants.

### The CLI

`npm run test:mutation` does not mutate `bin/cli.mjs`. A separate config does: `testRunner: 'command'`, `commandRunner: { command: 'node --test test/cli.test.mjs' }`, `coverageAnalysis: 'off'`, `mutate: ['bin/cli.mjs']` and `concurrency: 4`. The command is `npx stryker run` with the path of that config.

The first run gave 62 mutants: 53 killed and 9 survivors. One survivor is equivalent:

- `bin/cli.mjs:30:47`, StringLiteral: the CLI sets `process.argv[1]` to the path of `check.mjs` before the import. `check.mjs` reads only `process.argv.slice(2)`, so no output depends on `argv[1]`.

New tests in `test/cli.test.mjs` cover the other 8 survivors:

- Five mutants in the `--to` logic: no test ran `skill --to` with a folder. The test "skill --to a folder copies the skill there" covers them.
- The copy-path mutant replaces `"alloy-css"` with an empty string. The old test checked only that a folder exists. Now each test checks for `.claude/skills/alloy-css/SKILL.md`.
- The `|| "."` mutant: the test "skill --to the current folder says ./ and Added, because the skill was not there" covers it.
- The `"Updated"` mutant: the test "a second skill run says Updated" covers it.

The `--to .` test found a defect. The CLI said "Updated" when the target folder existed, also when the folder did not hold the skill. In an empty project, `skill --to .` printed "Updated the semantic skill in ./". Now the CLI looks for `SKILL.md` in the target folder.

The second run gave 62 mutants: 61 killed and 1 survivor, a score of 98.41. The survivor is the equivalent mutant at `bin/cli.mjs:30:47`.

## Run time

A full run of 1116 mutants took 7 minutes 5 seconds with 8 workers: `npx stryker run --concurrency 8`. Other work on the machine gave a load average of 14 to 28 on 18 CPUs. The U4 run of 1152 mutants with 8 workers took 26 minutes 55 seconds at a load average of 38.

An earlier run with the default 17 workers on the same loaded machine gave 184 timeouts. Stryker counts a timeout as a kill, so that run hid survivors. If the timeout count is far above 27, run again with 4 workers and `--timeoutMS 30000`. The second U11g run did this and gave 28 timeouts.

The first full run of 1137 mutants took 3 minutes 39 seconds with 17 workers. The run on `bin/vocabulary.mjs` alone (226 mutants) took 29 seconds. The initial test run takes about 2.6 seconds. The slowest test takes 115 ms.
