# SiteCheckup

A free website audit for local businesses. Paste a site and get a grade, an estimate of the customers it may be losing each month, and the three fixes that matter most, plus an accessibility simulator and a screen-reader view.

> Status: milestones 1–8 done; milestone 9 (case study, video, portfolio) is next. See the plan below.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Vitest, ESLint, Prettier, GitHub Actions, Vercel.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Google's checks (speed, colour contrast, SEO) need a free PageSpeed Insights API key. Copy `.env.example` to `.env.local` and add yours. `.env.local` is never committed. Without a key, Google’s checks are skipped and the rest of the audit still runs.

| Script                           | What it does                                        |
| -------------------------------- | --------------------------------------------------- |
| `npm run dev`                    | Start the dev server                                |
| `npm run build`                  | Production build                                    |
| `npm run lint`                   | ESLint                                              |
| `npm run typecheck`              | Generate route types, then `tsc` (runs in CI)       |
| `npm run format`                 | Format with Prettier                                |
| `npm run format:check`           | Check formatting (runs in CI)                       |
| `npm test`                       | Unit tests with Vitest (runs in CI)                 |
| `npm run checkup -- example.com` | Run the audit engine on a site and print the report |

## Try the audit engine

```bash
npm run checkup -- yoursite.com --type home-services
```

This runs our own checks and Google's PageSpeed test (on a simulated phone) at the same time, the way the site does. It prints the grade, the five category scores and where each comes from, the estimated monthly loss with its working, the top three fixes, and every finding with what it means, how to fix it and the evidence. `--type` picks the business type for the estimate (`home-services`, `barbershop`, `salon`, `restaurant`, `dental`, `retail` or `other`, the default). Google's test can take up to a minute.

The site runs the same audit through `POST /api/audit`. It only accepts requests from SiteCheckup's own pages, checks the address and numbers before anything runs, then streams one JSON line as each part finishes and a last line with the report (or a plain-English error). The home form sends visitors to `/check`, which runs it, shows each part as it really finishes, then shows the report. Each visitor can run 5 checks every 10 minutes (a Vercel firewall rule) and 10 a day, with 500 a day for the whole site. The daily counts live in Upstash Redis, keyed by a keyed hash of the visitor’s IP address (never the address itself), kept apart for preview and production, and expire after the day. If the limit can’t be checked (Upstash or its secret missing, down or too slow), checks stop on Vercel with a “try again in a few minutes” message; locally they run, so a fresh clone works without Upstash.

Results are only what the checks could see. Anything they couldn't decide (a page built by scripts, a link that refused our visit, Google's test not running) is listed under **Not checked**, and is never counted as a pass or a fail. A category with too few checks isn't scored, and the grade then rescales the others and says so.

Each report has two more tabs. **See it through their eyes** shows the first screen of the home page on a phone (the screenshot from Google's test, so nothing from the site loads in ours) through red-green and blue-yellow colour blindness, no colour and blurred vision. **Screen-reader view** lists what a screen reader announces as a visitor jumps through the page's headings, landmarks, links, buttons, images and form fields, named by the W3C's HTML mapping rules and worked out from the HTML, with the same problems our checks flag. Without Google's test there's no screenshot, and a page built by scripts has no list; each tab says so.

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
- [x] 5. Audit engine, part 2: PageSpeed, accessibility, scoring, revenue model
- [x] 6. Connect the UI to the API
- [x] 7. Accessibility simulator and screen-reader view
- [x] 8. Rate limits, PDF, SEO, final Lighthouse pass
- [ ] 9. Case study, video, portfolio

## Notes

Bugs, fixes and decisions are logged in [`docs/notes.md`](docs/notes.md) as the project goes, for the case study.
