# SiteCheckup

A free website audit for local businesses. Paste a site and get a grade, an estimate of the customers it may be losing each month, and the three fixes that matter most, plus an accessibility simulator and a screen-reader view.

> Status: milestones 1–4 done; milestone 5 (audit engine, part 2) is next. See the plan below.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Vitest, ESLint, Prettier, GitHub Actions, Vercel.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Google's checks (speed, colour contrast, SEO) need a free PageSpeed Insights API key. Copy `.env.example` to `.env.local` and add yours. `.env.local` is never committed. Without a key, Google’s checks are skipped and the rest of the audit still runs.

| Script                           | What it does                                          |
| -------------------------------- | ----------------------------------------------------- |
| `npm run dev`                    | Start the dev server                                  |
| `npm run build`                  | Production build                                      |
| `npm run lint`                   | ESLint                                                |
| `npm run typecheck`              | Generate route types, then `tsc` (runs in CI)         |
| `npm run format`                 | Format with Prettier                                  |
| `npm run format:check`           | Check formatting (runs in CI)                         |
| `npm test`                       | Unit tests with Vitest (runs in CI)                   |
| `npm run checkup -- example.com` | Run the audit engine on a site and print the findings |

## Try the audit engine

```bash
npm run checkup -- yoursite.com
```

This fetches the site's home page the same safe way the app will, runs every check, and prints the findings by category, each with what it means, how to fix it and the evidence. It runs on your machine only: there's no public endpoint until rate limits exist (milestone 8).

Results are only what the checks could see. Anything they couldn't decide (a page built by scripts, a link that refused our visit) is listed under **Not checked**, and is never counted as a pass or a fail. Speed and colour contrast come from Google in milestone 5, so they aren't in this list yet.

It runs the TypeScript directly with Node 24+ (no build step): `scripts/register-paths.mts` maps the `@/` imports to `src/`. That's why `tsconfig.json` sets `erasableSyntaxOnly`, which keeps the code to TypeScript that Node can run as is.

## Workflow

Every change goes on a feature branch and a pull request. CI (lint, typecheck, format check, tests) and a Vercel preview must pass before a squash merge. Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## Troubleshooting

After updating packages, stop `npm run dev`, delete the `.next` folder (`rm -rf .next`) and start it again. Turbopack caches `node_modules` between runs, so an old copy of a package can keep running and fail with "Cannot find module".

## Milestones

- [x] 0. Plan: brief and design concept
- [x] 1. Setup: repo, tooling, CI, first deploy
- [x] 2. Static UI from the mockups
- [x] 3. Sample report (fictional demo business)
- [x] 4. Audit engine, part 1: safe fetching and our own checks
- [ ] 5. Audit engine, part 2: PageSpeed, accessibility, scoring, revenue model
- [ ] 6. Connect the UI to the API
- [ ] 7. Accessibility simulator and screen-reader view
- [ ] 8. Rate limits, PDF, SEO, final Lighthouse pass
- [ ] 9. Case study, video, portfolio

## Notes

Bugs, fixes and decisions are logged in [`docs/notes.md`](docs/notes.md) as the project goes, for the case study.
