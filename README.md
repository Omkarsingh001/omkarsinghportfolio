# Omkar Singh Portfolio

The existing static site (`index.html`) and Vercel serverless functions in `api/` remain available. A React + Vite version is available as a review preview at `/react-preview.html`; the root page and Vercel deployment are unchanged until the React cutover is approved. The React preview uses `public/profile.png` for the portrait and automatically loads all non-fork public repositories from the configured GitHub account.

## Run the React preview

Requires Node.js `20.19+` or `22.12+` (the current Vite requirement).

```sh
npm install
npm run dev
```

Open [http://localhost:3002/react-preview.html](http://localhost:3002/react-preview.html).

Build and preview the production bundle:

```sh
npm run build:react
npm run preview:react
```

The React version is built to `dist/react-preview.html`. Vite's local server does not run Vercel functions, so the portfolio assistant uses its built-in FAQ fallback locally; API-backed answers, live stats, and contact sending require the Vercel runtime and their respective configuration.

The React profile and project details are in `src/config.js`, including GitHub, LinkedIn, email, and quote. Project titles and repository cards link directly to their GitHub projects. The existing static site still uses the `CONFIG` block in `index.html`.

## What updates itself
| Section | Source | How |
|---|---|---|
| LeetCode stats (solved, rank, contests, recent) | LeetCode GraphQL | `/api/leetcode`, cached 1h |
| GitHub contribution heatmap, streak | GitHub | `/api/github`, cached 1h |
| Latest repos + featured-project stars/updated date | GitHub REST API | in the browser, on every visit |

## Edit your details
For the existing static site, open `index.html` and change its `CONFIG` block. For the React preview, edit `src/config.js` (name, bio, GitHub, **LeetCode username**, projects, skills).
Optional for the current static page: add a photo at `assets/profile.jpg`.

## Deploy
Vercel builds the React site with `npm run build:react`, serves `dist`, and rewrites `/` to `/react-preview.html`. The `api/` serverless functions remain available.

Set these in Vercel > Project Settings > Environment Variables:
- `RESEND_API_KEY` and `CONTACT_TO`: enable contact-form delivery.
- `ANTHROPIC_API_KEY`: enables live Ask AI answers; without it, the portfolio FAQ fallback remains available.
- `GITHUB_TOKEN` (optional): improves reliability of the contribution graph.

Add `omkarsinghportfolio.com` in Vercel > Settings > Domains, then configure the DNS records Vercel provides at the domain registrar. Every deployment to production updates the assigned domains.
