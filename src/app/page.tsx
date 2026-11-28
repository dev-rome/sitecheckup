import Form from "next/form";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { STATUS_COLOR } from "@/components/grade-ring";
import { sampleReport } from "@/data/sample-report";
import { formatMoney } from "@/lib/format";
import { gradeFor } from "@/lib/grade";
import { businessTypes, site } from "@/lib/site";
import { statusFor } from "@/lib/status";

const checks = [
  {
    title: "Speed",
    body: "How fast your site loads on a phone, measured by Google.",
  },
  {
    title: "Easy to book",
    body: "Can customers call, book or ask for a quote in one tap?",
  },
  {
    title: "Accessibility",
    body: "Can people with low vision or a screen reader use it? See it through their eyes.",
  },
  {
    title: "Findability and trust",
    body: "Google basics, security warning, hours, and signs the site looks abandoned.",
  },
];

const fieldClass =
  "w-full rounded-[10px] border-[1.5px] border-field bg-white px-4 text-ink placeholder:text-muted";

export default function Home() {
  return (
    <>
      <SiteHeader>
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center gap-x-6 text-[15px]"
        >
          <a
            href="#how"
            className="flex min-h-11 items-center text-ink-soft hover:text-ink"
          >
            How it works
          </a>
          <Link
            href="/report"
            className="flex min-h-11 items-center text-ink-soft hover:text-ink"
          >
            Sample report
          </Link>
          <a
            href="#about"
            className="flex min-h-11 items-center text-ink-soft hover:text-ink"
          >
            About
          </a>
        </nav>
      </SiteHeader>

      <main id="main">
        <section className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:pt-20">
          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
            <p className="animate-rise text-sm font-semibold tracking-[0.06em] text-trust uppercase">
              Free website check for local businesses
            </p>
            <h1 className="animate-rise font-display text-[2.5rem] leading-[1.05] font-bold tracking-[-0.02em] [animation-delay:80ms] sm:text-5xl lg:text-[3.5rem]">
              See what your website is costing you.
            </h1>
            <p className="max-w-[560px] animate-rise text-lg leading-relaxed text-muted [animation-delay:160ms] sm:text-[19px]">
              Paste your website. In about 20 seconds you’ll get a grade, an
              estimate of the customers you may be losing each month, and the
              three fixes that matter most.
            </p>

            <Form
              action="/check"
              className="flex max-w-[600px] animate-rise flex-col gap-4 rounded-2xl border border-line bg-white p-5 [animation-delay:240ms] sm:p-6"
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor="site" className="text-sm font-semibold">
                  Your website
                </label>
                <input
                  id="site"
                  name="url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  placeholder="joesplumbing.com"
                  className={`${fieldClass} min-h-[52px] text-[17px]`}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="type" className="text-sm font-semibold">
                  Type of business
                </label>
                <select
                  id="type"
                  name="type"
                  defaultValue="home-services"
                  className={`${fieldClass} min-h-12 text-base`}
                >
                  {businessTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <details className="text-[15px] text-ink-soft">
                <summary className="flex min-h-11 cursor-pointer items-center font-medium">
                  Fine-tune the estimate (optional)
                </summary>
                <div className="flex flex-wrap gap-3 pt-2">
                  <div className="flex flex-[1_1_200px] flex-col gap-1.5">
                    <label
                      htmlFor="visitors"
                      className="text-sm font-semibold text-ink"
                    >
                      Visitors per month
                    </label>
                    <input
                      id="visitors"
                      name="visitors"
                      inputMode="numeric"
                      placeholder="400"
                      className={`${fieldClass} min-h-12`}
                    />
                  </div>
                  <div className="flex flex-[1_1_200px] flex-col gap-1.5">
                    <label
                      htmlFor="value"
                      className="text-sm font-semibold text-ink"
                    >
                      Average job value ($)
                    </label>
                    <input
                      id="value"
                      name="value"
                      inputMode="numeric"
                      placeholder="450"
                      className={`${fieldClass} min-h-12`}
                    />
                  </div>
                </div>
              </details>
              <button
                type="submit"
                className="min-h-[54px] lift cursor-pointer rounded-[10px] bg-trust text-[17px] font-semibold text-white hover:bg-trust-dark"
              >
                Check my site
              </button>
              <p className="text-center text-sm text-muted">
                Free, no sign-up. Or{" "}
                <Link
                  href="/report"
                  className="text-trust underline hover:text-trust-dark"
                >
                  see a sample report
                </Link>
                .
              </p>
            </Form>
          </div>

          <SampleCard />
        </section>

        <section id="how" className="scroll-mt-4 border-y border-line bg-white">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-8 px-4 py-16 sm:px-6">
            <h2 className="font-display text-[1.75rem] font-bold sm:text-[2.125rem]">
              What we check
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
              {checks.map((c) => (
                <li
                  key={c.title}
                  className="flex animate-reveal flex-col gap-2 rounded-[14px] border border-line p-5"
                >
                  <h3 className="text-lg font-semibold">{c.title}</h3>
                  <p className="leading-normal text-muted">{c.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="about"
          className="mx-auto flex max-w-[1120px] scroll-mt-4 flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6"
        >
          <p className="flex-[1_1_480px] leading-relaxed text-muted">
            Built by <strong className="text-ink">{site.ownerName}</strong>, a
            web developer who helps local businesses get more bookings from
            their websites. Every number in your report shows how it was worked
            out.
          </p>
          <a
            href={site.bookingUrl}
            className="inline-flex min-h-12 lift items-center rounded-[10px] border-[1.5px] border-trust px-5 font-semibold text-trust hover:text-trust-dark"
          >
            Book a free 15-minute call
          </a>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

/** Preview of a finished report, built from the same sample data as /report. */
function SampleCard() {
  const r = sampleReport;
  const level = statusFor(r.score).level;
  const problems = r.findings
    .filter((f) => f.status !== "passed")
    .sort((a, b) =>
      a.status === b.status ? 0 : a.status === "serious" ? -1 : 1,
    )
    .slice(0, 3);

  return (
    <div
      aria-hidden="true"
      className="flex min-w-0 flex-[1_1_320px] animate-rise justify-center [animation-delay:320ms]"
    >
      <div className="flex w-full max-w-[360px] flex-col gap-[18px] rounded-[20px] border border-line bg-white p-6 shadow-[0_12px_32px_rgb(20_33_61/0.08)]">
        <div className="flex items-center gap-4">
          <div
            className="flex size-[76px] flex-none items-center justify-center rounded-full border-8 font-display text-3xl font-bold"
            style={{ borderColor: STATUS_COLOR[level] }}
          >
            {gradeFor(r.score)}
          </div>
          <div>
            <div className="font-semibold">{r.site}</div>
            <div className="text-sm text-muted">
              Overall score {r.score} / 100
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-bad-bg p-4">
          <div className="text-[13px] font-semibold text-bad">
            Estimated lost revenue
          </div>
          <div className="font-display text-[1.625rem] font-bold">
            <span className="whitespace-nowrap">
              {formatMoney(r.revenue.low)}–{formatMoney(r.revenue.high)}
            </span>{" "}
            <span className="text-lg font-medium whitespace-nowrap text-muted">
              / mo
            </span>
          </div>
        </div>
        <ol className="flex flex-col gap-2.5 text-sm">
          {problems.map((f, i) => (
            <li
              key={f.id}
              className="flex animate-rise items-center gap-2.5"
              style={{ animationDelay: `${400 + i * 80}ms` }}
            >
              <span
                className="flex size-[22px] flex-none items-center justify-center rounded-full text-xs font-bold text-white"
                style={{
                  background: f.status === "serious" ? "#B42318" : "#B45309",
                }}
              >
                {i + 1}
              </span>
              {f.title}
            </li>
          ))}
        </ol>
        <div className="text-xs text-muted">
          Sample report · fictional business
        </div>
      </div>
    </div>
  );
}
