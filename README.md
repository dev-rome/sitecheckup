# SiteCheckup

![SiteCheckup: see what your website is costing you](docs/banner.png)

A free website audit for local businesses. Paste a site and get a grade, an estimate of the customers it may be losing each month, and the three fixes that matter most, plus an accessibility simulator and a screen-reader view.

**Live site:** https://sitecheckup-delta.vercel.app

**Sample report:** https://sitecheckup-delta.vercel.app/report

**Case study:** [How I built it](docs/case-study.md)

> Concept project for my portfolio. Joe's Plumbing, the sample business, is fictional. Reports on real businesses are never published without the owner's permission.

## Highlights

- **Audit engine:** 22 checks across speed, findability, trust, accessibility and how easy it is to book. Our own checks read the page's HTML while Google's Lighthouse test runs alongside, and progress streams back as each part really finishes.
- **Honest numbers:** every score says where it came from ("from Google Lighthouse" or "our check"). Anything a check couldn't decide is listed under **Not checked**, never counted as a pass or fail. The revenue estimate is a low–high range that shows its working.
- **Safe fetching:** the server does all the fetching. Private and internal addresses are blocked, every redirect is checked again (5 at most), pages are capped at 2 MB, and our fetches stop after 10 seconds and Google's test after 60.
- **See it through their eyes:** the first screen of the home page on a phone (Google's screenshot, so none of the site's code runs) through red-green and blue-yellow colour blindness, no colour and blurred vision.
- **Screen-reader view:** what a screen reader announces as a visitor jumps through the headings, landmarks, links, buttons, images and form fields, with the problems flagged.
- **Fair limits:** 5 checks every 10 minutes per visitor (Vercel firewall), 10 a day per visitor and 500 a day for the site (Upstash Redis). Visitors are counted by a keyed hash of their IP address, never the address itself, and on Vercel the limit fails closed.
- **Reports to keep:** Save as PDF prints every tab. SiteCheckup itself has link previews, a sitemap and robots.txt.
- **Accessible:** WCAG AA contrast, keyboard support, never colour alone (every score has a word and an icon), and animations turn off for anyone with reduced motion set.
- **Tested:** 616 unit tests; each check is a small pure function with its own tests. CI runs lint, typecheck, format check and tests on every pull request.

## Lighthouse (mobile, PageSpeed Insights)

| Page   | Performance | Accessibility | Best Practices | SEO |
| ------ | :---------: | :-----------: | :------------: | :-: |
| Home   |     97      |      100      |      100       | 100 |
| Report |     100     |      100      |      100       | 100 |

Desktop scored 98–100 in every category. Measured on 6 December 2026.

## Tech stack

Next.js 16 (App Router, Server Components, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Cheerio · Google PageSpeed Insights API · Upstash Redis · Vitest · GitHub Actions · Vercel

## Getting started

```bash
git clone https://github.com/dev-rome/sitecheckup.git
cd sitecheckup
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Everything runs without keys: Google's checks are skipped and the daily limits are off locally. `.env.local` is never committed.

### Environment variables

| Variable                               | Used for                                                                 | Without it                                                    |
| -------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `PAGESPEED_API_KEY`                    | Google's checks: speed, colour contrast, SEO and the phone screenshot    | Google's checks are skipped; the rest of the audit still runs |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Daily limits (Upstash Redis; adding it to the Vercel project sets these) | Locally, checks run; on Vercel, checks stop                   |
| `RATE_LIMIT_SECRET`                    | Keys the hash of visitors' IP addresses (`openssl rand -base64 32`)      | Same as above                                                 |

### Scripts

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

The site runs the same audit through `POST /api/audit`. It only accepts requests from SiteCheckup's own pages, checks the address and numbers before anything runs, then streams one JSON line as each part finishes and a last line with the report (or a plain-English error). The home form sends visitors to `/check`, which runs it, shows each part as it finishes, then shows the report. If the daily limit can't be checked (Upstash or its secret missing, down or too slow), checks stop on Vercel with a “try again in a few minutes” message; locally they run, so a fresh clone works without Upstash.

A category with too few checks isn't scored, and the grade then rescales the others and says so. Without Google's test there's no screenshot for the simulator, and a page built by scripts has no screen-reader list; each tab says so.

The script runs the TypeScript directly with Node 24+ (no build step): `scripts/register-paths.mts` maps the `@/` imports to `src/`. That's why `tsconfig.json` sets `erasableSyntaxOnly`, which keeps the code to TypeScript that Node can run as is.

## Project structure

```
src/
  app/                 Routes, metadata, link-preview image, sitemap, robots.txt
    api/audit/         Audit endpoint (streams progress, then the report)
    check/             Live check page
    report/            Sample report
  components/          Home, check, progress, report and simulator sections
  data/                Joe's Plumbing sample report and home page copy
  lib/
    audit/             Safe fetching, the checks, PageSpeed, building the report
    rate-limit/        Daily limits, visitor hashing, limit messages
  styles/              Design tokens, section animations, print and reduced motion
scripts/               The checkup command
```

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

## Credits

- **Fonts:** Space Grotesk and Inter via Google Fonts, and Geist in the link-preview image (SIL Open Font License).
