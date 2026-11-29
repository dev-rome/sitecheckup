import { ChevronDownIcon } from "@/components/ui/icons";
import type { Faq } from "@/data/home/faqs";
import { delayStyle } from "@/lib/motion";

/** Shared `name` makes the browser keep only one answer open at a time. */
const GROUP = "home-faq";

interface FaqItemProps {
  faq: Faq;
  index: number;
  open?: boolean;
}

/**
 * One numbered question as a native disclosure. The open one turns into a navy
 * card and its answer slides open (`faq-details` in globals.css).
 */
export function FaqItem({ faq, index, open = false }: FaqItemProps) {
  return (
    <details
      name={GROUP}
      open={open}
      className="group faq-details animate-rise rounded-2xl bg-ground transition-colors duration-300 open:bg-ink open:text-white open:shadow-2xl open:shadow-ink/20"
      style={delayStyle(0.25 + index * 0.07)}
    >
      <summary className="summary-reset flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl px-5 py-5 sm:gap-5 sm:px-7 sm:py-6">
        <span
          aria-hidden="true"
          className="w-9 flex-none font-display text-xl font-bold text-field transition-colors duration-300 group-open:text-trust-on-ink sm:w-14 sm:text-3xl"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className="flex-1 text-lg font-semibold sm:text-xl">
          {faq.question}
        </h3>
        <ChevronDownIcon
          size={22}
          className="flex-none transition-transform duration-300 group-open:rotate-180"
        />
      </summary>
      <p className="max-w-2xl translate-y-2 pr-5 pb-6 pl-18 leading-relaxed text-ink-soft opacity-0 transition duration-500 ease-soft group-open:translate-y-0 group-open:text-trust-line group-open:opacity-100 sm:pr-16 sm:pb-7 sm:pl-26 sm:text-lg">
        {faq.answer}
      </p>
    </details>
  );
}
