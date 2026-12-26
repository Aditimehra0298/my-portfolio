# Developer Portfolio

A Next.js portfolio featuring selected, documented GitHub projects.

## Features

- Fetches owned public repositories (private ones are never written to the data file)
- 3D "How I work" scroll journey and a 3D map of all public projects
- Uses README summaries when GitHub descriptions are missing and skips empty repositories
- Highlights a curated selection of public projects instead of listing every repository
- Displays repository descriptions, languages, topics, and demo links
- Includes search and responsive project cards
- Syncs daily and on pushes through GitHub Actions

## Local setup

```bash
npm install
cp .env.example .env.local
npm run sync
npm run dev
```

No token is required. You can set `GITHUB_TOKEN` in `.env.local` to raise the GitHub API rate limit; private repositories are still left out.

## Deployment

Run `npm run build`, set `GITHUB_TOKEN` and `GITHUB_USERNAME` as environment variables if you want a higher API rate limit, and deploy the generated Next.js app to your preferred host.
