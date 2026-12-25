#!/usr/bin/env node
/**
 * Mergt einen von Gemini freigegebenen Pull Request. Gemergt wird nur, wenn alle Prüfungen grün sind,
 * die Pipeline unverändert ist und genau der getestete Stand in den Zielbranch kommt.
 *
 * Der Workflow führt die Fassung aus dem Zielbranch aus: Ein PR kann diese Regeln nicht selbst lockern.
 */
import { execFileSync } from "node:child_process";
import { github, pullFiles, touchesPipeline } from "./github-api.mjs";

const {
  PR_NUMBER: pr,
  HEAD_SHA: headSha,
  BASE_SHA: baseSha,
  BASE_REF: baseRef,
  TESTED_SHA: testedSha,
  PR_TITLE: title,
} = process.env;
const needs = JSON.parse(process.env.NEEDS);

async function refuse(reason) {
  console.log(`Nicht gemergt: ${reason}`);
  await github(`issues/${pr}/comments`, {
    method: "POST",
    body: { body: `## Kein automatischer Merge\n\nGemini hat den PR freigegeben, aber ${reason}` },
  });
}

async function merge() {
  if (touchesPipeline(await pullFiles(pr))) {
    return refuse("er ändert die Pipeline (`.github/`). Solche Änderungen mergst du selbst.");
  }

  const failed = Object.entries(needs).filter(([, job]) => job.result !== "success");
  if (failed.length) {
    return refuse(`diese Jobs sind nicht grün: ${failed.map(([name]) => `\`${name}\``).join(", ")}.`);
  }

  try {
    execFileSync(
      process.execPath,
      [".github/scripts/commit-lint.mjs", "--title", title, "--range", `${baseSha}..${headSha}`],
      { encoding: "utf8", stdio: "pipe" },
    );
  } catch (error) {
    const output = `${error.stderr ?? error.message}`.trim();
    return refuse(`Titel oder Commits verstoßen gegen Conventional Commits:\n\n\`\`\`\n${output}\n\`\`\``);
  }

  const info = await github(`pulls/${pr}`);
  if (info.state !== "open" || info.draft || info.head.sha !== headSha) {
    return console.log("Der PR wurde inzwischen geändert, ein neuer Lauf übernimmt.");
  }

  const [tested, current] = await Promise.all([
    github(`commits/${testedSha}`),
    github(`git/ref/heads/${baseRef}`),
  ]);
  if (tested.parents[0].sha !== current.object.sha) {
    return refuse(`\`${baseRef}\` hat sich seit dem Test geändert. Branch aktualisieren ("Update branch").`);
  }

  try {
    await github(`pulls/${pr}/merge`, { method: "PUT", body: { merge_method: "merge", sha: headSha } });
  } catch (error) {
    process.exitCode = 1;
    return refuse(`der Merge ist gescheitert: ${error.message}`);
  }
  console.log(`PR ${pr} nach ${baseRef} gemergt.`);

  // Ein Merge mit dem GITHUB_TOKEN löst keinen "push"-Lauf aus, "workflow_dispatch" dagegen schon.
  // GitHub erlaubt das erst, wenn ci.yml auch auf dem Standardbranch liegt.
  await github("actions/workflows/ci.yml/dispatches", { method: "POST", body: { ref: baseRef } }).catch((error) =>
    console.log(`::warning::CI auf ${baseRef} nicht gestartet: ${error.message}`),
  );
}

await merge();
