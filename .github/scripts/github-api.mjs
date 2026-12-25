/** Kleiner Zugriff auf die GitHub-REST-API für die Pipeline-Skripte. Ohne Abhängigkeiten. */
const API = process.env.GITHUB_API_URL || "https://api.github.com";

export async function github(path, { method = "GET", body } = {}) {
  const response = await fetch(`${API}/repos/${process.env.GITHUB_REPOSITORY}/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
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

export async function pullFiles(number) {
  const files = [];
  for (let page = 1; ; page++) {
    const chunk = await github(`pulls/${number}/files?per_page=100&page=${page}`);
    files.push(...chunk);
    if (chunk.length < 100) return files;
  }
}

export const touchesPipeline = (files) =>
  files.some((file) => [file.filename, file.previous_filename].some((name) => name?.startsWith(".github/")));
