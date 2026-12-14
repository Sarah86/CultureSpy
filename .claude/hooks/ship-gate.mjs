#!/usr/bin/env node
// Ship gate: blocks the project's final, outward step (a pull request, push, deploy, publish
// or send) until every line of .claude/team/checklist.md is pass, and until what leaves
// carries no personal data, local paths or secret-shaped strings.
//
// Wired as a PreToolUse hook. For Bash, pass the commands that count as shipping:
//   node .claude/hooks/ship-gate.mjs "gh pr create" "git push" "vercel deploy"
// Other Bash commands pass untouched. For any other tool (an MCP deploy or send tool),
// match it by name in settings.json and pass no arguments: every call is gated.
//
// When in doubt it blocks. A ship step must be one plain command the gate can read in full:
// no `bash -c`, `eval`, `$VAR`, `$(...)`, backticks, `~` or standard input. What it scans:
// the call itself, every existing file a ship command names (in any form: `path`, `@path`,
// `key=@path`, `--flag=path`, `< path`), and for `git push` the unpushed commits on
// branches, tags and HEAD (author, committer, message, changes) plus the tags' own tagger.
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, isAbsolute } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";

const BLOCK = 2;
const CHECKLIST_LINE = /^- C\d+ ·/;
const PLAIN_COMMAND = "Write the ship step as one plain command, with names written out.";

const block = (message) => {
  process.stderr.write(`Blocked by the ship gate: ${message}\n`);
  process.exit(BLOCK);
};

// Claude Code lets a call through when a hook crashes, so any unexpected error blocks instead.
process.on("uncaughtException", (error) => block(`it failed (${error.message}), so it blocks to be safe.`));

// ---- Reading a shell command the way the shell does ----------------------------------------

const SEPARATORS = ["&&", "||", ";", "&", "|", "(", ")"];
const REDIRECTS = ["<<<", "<<", "<", ">>", ">"];

// Splits a command into words and operators. Quotes join with their neighbours as in the
// shell; a word that the shell would expand ($, backticks, a leading ~) is marked `expands`.
const tokenize = (command) => {
  const tokens = [];
  let word = null;
  const flush = () => {
    if (word) tokens.push({ type: "word", ...word });
    word = null;
  };
  const addText = (text, expands = false, substitutes = false) => {
    word = word ?? { value: "", expands: false, substitutes: false };
    word.value += text;
    word.expands = word.expands || expands || substitutes;
    word.substitutes = word.substitutes || substitutes;
  };
  let i = 0;
  while (i < command.length) {
    const ch = command[i];
    const operator = [...SEPARATORS, ...REDIRECTS].sort((a, b) => b.length - a.length).find((op) => command.startsWith(op, i));
    if (ch === " " || ch === "\t") {
      flush();
      i += 1;
    } else if (ch === "\n") {
      flush();
      tokens.push({ type: "op", value: ";" });
      i += 1;
    } else if (ch === "#" && word === null) {
      const end = command.indexOf("\n", i);
      i = end === -1 ? command.length : end;
    } else if (operator) {
      flush();
      tokens.push({ type: "op", value: operator });
      i += operator.length;
    } else if (ch === "'") {
      const end = command.indexOf("'", i + 1);
      if (end === -1) throw new Error("an unclosed quote");
      addText(command.slice(i + 1, end));
      i = end + 1;
    } else if (ch === '"') {
      let j = i + 1;
      let text = "";
      let expands = false;
      let substitutes = false;
      while (j < command.length && command[j] !== '"') {
        if (command[j] === "\\" && j + 1 < command.length) {
          text += command[j + 1];
          j += 2;
        } else {
          expands = expands || command[j] === "$";
          substitutes = substitutes || command[j] === "`" || command.startsWith("$(", j);
          text += command[j];
          j += 1;
        }
      }
      if (j >= command.length) throw new Error("an unclosed quote");
      addText(text, expands, substitutes);
      i = j + 1;
    } else if (ch === "\\") {
      addText(command[i + 1] ?? "");
      i += 2;
    } else {
      addText(ch, ch === "$" || (ch === "~" && word === null), ch === "`" || command.startsWith("$(", i));
      i += 1;
    }
  }
  flush();
  return tokens;
};

const segmentsOf = (tokens) =>
  tokens.reduce(
    (segments, token) =>
      token.type === "op" && SEPARATORS.includes(token.value)
        ? [...segments, []]
        : [...segments.slice(0, -1), [...segments.at(-1), token]],
    [[]],
  ).filter((segment) => segment.length > 0);

// A part ships when the ship program appears among its words, followed by the ship
// command's other words in order. Searching every word, not only the first, means wrappers
// such as `sudo`, `timeout 5` or `nice -n 5` need no list.
const shipsAs = (segment, shipCommand) => {
  const [program, ...words] = shipCommand.trim().split(/\s+/);
  const values = segment.filter((token) => token.type === "word").map((token) => token.value);
  return values.some((value, index) => {
    if (value.split("/").pop() !== program) return false;
    let position = index + 1;
    return words.every((word) => {
      const found = values.indexOf(word, position);
      position = found + 1;
      return found !== -1;
    });
  });
};

// Programs that run a command the gate cannot read: a shell or interpreter (fed a string, a
// pipe or a here-string), eval or source, or a program that runs its arguments (xargs,
// find -exec, env with options).
const HIDING_PROGRAMS = new Set(["bash", "sh", "zsh", "dash", "ksh", "fish", "csh", "tcsh", "eval", "source", "python", "python3", "node", "perl", "ruby", "php", "deno", "bun", "osascript", "xargs", "parallel", "watch"]);
const FIND_RUNS = new Set(["-exec", "-execdir", "-ok", "-okdir"]);
const programOf = (token) => token?.value.split("/").pop();
const isAssignment = (token) => /^\w+=/.test(token.value);

// Every word of a part, redirect targets included: they expand and substitute too.
const wordsOf = (segment) => segment.filter((token) => token.type === "word");
// The program the part runs: its first word that is neither a redirect target (`< file`) nor
// an assignment.
const commandWordOf = (segment) =>
  segment.find(
    (token, index) => token.type === "word" && !isAssignment(token) && !(segment[index - 1]?.type === "op" && REDIRECTS.includes(segment[index - 1].value)),
  );

const runsHiddenCommand = (segment) => {
  const words = wordsOf(segment);
  return words.some(
    (token, index) =>
      HIDING_PROGRAMS.has(programOf(token)) ||
      (programOf(token) === "find" && words.slice(index + 1).some((word) => FIND_RUNS.has(word.value))) ||
      (programOf(token) === "env" && words.slice(index + 1).some((word) => word.value.startsWith("-"))),
  );
};

const expandsAnything = (segment) => wordsOf(segment).some((token) => token.expands && !isAssignment(token));

// A part whose real command the gate cannot see: a hidden command, command substitution, any
// word the shell would expand ($VAR, ~), a git alias defined on the spot, or `. file`.
const isOpaque = (segment) =>
  runsHiddenCommand(segment) ||
  expandsAnything(segment) ||
  wordsOf(segment).some((token) => token.substitutes || token.value.includes("alias.")) ||
  commandWordOf(segment)?.value === ".";

const shipPrograms = (shipCommands) => new Set(shipCommands.map((shipCommand) => shipCommand.trim().split(/\s+/)[0]));

// Parts blocked whatever the rest of the command says, because no plain command needs them:
// a program named by a $ word (`$G push`, `$'\x67it' push`), a hidden command built from
// expanded words (`bash -c "$A $B"`), and a ship program given expanded words
// (`git $'\x70ush'`).
const unreadableReason = (segment, shipCommands) => {
  if (commandWordOf(segment)?.value.startsWith("$")) return "it names its program with a $ word, which could run anything";
  if (!expandsAnything(segment) && !wordsOf(segment).some((token) => token.substitutes)) return null;
  if (runsHiddenCommand(segment)) return "it builds a hidden command from $, ~ or $(...) words";
  const programs = shipPrograms(shipCommands);
  if (wordsOf(segment).some((token) => programs.has(programOf(token)))) return "it gives $, ~ or $(...) words to a ship program";
  return null;
};

// Any word of any ship command counts, in the raw text and in the words as the shell joins
// them (`pu""sh` is push). This blocks some harmless commands, such as `cd ~/app && git diff`:
// write the path out in full instead.
const mentionsWord = (text, word) => new RegExp(`(^|[^\\w-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w-]|$)`).test(text);

const mentionsShipWord = (command, segments, shipCommands) => {
  const text = [command, ...segments.flatMap(wordsOf).map((token) => token.value)].join("\n");
  return shipCommands.flatMap((shipCommand) => shipCommand.trim().split(/\s+/)).some((word) => mentionsWord(text, word));
};

// Aliases the user or project defined for git and gh, as { program, name }.
const definedAliases = (projectDir) => {
  const run = (program, args) => {
    try {
      return execFileSync(program, args, { cwd: projectDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch {
      return ""; // no aliases, or the program is not installed
    }
  };
  const gitAliases = run("git", ["config", "--get-regexp", "^alias\\."])
    .split("\n")
    .filter(Boolean)
    .map((line) => ({ program: "git", name: line.split(" ")[0].replace(/^alias\./, "") }));
  const ghAliases = run("gh", ["alias", "list"])
    .split("\n")
    .filter((line) => line.includes(":"))
    .map((line) => ({ program: "gh", name: line.slice(0, line.indexOf(":")).trim() }));
  return [...gitAliases, ...ghAliases];
};

// A part that calls a git or gh alias. Agents can always write the full command, so any
// alias is blocked rather than guessing what it expands to. Git alias names ignore case.
const usesAlias = (segment, aliases) => {
  const values = segment.filter((token) => token.type === "word").map((token) => token.value);
  return aliases.some(({ program, name }) =>
    values.some(
      (value, index) =>
        value.split("/").pop() === program &&
        values.slice(index + 1).some((word) => (program === "git" ? word.toLowerCase() === name.toLowerCase() : word === name)),
    ),
  );
};

// ---- What leaves --------------------------------------------------------------------------

const STDIN = /^(-|\/dev\/stdin|\/dev\/fd\/\d+)$/;

// The path a word may point to, and whether it is marked as a file reference.
const fileReference = (word, afterRedirect) => {
  const value = word.startsWith("-") && word.includes("=") ? word.slice(word.indexOf("=") + 1) : word;
  const afterKey = /^[\w.-]+=[@<]/.test(value) ? value.slice(value.indexOf("=") + 1) : value;
  return { path: afterKey.replace(/^[@<]/, ""), marked: afterRedirect || /^[@<]/.test(afterKey) };
};

const readIfFile = (path, projectDir) => {
  const fullPath = isAbsolute(path) ? path : join(projectDir, path);
  try {
    return statSync(fullPath).isFile() ? readFileSync(fullPath, "utf8") : null;
  } catch {
    return null;
  }
};

const sentFileTexts = (segment, projectDir) =>
  segment.flatMap((token, index) => {
    if (token.type !== "word") return [];
    const afterRedirect = segment[index - 1]?.type === "op" && segment[index - 1].value.startsWith("<");
    const { path, marked } = fileReference(token.value, afterRedirect);
    if (STDIN.test(path)) return block(`this command sends text from standard input, which the gate cannot see. Write it to a file and send the file.`);
    if (/^\/(dev|proc)\//.test(path)) return block(`this command reads ${path}, which the gate cannot check. ${PLAIN_COMMAND}`);
    if (!path) return [];
    const text = readIfFile(path, projectDir);
    if (text === null && marked) return block(`it cannot read ${path}, the file this command sends, so it cannot check what leaves.`);
    return text === null ? [] : [text];
  });

const unpushedCommitsText = (projectDir) => {
  try {
    const git = (args) => execFileSync("git", args, { cwd: projectDir, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const commits = git(["log", "--branches", "--tags", "HEAD", "--not", "--remotes", "--format=%an%n%ae%n%cn%n%ce%n%B", "-p"]);
    const tags = git(["for-each-ref", "refs/tags", "--format=%(taggername)%0a%(taggeremail)%0a%(contents)"]);
    return `${commits}\n${tags}`;
  } catch {
    return block("it could not list the commits this push would send, so it cannot check what leaves.");
  }
};

// Returns the text that would leave, or null when this call does not ship.
const outgoingText = (toolName, toolInput, shipCommands, projectDir) => {
  if (toolName !== "Bash" || shipCommands.length === 0) return JSON.stringify(toolInput);
  const command = String(toolInput.command ?? "");
  const segments = segmentsOf(tokenize(command));
  const reason = segments.map((segment) => unreadableReason(segment, shipCommands)).find(Boolean);
  if (reason) block(`${reason}. ${PLAIN_COMMAND}`);
  if (segments.some(isOpaque) && mentionsShipWord(command, segments, shipCommands)) {
    block(`it cannot see inside this command (a shell or interpreter, eval, $(...), backticks, a $ command word or a git alias) and the command mentions a ship step. ${PLAIN_COMMAND}`);
  }
  const aliases = definedAliases(projectDir);
  if (segments.some((segment) => usesAlias(segment, aliases))) {
    block(`this command uses a git or gh alias, which the gate does not expand. ${PLAIN_COMMAND}`);
  }
  const shipSegments = segments.filter((segment) => shipCommands.some((shipCommand) => shipsAs(segment, shipCommand)));
  if (shipSegments.length === 0) return null;
  if (shipSegments.some((segment) => segment.some((token) => token.expands))) {
    block(`the ship step uses $, backticks or ~, which the gate cannot check. ${PLAIN_COMMAND}`);
  }
  const files = shipSegments.flatMap((segment) => sentFileTexts(segment, projectDir));
  const pushes = shipSegments.some((segment) => shipsAs(segment, "git push"));
  return [JSON.stringify(toolInput), ...files, ...(pushes ? [unpushedCommitsText(projectDir)] : [])].join("\n");
};

// ---- Checklist and outbound rules ---------------------------------------------------------

const checklistLines = (checklist) => checklist.split("\n").filter((line) => CHECKLIST_LINE.test(line));
const unpassedLines = (lines) => lines.filter((line) => !/· status: pass ·/.test(line));

// Values the task itself asks to send, listed in the checklist front matter as
// `allowed-out: a@b.c, d@e.f`.
const allowedOut = (checklist) => {
  const match = checklist.match(/^allowed-out:\s*(.+)$/m);
  return match ? match[1].split(",").map((value) => value.trim()).filter(Boolean) : [];
};

const fullUserName = () => {
  try {
    return execFileSync("id", ["-F"], { encoding: "utf8" }).trim();
  } catch {
    return ""; // `id -F` exists only on macOS; without it the name check is skipped.
  }
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const outboundRules = () => {
  const name = fullUserName();
  return [
    { label: "an email address", pattern: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g },
    { label: "a phone number", pattern: /\+\d[\d\s-]{7,}\d/g },
    { label: "a local file path (name a file the command sends by a path relative to the project)", pattern: new RegExp(`${escapeRegExp(homedir())}|/private/|/var/folders/|/Users/\\w+|/home/\\w+`, "g") },
    { label: "an API key or private key", pattern: /\b(sk-[\w-]{16,}|ghp_\w{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|xox[abp]-[\w-]{10,})|-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
    ...(name.includes(" ") ? [{ label: "your full name", pattern: new RegExp(escapeRegExp(name), "gi") }] : []),
  ];
};

const outboundFindings = (text, allowed) =>
  outboundRules().flatMap(({ label, pattern }) =>
    [...text.matchAll(pattern)]
      .map(([found]) => found)
      .filter((found) => !allowed.includes(found))
      .map(() => label),
  );

// ---- Main ---------------------------------------------------------------------------------

const { tool_name: toolName = "", tool_input: toolInput = {} } = JSON.parse(readFileSync(0, "utf8"));
const shipCommands = process.argv.slice(2);
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

const outgoing = outgoingText(toolName, toolInput, shipCommands, projectDir);
if (outgoing === null) process.exit(0);

const checklistPath = join(projectDir, ".claude", "team", "checklist.md");
if (!existsSync(checklistPath)) block(`${checklistPath} does not exist. Write the checklist first (.claude/team/contracts.md).`);

const checklist = readFileSync(checklistPath, "utf8");
const lines = checklistLines(checklist);
if (lines.length === 0) block(`${checklistPath} has no checklist lines.`);

const open = unpassedLines(lines);
if (open.length > 0) block(`${open.length} line(s) in ${checklistPath} are not pass:\n${open.join("\n")}`);

const findings = [...new Set(outboundFindings(outgoing, allowedOut(checklist)))];
if (findings.length > 0) block(`what leaves holds ${findings.join(", ")}. Remove it, or if the task asks for that exact value, list it under allowed-out in the checklist front matter. Values are not printed here on purpose.`);

process.exit(0);
