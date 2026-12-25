#!/usr/bin/env node
/**
 * Prüft Nachrichten nach Conventional Commits. Ohne Abhängigkeiten.
 *
 *   --file <pfad>   Commit-Nachricht aus einer Datei (Git-Hook)
 *   --title <text>  Titel eines Pull Requests
 *   --range <a..b>  alle Commits eines Bereichs
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SELF = ".github/scripts/commit-lint.mjs";
const TYPES = ["build", "chore", "ci", "docs", "feat", "fix", "perf", "refactor", "revert", "style", "test"];
const HEADER = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9._/-]+\\))?!?: \\S.*$`);
const MAX_LENGTH = 100;
// Von Git selbst erzeugte Nachrichten
const GENERATED = /^(Merge |Revert "|fixup! |squash! |amend! )/;

function problem(header) {
  if (GENERATED.test(header)) return null;
  if (!HEADER.test(header)) return "entspricht nicht dem Format <typ>(<bereich>): <beschreibung>";
  if (header.length > MAX_LENGTH) return `ist länger als ${MAX_LENGTH} Zeichen`;
  return null;
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

/** Commits ohne dieses Skript stammen aus der Zeit vor der Regel. */
function predatesRule(sha) {
  try {
    execFileSync("git", ["cat-file", "-e", `${sha}:${SELF}`], { stdio: "ignore" });
    return false;
  } catch {
    return true;
  }
}

function collect(args) {
  const messages = [];
  for (let i = 0; i < args.length; i += 2) {
    const [flag, value = ""] = [args[i], args[i + 1]];
    if (flag === "--file") {
      const header = readFileSync(value, "utf8")
        .split(/\r?\n/)
        .find((line) => line.trim() && !line.startsWith("#"));
      messages.push({ label: "Commit", header: header ?? "" });
    } else if (flag === "--title") {
      messages.push({ label: "PR-Titel", header: value });
    } else if (flag === "--range") {
      for (const line of git("log", "--no-merges", "--format=%H%x09%s", value).split("\n")) {
        if (!line) continue;
        const [sha, ...subject] = line.split("\t");
        if (predatesRule(sha)) continue;
        messages.push({ label: `Commit ${sha.slice(0, 7)}`, header: subject.join("\t") });
      }
    } else {
      throw new Error(`Unbekannte Option: ${flag}`);
    }
  }
  return messages;
}

const failures = collect(process.argv.slice(2))
  .map((message) => ({ ...message, problem: problem(message.header) }))
  .filter((message) => message.problem);

if (failures.length > 0) {
  for (const { label, header, problem: reason } of failures) {
    console.error(`${label} "${header}" ${reason}.`);
  }
  console.error(`\nTypen: ${TYPES.join(", ")}`);
  console.error('Beispiel: "fix(frontend): Suche zeigt wieder alle Treffer"');
  console.error("Regeln: docs/playbooks/git-workflow.md");
  process.exit(1);
}
