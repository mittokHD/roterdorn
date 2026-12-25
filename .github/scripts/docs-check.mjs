#!/usr/bin/env node
/**
 * Prüft das OKF-Bundle in docs/: Frontmatter mit "type", erreichbare Links und
 * vollständige index.md-Dateien. Ohne Abhängigkeiten.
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

/** "/x" gilt ab der Wurzel des Bundles, alles andere ab der Datei. */
function checkTarget(file, target) {
  if (/^(https?:|mailto:|#)/.test(target)) return;
  const path = target.split("#")[0];
  const absolute = path.startsWith("/") ? join(root, path) : resolve(dirname(file), path);
  if (!existsSync(absolute)) errors.push(`${relative(root, file)}: Ziel fehlt: ${target}`);
}

for (const file of walk(root)) {
  const name = relative(root, file);
  const text = read(file);
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];

  if (basename(file) === "index.md") {
    if (frontmatter && name !== "index.md") errors.push(`${name}: index.md darf kein Frontmatter haben`);
  } else if (basename(file) === "log.md") {
    for (const [, heading] of text.matchAll(/^## (.*)$/gm)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(heading)) errors.push(`${name}: Datum erwartet, nicht "${heading}"`);
    }
  } else {
    if (!frontmatter || !/^type:[ \t]*\S/m.test(frontmatter)) errors.push(`${name}: Frontmatter mit "type" fehlt`);

    // Jedes Konzept steht im Index seines Ordners.
    const index = join(dirname(file), "index.md");
    if (!existsSync(index) || !read(index).includes(`](${basename(file)})`)) {
      errors.push(`${name}: fehlt in ${relative(root, index)}`);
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
console.log("docs/: in Ordnung");
