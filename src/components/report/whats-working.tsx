import { CheckCircleIcon } from "@/components/ui/icons";

/** The good news, in one line, so the report isn't only problems. */
export function WhatsWorking({ strengths }: { strengths: string }) {
  return (
    <section
      aria-labelledby="working"
      className="flex animate-reveal items-start gap-3.5 rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <CheckCircleIcon size={24} className="mt-0.5 flex-none text-good" />
      <div className="flex flex-col gap-1">
        <h2 id="working" className="font-display text-lg font-bold">
          What’s working
        </h2>
        <p className="leading-relaxed text-ink-soft">{strengths}</p>
      </div>
    </section>
  );
}
