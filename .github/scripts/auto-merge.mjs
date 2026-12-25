#!/usr/bin/env node
/**
 * Merges a pull request if all checks are green, the pipeline is unchanged and exactly the tested
 * state goes into the target branch. Otherwise a comment on the PR names the reason.
 *
 * The workflow runs the version from the target branch: a PR cannot loosen these rules itself.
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

/** One line per failed job with link and failed step. */
async function describeFailures(failed) {
  const { jobs } = await github(`actions/runs/${runId}/jobs?filter=latest&per_page=100`).catch(() => ({
    jobs: [],
  }));
  const lines = jobs
    .filter((job) => job.conclusion && !["success", "skipped"].includes(job.conclusion))
    .map((job) => {
      const step = job.steps?.find((entry) => entry.conclusion === "failure");
      return `- [${job.name}](${job.html_url})${step ? `: step \`${step.name}\`` : ""}`;
    });
  return (lines.length ? lines : failed.map((name) => `- \`${name}\``)).join("\n");
}

async function refuse(reason) {
  console.log(`Not merged: ${reason}`);
  await github(`issues/${pr}/comments`, {
    method: "POST",
    body: { body: `## No automatic merge\n\n${reason}` },
  });
}

async function merge() {
  const failed = Object.keys(needs).filter((name) => needs[name].result !== "success");
  if (failed.length) {
    return refuse(`These checks are not green:\n\n${await describeFailures(failed)}`);
  }

  try {
    execFileSync(
      process.execPath,
      [".github/scripts/commit-lint.mjs", "--title", title, "--range", `${baseSha}..${headSha}`],
      { encoding: "utf8", stdio: "pipe" },
    );
  } catch (error) {
    const output = `${error.stderr ?? error.message}`.trim();
    return refuse(`Title or commits violate Conventional Commits:\n\n\`\`\`\n${output}\n\`\`\``);
  }

  if (await changesPipeline()) {
    return refuse("The PR changes the pipeline (`.github/`). Merge such changes yourself.");
  }

  const info = await github(`pulls/${pr}`);
  if (info.state !== "open" || info.draft || info.head.sha !== headSha) {
    return console.log("The PR has changed in the meantime, nothing to do.");
  }

  const [tested, current] = await Promise.all([
    github(`commits/${testedSha}`),
    github(`git/ref/heads/${baseRef}`),
  ]);
  if (tested.parents[0].sha !== current.object.sha) {
    return refuse(`\`${baseRef}\` has changed since the test. Update the branch ("Update branch").`);
  }

  try {
    await github(`pulls/${pr}/merge`, { method: "PUT", body: { merge_method: "merge", sha: headSha } });
  } catch (error) {
    process.exitCode = 1;
    return refuse(`The merge failed: ${error.message}`);
  }
  console.log(`Merged PR ${pr} into ${baseRef}.`);

  // A merge with the GITHUB_TOKEN triggers no "push" run, "workflow_dispatch" does.
  // GitHub only allows this once ci.yml is also on the default branch.
  await github("actions/workflows/ci.yml/dispatches", { method: "POST", body: { ref: baseRef } }).catch((error) =>
    console.log(`::warning::CI on ${baseRef} not started: ${error.message}`),
  );
}

await merge();
