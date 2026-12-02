#!/usr/bin/env node
// The package's own command, so npx needs only its name:
//
//   npx semantic skill [--to folder]   copy the Claude skill into this project
//   npx semantic check [paths...]      the same as alloy-check
//
// The skill lands in .claude/skills/alloy-css, where Claude Code finds it.
// It is two plain Markdown files, so any other AI tool can read them too.

import { cpSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [command, ...rest] = process.argv.slice(2);

const usage = [
  "usage:",
  "  npx semantic skill [--to folder]   add the Claude skill to this project",
  "  npx semantic check [paths...]      check classes, data attributes and markup rules",
].join("\n");

// A usage error goes to stderr with exit code 2.
function fail(message) {
  console.error(`${message}\n${usage}`);
  process.exit(2);
}

if (command === "check") {
  process.argv = [process.argv[0], join(here, "check.mjs"), ...rest];
  await import("./check.mjs");
} else if (command === "skill") {
  const toFlag = rest.indexOf("--to");
  const folder = rest[toFlag + 1];
  if (toFlag >= 0 && (!folder || folder.startsWith("--"))) {
    fail("semantic skill: --to needs a folder");
  }
  const target = toFlag >= 0
    ? folder
    : join(".claude", "skills", "alloy-css");
  const replaced = existsSync(join(target, "SKILL.md"));
  cpSync(join(here, "..", "ai", "alloy-css"), target, { recursive: true });
  const shown = relative(process.cwd(), target) || ".";
  console.log(
    `${replaced ? "Updated" : "Added"} the semantic skill in ${shown}/`,
  );
  console.log("Claude Code uses it from your next session.");
  console.log(
    `Other AI tools: point your AGENTS.md or rules file at ${shown}/SKILL.md.`,
  );
} else {
  if (command) fail(`Unknown command: ${command}`);
  console.log(usage);
}
