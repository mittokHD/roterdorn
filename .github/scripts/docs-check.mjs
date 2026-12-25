#!/usr/bin/env node
/**
 * Checks the OKF bundle in docs/: frontmatter with "type", reachable links and
 * complete index.md files. No dependencies.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

const root = resolve("docs");
const errors = [];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return path.endsWith(".md") ? [path] : [];
  });
}

const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

/** "/x" is relative to the bundle root, everything else to the file. */
function checkTarget(file, target) {
  if (/^(https?:|mailto:|#)/.test(target)) return;
  const path = target.split("#")[0];
  const absolute = path.startsWith("/") ? join(root, path) : resolve(dirname(file), path);
  if (!existsSync(absolute)) errors.push(`${relative(root, file)}: target missing: ${target}`);
}

for (const file of walk(root)) {
  const name = relative(root, file);
  const text = read(file);
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];

  if (basename(file) === "index.md") {
    if (frontmatter && name !== "index.md") errors.push(`${name}: index.md must not have frontmatter`);
  } else if (basename(file) === "log.md") {
    for (const [, heading] of text.matchAll(/^## (.*)$/gm)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(heading)) errors.push(`${name}: date expected, not "${heading}"`);
    }
  } else {
    if (!frontmatter || !/^type:[ \t]*\S/m.test(frontmatter)) errors.push(`${name}: frontmatter with "type" is missing`);

    // Every concept is listed in the index of its folder.
    const index = join(dirname(file), "index.md");
    if (!existsSync(index) || !read(index).includes(`](${basename(file)})`)) {
      errors.push(`${name}: missing in ${relative(root, index)}`);
    }
  }

  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) checkTarget(file, target);
  for (const [, target] of (frontmatter ?? "").matchAll(/\bresource:[ \t]*"?([^"\n,}]+)/g)) {
    checkTarget(file, target.trim());
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("docs/: OK");
