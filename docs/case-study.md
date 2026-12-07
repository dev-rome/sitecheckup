# SiteCheckup — Case Study

Dec 6, 2026 · Jerome Haynes

## Overview

SiteCheckup is a free website audit for local businesses that I designed and built solo. A visitor pastes their address and, in under a minute, gets a letter grade, an estimate of the customers the site may be losing each month, the three fixes that matter most, an accessibility simulator and a screen-reader view. It's live on Vercel and scores 97–100 in every Lighthouse category.

- **Live site:** [sitecheckup-delta.vercel.app](https://sitecheckup-delta.vercel.app)
- **Sample report:** [sitecheckup-delta.vercel.app/report](https://sitecheckup-delta.vercel.app/report)
- **Code:** [github.com/dev-rome/sitecheckup](https://github.com/dev-rome/sitecheckup)
- **Role:** design, front end, back end, deployment, testing
- **Stack:** Next.js 16 (App Router, Server Components, Cache Components), React 19, TypeScript, Tailwind CSS v4, Cheerio, Google PageSpeed Insights API, Upstash Redis, Vitest, GitHub Actions

It's my third portfolio piece and my lead-generation tool: I run it on local businesses, send the owner their report, and offer to fix what it found. Joe's Plumbing, the sample business, is fictional.

**30-second pitch:** "Paste your website and see what it's costing you. I built a tool that checks a local business's site the way a customer meets it: on a phone, in a hurry, maybe with a screen reader. It runs 22 checks alongside Google's Lighthouse test and streams the results as they finish. Every number says where it came from, and anything it couldn't check is listed instead of guessed. The server fetches strangers' addresses safely, the daily limits fail closed, and it scores 97 to 100 on Lighthouse with 616 unit tests in CI."

## Goals and constraints

The brief's first rule: if a plumber can't understand the report in 30 seconds on a phone, it's not done.

| Goal              | What it meant in practice                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Owner first       | Plain English first, technical detail behind "Show details"; every finding has "what this means" and "how to fix it" |
| Honest numbers    | Every score names its source; the revenue estimate is a range with its working shown; no scare tactics               |
| Safe              | The server does all fetching, never runs the audited site's code, and limits how much anyone can use it              |
| Accessible        | WCAG AA contrast, keyboard support, never colour alone, animations off for reduced motion                            |
| Fast              | Lighthouse 95+ in every category, accessibility 100                                                                  |
| Low cost          | Free tiers only: Vercel Hobby, Upstash's free plan and a free PageSpeed key                                          |
| A real sales tool | A report I can send an owner, saved as a PDF, with a booking link                                                    |

## Key decisions

Most decisions came from one rule: a check reports only what it can see, with evidence, or says it can't tell.

1. **The server does every fetch.** The browser only calls `/api/audit`. The fetcher refuses private and internal addresses, re-checks the address at connect time (DNS can point anywhere), re-validates every redirect (5 at most), caps pages at 2 MB and stops after 10 seconds. A stranger can't use it to reach the server's own network.
2. **"Not checked" instead of a guess.** A page built by scripts, a link that refused our visit or Google's test failing all go under **Not checked**, never counted as a pass or a fail. A category with too few checks isn't scored, and the grade rescales the rest and says so.
3. **Numbers are calculated, never typed.** The approved mockup showed D / 64, but its category scores weighted to 58.85, an F. Grades, scores and the revenue range now come from one set of tested functions, and a test reproduces the sample report's $1,130–$2,650 from its score.
4. **One check, one small pure function.** Each of the 22 checks takes the page and returns a result with evidence, and has its own tests. Scores, fixes and the estimate all read the same results.
5. **Real progress, streamed.** Google's test can take a minute, so the API streams one JSON line as each part finishes. The check page shows what really happened, not a fake progress bar.
6. **The simulator uses Google's screenshot.** Loading the visitor's site inside ours would run its code and be blocked by many sites. Google's test already returns a phone screenshot, so the colour-blindness and blur views filter that picture instead.
7. **One rule for the check and the view.** The screen-reader view names elements by the W3C's HTML mapping rules and reuses the image and form-label checks, so the list and the findings can't disagree.
8. **Limits that fail closed.** A firewall rule allows 5 checks per visitor every 10 minutes; Upstash Redis allows 10 a day per visitor and 500 for the site. Visitors are counted by a keyed hash of their IP address. On Vercel, if the limit can't be checked, checks pause instead of running unlimited.
9. **PDF from the browser.** A print stylesheet puts every report tab on its own page, so "Save as PDF" needs no extra service.

![Architecture: the browser, Next.js on Vercel, and three outside services](architecture.png)

The browser never talks to the audited site, Google or Redis; the API route checks every request first, and the audit engine holds the only route out.

## Challenges and how I solved them

The most useful lessons came from running checks against real sites, and from reviewing the page in conditions I hadn't designed for.

| Problem                                                       | Cause                                                                     | Fix                                                                            | Lesson                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Phone, hours and year checks read "PlumbingCall"              | `.text()` joins neighbouring blocks with no space                         | A page reader that adds breaks after block elements                            | A test caught it; read text the way a person sees it                  |
| A real plumbing site showed "12 form fields have no label"    | They were hidden tracking fields, hidden by a CSS class we don't apply    | Treat common hiding classes as hidden unless shown at some screen size         | Open the HTML before trusting a failure on a real site                |
| A 503 counted as a broken link                                | 502–504 are often temporary or bot protection                             | Only 404, 410, 500 or a redirect loop is broken; the rest is "couldn't check"  | Don't blame a site for a hiccup                                       |
| A 2,549 ms load showed as "2.5 s" yet was marked worth fixing | Rounding down put the value on the limit                                  | Shown values round up, with float noise removed first                          | Round so the claim stays true                                         |
| A missing domain said "couldn't reach" on Vercel              | Vercel's lookup fails with EBUSY, not ENOTFOUND                           | A log line found the code; DNS is now asked directly before saying "not found" | Confirm an unclear error before a definite message                    |
| Content stayed invisible on a sideways phone                  | Animations waited for 30% of a section, which tall sections never reached | Trigger by position in the window instead                                      | Never gate visibility on a share of an element taller than the screen |
| With reduced motion, a pale band stayed on the hero card      | The finished look lived only in the keyframes                             | The resting style is the finished look                                         | Review the page with animations off                                   |
| A printed report showed only the open tab                     | Tailwind hides `[hidden]` with `!important`                               | Inactive tabs use classes that print                                           | Check print in a real PDF, not by reading CSS                         |
| The check page had to stay out of search results              | Blocking it in robots.txt would stop crawlers reading its noindex tag     | robots.txt blocks only `/api/`; `/check` keeps its noindex tag                 | Don't block a noindex page                                            |
| Upstash timeouts let checks through                           | Its timeout answer reports `success: true`, so nothing is thrown          | A timeout counts as unavailable, and on Vercel checks pause                    | Check a library's failure answers, not just its errors                |
| Preview checks used up production's daily total               | Both share one Redis database                                             | Key names include the environment                                              | Namespace shared infrastructure                                       |

## Results

The live site scores 97–100 in every Lighthouse category on mobile and desktop, with 100 for accessibility on both pages.

| Page (mobile, PageSpeed Insights) | Performance | Accessibility | Best Practices | SEO |
| --------------------------------- | ----------- | ------------- | -------------- | --- |
| Home                              | 97          | 100           | 100            | 100 |
| Report                            | 100         | 100           | 100            | 100 |

- **Speed:** on mobile, the home page's main content shows in 1.4 s, with no layout shift and 40 ms of blocking time. The points it loses come from Next.js's own React bundle and the hero animations, so I left them.
- **Real checks:** 12 to 34 seconds with Google's test. The W3C's accessibility demo scores F / 57 before its fixes and D / 67 after, which matches what the demo was built to show.
- **Tests:** 616 unit tests, run with lint, typecheck and a format check on every pull request.
- **Security:** server-only keys, an SSRF guard checked again at connect time, validated input, no audited code run in our page, and three layers of limits that fail closed.
- **Cost:** free tiers for hosting, Redis and PageSpeed; one Google call per check.
- **Process:** about 65 pull requests, each with CI and a Vercel preview, and a running notes file of 80-plus bugs and decisions that this case study is written from.

## What I'd do next

The biggest gap is that a report disappears when the page closes; a version for real clients would start with saving them.

1. **Saved reports and accounts:** a link an owner can come back to, and a list of the sites I've checked (version 2 in the brief).
2. **Re-checks:** run a site again after fixes and show what changed.
3. **The real booking link:** the "Free website review" button still points at a placeholder until the Cal.com event exists.
4. **Browser tests:** Playwright and axe for the full check flow, alongside the unit tests.
5. **Match the brief's fetch limits:** the brief says 3 MB, 15 s and 90 s; the code uses 2 MB, 10 s and 60 s. Either is defensible, but they should agree.
6. **More local signals:** a Google Business Profile check, which matters more to a plumber than most of Lighthouse.
