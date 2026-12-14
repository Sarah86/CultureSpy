#!/usr/bin/env node
// PostToolUse hook: keeps the start file (CLAUDE.md or AGENTS.md) a short map and each agent file short.
import { readFileSync, existsSync } from "node:fs";
import { basename, dirname } from "node:path";

const MAP_FILES = new Set(["CLAUDE.md", "AGENTS.md"]);
const MAX_MAP_LINES = 20;
const MAX_AGENT_LINES = 60;

const readHookInput = () => {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
};

const isAgentFile = (path) => path.endsWith(".md") && dirname(path).endsWith("/.claude/agents");

const lineLimitFor = (path) => {
  if (MAP_FILES.has(basename(path))) return MAX_MAP_LINES;
  if (isAgentFile(path)) return MAX_AGENT_LINES;
  return null;
};

const countLines = (text) => text.replace(/\n+$/, "").split("\n").length;

const filePath = readHookInput().tool_input?.file_path ?? "";
const limit = lineLimitFor(filePath);

if (limit === null || !existsSync(filePath)) process.exit(0);

const lines = countLines(readFileSync(filePath, "utf8"));
if (lines <= limit) process.exit(0);

const whereToMove = isAgentFile(filePath)
  ? "the team's shared rules, the lead playbook or a docs page"
  : "the page it belongs to (a principle, a decision record, docs/primitives.yaml or another linked page)";

process.stderr.write(
  `${basename(filePath)} has ${lines} lines; it holds at most ${limit}. ` +
    `Move the new text into ${whereToMove} and leave one link here if none exists.\n`
);
process.exit(2);
