#!/usr/bin/env node
/**
 * Merges a pull request if all checks are green, the pipeline is unchanged and exactly the tested
 * state goes into the target branch. Otherwise a comment on the PR names the reason.
 *
 * Runs after CI via "workflow_run", with workflow and script from the default branch:
 * a PR cannot loosen these rules itself.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const {
  GITHUB_API_URL: api = "https://api.github.com",
  GITHUB_REPOSITORY: repo,
  GITHUB_EVENT_PATH: eventPath,
  GITHUB_TOKEN: token,
} = process.env;
const { workflow_run: run } = JSON.parse(readFileSync(eventPath, "utf8"));
const baseRef = "dev";
let pr;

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
async function describeFailures() {
  const { jobs } = await github(`actions/runs/${run.id}/jobs?filter=latest&per_page=100`);
  const lines = jobs
    .filter((job) => job.conclusion && !["success", "skipped"].includes(job.conclusion))
    .map((job) => {
      const step = job.steps?.find((entry) => entry.conclusion === "failure");
      return `- [${job.name}](${job.html_url})${step ? `: step \`${step.name}\`` : ""}`;
    });
  return lines.join("\n") || `- [CI](${run.html_url}): ${run.conclusion}`;
}

async function refuse(reason) {
  console.log(`Not merged: ${reason}`);
  await github(`issues/${pr}/comments`, {
    method: "POST",
    body: { body: `## No automatic merge\n\n${reason}` },
  });
}

async function merge() {
  const owner = repo.split("/")[0];
  const head = encodeURIComponent(`${owner}:${run.head_branch}`);
  const [open] = await github(`pulls?state=open&base=${baseRef}&head=${head}`);
  if (!open) return console.log(`No open PR into ${baseRef} for this branch.`);
  pr = open.number;

  const info = await github(`pulls/${pr}`);
  if (info.draft || info.user.login === "dependabot[bot]") return console.log("Left alone.");
  if (info.head.sha !== run.head_sha) return console.log("The PR has changed in the meantime, nothing to do.");

  if (run.conclusion !== "success") {
    return refuse(`These checks are not green:\n\n${await describeFailures()}`);
  }

  // The merge commit that CI tested, see "run-name" in ci.yml.
  const testedSha = run.display_title.match(/^tested ([0-9a-f]{40}) /)?.[1];
  if (!testedSha) return refuse(`The CI run does not name the tested commit. Update the branch ("Update branch").`);
  const [tested, current] = await Promise.all([
    github(`commits/${testedSha}`),
    github(`git/ref/heads/${baseRef}`),
  ]);
  const [testedBase, testedHead] = tested.parents.map((parent) => parent.sha);
  if (testedBase !== current.object.sha || testedHead !== run.head_sha) {
    return refuse(`\`${baseRef}\` has changed since the test. Update the branch ("Update branch").`);
  }

  try {
    execFileSync(
      process.execPath,
      [".github/scripts/commit-lint.mjs", "--title", info.title, "--range", `${testedBase}..${run.head_sha}`],
      { encoding: "utf8", stdio: "pipe" },
    );
  } catch (error) {
    const output = `${error.stderr ?? error.message}`.trim();
    return refuse(`Title or commits violate Conventional Commits:\n\n\`\`\`\n${output}\n\`\`\``);
  }

  // GitHub lists at most 3000 files, anything beyond could not be checked.
  if (info.changed_files > 3000 || (await changesPipeline())) {
    return refuse("The PR changes the pipeline (`.github/`) or is too large to check. Merge it yourself.");
  }

  try {
    await github(`pulls/${pr}/merge`, { method: "PUT", body: { merge_method: "merge", sha: run.head_sha } });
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
