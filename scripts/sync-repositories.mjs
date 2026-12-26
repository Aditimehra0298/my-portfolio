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

function summarizeReadme(markdown) {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const paragraphs = [];
  let paragraph = [];
  let inCodeBlock = false;

  const saveParagraph = () => {
    if (paragraph.length > 0) {
      paragraphs.push(paragraph.join(" ").replace(/\s+/g, " ").trim());
      paragraph = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^(```|~~~)/.test(line)) {
      saveParagraph();
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    if (
      !line ||
      /^#{1,6}\s/.test(line) ||
      /^[-*_]{3,}$/.test(line) ||
      /^</.test(line) ||
      /^\[?!?\[/.test(line) ||
      /^!\[/.test(line)
    ) {
      saveParagraph();
      continue;
    }

    const text = line
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]*>/g, "")
      .replace(/[`*_~]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    if (text) paragraph.push(text);
  }
  saveParagraph();

  const summary = paragraphs.find((text) => {
    if (text.length < 24) return false;
    return !/^(?:this readme would normally document|this template provides a minimal setup|currently,? two official plugins are available|the react compiler is not enabled on this template|quick summary version learn markdown|summary of set up configuration dependencies|writing tests code review|repo owner or admin|open\s+(?:https?:\/\/|\[)|[-*]?\s*(?:npm|yarn|pnpm|bun|pip|python|docker)\s+(?:install|run|start|build)\b)/i.test(
      text,
    ) &&
      !/(?:^|\s)(?:npm|yarn|pnpm|bun)\s+(?:run|install|start|build)\b/i.test(text) &&
      !/@vitejs\/plugin-(?:react|react-swc)|fast refresh/i.test(text);
  });
  if (!summary) return null;
  if (summary.length <= 280) return summary || null;

  const shortened = summary.slice(0, 277);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 200 ? lastSpace : 277).trimEnd()}...`;
}

async function fetchReadmeFromApi(repo) {
  const url = `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/readme`;
  const response = await fetch(url, {
    headers: { ...headers, Accept: "application/vnd.github.raw+json" },
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Could not fetch README for ${repo.full_name}: GitHub API returned ${response.status}`);
  }

  return summarizeReadme(await response.text());
}

async function fetchReadmeDescription(repo) {
  if (repo.private) return fetchReadmeFromApi(repo);

  const filenames = [
    "README.md",
    "README.MD",
    "Readme.md",
    "readme.md",
    "README.markdown",
    "README.rst",
    "README.txt",
    "README",
  ];

  for (const filename of filenames) {
    const url = `https://raw.githubusercontent.com/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/${encodeURIComponent(repo.default_branch)}/${filename}`;
    let response;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetch(url);
      if (response.status !== 429 && response.status < 500) break;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }

    if (response.status === 404) continue;
    if (response.status >= 500) return fetchReadmeFromApi(repo);
    if (!response.ok) {
      throw new Error(`Could not fetch README for ${repo.full_name}: ${response.status}`);
    }

    return summarizeReadme(await response.text());
  }

  return fetchReadmeFromApi(repo);
}

const excluded = new Set(
  (process.env.EXCLUDE_REPOS ?? "my-portfolio")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean),
);

const repositories = await fetchRepositories();
const eligibleRepositories = repositories
  .filter((repo) => repo.owner?.login?.toLowerCase() === username.toLowerCase())
  .filter((repo) => !excluded.has(repo.name))
  .filter((repo) => repo.size > 0)
  // repositories.json is committed and published, so private repos stay out.
  .filter((repo) => !repo.private);

const projects = [];
for (let index = 0; index < eligibleRepositories.length; index += 5) {
  const batch = await Promise.all(
    eligibleRepositories.slice(index, index + 5).map(async (repo) => ({
      name: repo.name,
      description: repo.description?.trim() || (await fetchReadmeDescription(repo)),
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
    })),
  );
  projects.push(...batch);
}

projects.sort((a, b) => {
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
