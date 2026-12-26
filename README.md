# Developer Portfolio

A Next.js portfolio featuring selected, documented GitHub projects.

## Features

- Fetches owned public and, with a token, private repositories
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

For public repositories only, no token is required. To include private repositories, create a fine-grained GitHub personal access token with read access to repository metadata and contents, then set `GITHUB_TOKEN` in `.env.local`.

## Deployment

Run `npm run build`, set `GITHUB_TOKEN` and `GITHUB_USERNAME` as environment variables if private repositories are needed, and deploy the generated Next.js app to your preferred host.
