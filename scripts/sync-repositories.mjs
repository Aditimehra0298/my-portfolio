import { mkdir, writeFile } from "node:fs/promises";

const username = process.env.GITHUB_USERNAME ?? "Aditimehra0298";
const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchRepositories() {
  const repositories = [];
  let page = 1;

  while (true) {
    const url = token
      ? `https://api.github.com/user/repos?visibility=all&affiliation=owner&sort=updated&per_page=100&page=${page}`
      : `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&page=${page}`;
    const response = await fetch(url, { headers });

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}: ${await response.text()}`);
    }

    const batch = await response.json();
    repositories.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }

  return repositories;
}

const excluded = new Set(
  (process.env.EXCLUDE_REPOS ?? "my-portfolio")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean),
);

const repositories = await fetchRepositories();
const projects = repositories
  .filter((repo) => repo.owner?.login?.toLowerCase() === username.toLowerCase())
  .filter((repo) => !excluded.has(repo.name))
  .filter((repo) => repo.size > 0)
  .map((repo) => ({
    name: repo.name,
    description: repo.description,
    url: repo.html_url,
    homepage: repo.homepage || null,
    language: repo.language,
    topics: repo.topics ?? [],
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    visibility: repo.visibility ?? (repo.private ? "private" : "public"),
    archived: repo.archived,
    fork: repo.fork,
    updatedAt: repo.updated_at,
  }))
  .sort((a, b) => {
    if (a.archived !== b.archived) return a.archived ? 1 : -1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

await mkdir("src/data", { recursive: true });
await writeFile(
  "src/data/repositories.json",
  `${JSON.stringify(
    {
      username,
      syncedAt: new Date().toISOString(),
      projects,
    },
    null,
    2,
  )}\n`,
);

console.log(`Synced ${projects.length} repositories for ${username}.`);
