#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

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
  const { check } = await import("./check.mjs");
  process.exitCode = check(rest);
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
  const reminder = (run) =>
    [
      "---",
      "name: alloy-css",
      "description: Check pages that use alloy.css.",
      "---",
      "",
      `After you change a page that uses alloy.css, run \`${run}\`.`,
      "Fix each problem that it reports.",
      "",
    ].join("\n");
  // An installed package has the bin name. A clone runs this file, from here.
  const cli = fileURLToPath(import.meta.url);
  const path = relative(process.cwd(), cli).split(sep).join("/");
  const run = cli.split(sep).includes("node_modules")
    ? "npx @srdjan/semantic check"
    : `node ${/\s/.test(path) ? `"${path}"` : path} check`;
  const installed = existsSync(skill) ? readFileSync(skill, "utf8") : undefined;
  // A SKILL.md is ours if only its command differs from what this file writes.
  const earlier = installed?.match(/run `([^`]*)`/)?.[1];
  const ours = installed === reminder(earlier) &&
    /^(?:npx @srdjan\/semantic|node (?:(?:[^\s"]+\/)?bin\/cli\.mjs|"(?:[^"]+\/)?bin\/cli\.mjs")) check$/.test(earlier);
  if (installed !== undefined && !ours) {
    console.error(`semantic skill: refusing to replace an unfamiliar ${relative(process.cwd(), skill)}`);
    process.exit(1);
  }
  const current = installed === reminder(run);
  if (!current) {
    mkdirSync(target, { recursive: true });
    writeFileSync(skill, reminder(run));
  }
  const shown = relative(process.cwd(), target) || ".";
  console.log(
    current
      ? `The semantic skill in ${shown}/ is up to date.`
      : `${installed === undefined ? "Added" : "Updated"} the semantic skill in ${shown}/`,
  );
  console.log("Claude Code uses it from your next session.");
  console.log(
    `Other AI tools: point your AGENTS.md or rules file at ${shown}/SKILL.md.`,
  );
} else {
  if (command) fail(`Unknown command: ${command}`);
  console.log(usage);
}
