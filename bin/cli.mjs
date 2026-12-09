#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [command, ...rest] = process.argv.slice(2);

const usage = [
  "usage:",
  "  semantic skill [--to folder]   add the Claude skill to this project",
  "  semantic check [paths...]      check classes, data attributes and markup rules",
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
  const [flag, folder, ...extra] = rest;
  if (flag !== undefined && flag !== "--to") {
    fail(`semantic skill: unknown argument ${flag}`);
  }
  if (flag === "--to" && (!folder || folder.startsWith("--"))) {
    fail("semantic skill: --to needs a folder");
  }
  if (extra.length) fail(`semantic skill: unknown argument ${extra[0]}`);
  const target = folder ?? join(".claude", "skills", "alloy-css");
  const skill = join(target, "SKILL.md");
  const reference = join(target, "reference.md");
  const replaced = existsSync(skill);
  // The old skill shipped a reference.md, and its SKILL.md named that file.
  const stale = replaced && existsSync(reference) &&
    readFileSync(skill, "utf8").includes("reference.md");
  mkdirSync(target, { recursive: true });
  writeFileSync(skill, [
    "---",
    "name: alloy-css",
    "description: Check pages that use alloy.css.",
    "---",
    "",
    "After you change a page that uses alloy.css, run `npx @srdjan/semantic check`.",
    "Fix each problem that it reports.",
    "",
  ].join("\n"));
  const shown = relative(process.cwd(), target) || ".";
  console.log(
    `${replaced ? "Updated" : "Added"} the semantic skill in ${shown}/`,
  );
  if (stale) {
    rmSync(reference);
    console.log(
      `Removed ${shown}/reference.md, which the skill no longer uses.`,
    );
  }
  console.log("Claude Code uses it from your next session.");
  console.log(
    `Other AI tools: point your AGENTS.md or rules file at ${shown}/SKILL.md.`,
  );
} else {
  if (command) fail(`Unknown command: ${command}`);
  console.log(usage);
}
