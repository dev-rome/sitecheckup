import { AuditForm } from "@/components/home/audit-form";
import { SampleCard } from "@/components/home/sample-card";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

export function Hero() {
  return (
    <section
      className={`${PAGE_CONTAINER} grid items-center gap-12 pt-12 pb-16 lg:grid-cols-12 lg:pt-20`}
    >
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
        <p className="animate-rise text-sm font-semibold tracking-wider text-trust uppercase">
          Free website check for local businesses
        </p>
        <h1 className="animate-rise font-display text-4xl font-bold tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-6xl">
          See what your website is costing you.
        </h1>
        <p className="max-w-140 animate-rise text-lg leading-relaxed text-muted [animation-delay:160ms] sm:text-xl">
          Paste your website. In about 20 seconds you’ll get a grade, an
          estimate of the customers you may be losing each month, and the three
          fixes that matter most.
        </p>
        <AuditForm />
      </div>
      <SampleCard />
    </section>
  );
}
