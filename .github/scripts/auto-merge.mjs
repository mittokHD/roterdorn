#!/usr/bin/env node
/**
 * Mergt einen Pull Request, wenn alle Prüfungen grün sind, die Pipeline unverändert ist und genau
 * der getestete Stand in den Zielbranch kommt. Sonst nennt ein Kommentar am PR den Grund.
 *
 * Der Workflow führt die Fassung aus dem Zielbranch aus: Ein PR kann diese Regeln nicht selbst lockern.
 */
import { execFileSync } from "node:child_process";

const {
  GITHUB_API_URL: api = "https://api.github.com",
  GITHUB_REPOSITORY: repo,
  GITHUB_RUN_ID: runId,
  GITHUB_TOKEN: token,
  PR_NUMBER: pr,
  PR_TITLE: title,
  HEAD_SHA: headSha,
  BASE_SHA: baseSha,
  BASE_REF: baseRef,
  TESTED_SHA: testedSha,
} = process.env;
const needs = JSON.parse(process.env.NEEDS);

async function github(path, { method = "GET", body } = {}) {
  const response = await fetch(`${api}/repos/${repo}/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      ...(body && { "content-type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`GitHub ${method} ${path}: HTTP ${response.status} ${data.message ?? ""}`.trim());
  }
  return data;
}

async function changesPipeline() {
  for (let page = 1; ; page++) {
    const files = await github(`pulls/${pr}/files?per_page=100&page=${page}`);
    const hit = files.some((file) =>
      [file.filename, file.previous_filename].some((name) => name?.startsWith(".github/")),
    );
    if (hit || files.length < 100) return hit;
  }
}

/** Je rotem Job eine Zeile mit Link und gescheitertem Schritt. */
async function describeFailures(failed) {
  const { jobs } = await github(`actions/runs/${runId}/jobs?filter=latest&per_page=100`).catch(() => ({
    jobs: [],
  }));
  const lines = jobs
    .filter((job) => job.conclusion && !["success", "skipped"].includes(job.conclusion))
    .map((job) => {
      const step = job.steps?.find((entry) => entry.conclusion === "failure");
      return `- [${job.name}](${job.html_url})${step ? `: Schritt \`${step.name}\`` : ""}`;
    });
  return (lines.length ? lines : failed.map((name) => `- \`${name}\``)).join("\n");
}

async function refuse(reason) {
  console.log(`Nicht gemergt: ${reason}`);
  await github(`issues/${pr}/comments`, {
    method: "POST",
    body: { body: `## Kein automatischer Merge\n\n${reason}` },
  });
}

async function merge() {
  const failed = Object.keys(needs).filter((name) => needs[name].result !== "success");
  if (failed.length) {
    return refuse(`Diese Prüfungen sind nicht grün:\n\n${await describeFailures(failed)}`);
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

  if (await changesPipeline()) {
    return refuse("Der PR ändert die Pipeline (`.github/`). Solche Änderungen mergst du selbst.");
  }

  const info = await github(`pulls/${pr}`);
  if (info.state !== "open" || info.draft || info.head.sha !== headSha) {
    return console.log("Der PR wurde inzwischen geändert, nichts zu tun.");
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
    return refuse(`Der Merge ist gescheitert: ${error.message}`);
  }
  console.log(`PR ${pr} nach ${baseRef} gemergt.`);

  // Ein Merge mit dem GITHUB_TOKEN löst keinen "push"-Lauf aus, "workflow_dispatch" dagegen schon.
  // GitHub erlaubt das erst, wenn ci.yml auch auf dem Standardbranch liegt.
  await github("actions/workflows/ci.yml/dispatches", { method: "POST", body: { ref: baseRef } }).catch((error) =>
    console.log(`::warning::CI auf ${baseRef} nicht gestartet: ${error.message}`),
  );
}

await merge();
