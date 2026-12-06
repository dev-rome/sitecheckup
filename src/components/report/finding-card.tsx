import { ChevronDownIcon } from "@/components/ui/icons";
import { StatusIcon } from "@/components/ui/status-icon";
import { FINDING_STATUS_LABELS, SOURCE_LABELS } from "@/lib/constants/labels";
import {
  FINDING_LEVEL,
  STATUS_TEXT_CLASS,
} from "@/lib/constants/status-styles";
import type { Finding } from "@/lib/report";

const cardClass =
  "h-full break-inside-avoid rounded-2xl border border-line bg-white";

/**
 * One finding: status word + icon, a plain-English line, the fix, and
 * technical detail behind "Show details" (brief: plain English first).
 */
export function FindingCard({ finding }: { finding: Finding }) {
  const { status, title, meaning, fix, details, source } = finding;

  if (status === "passed") {
    return (
      <article className={`${cardClass} flex items-center gap-2.5 px-5 py-4`}>
        <StatusIcon
          status="passed"
          size={18}
          label={`${FINDING_STATUS_LABELS.passed}:`}
        />
        <h4 className="text-base font-normal">{title}</h4>
      </article>
    );
  }

  return (
    <article className={`${cardClass} flex flex-col gap-2 p-5`}>
      <p
        className={`flex items-center gap-1.5 text-sm font-bold ${STATUS_TEXT_CLASS[FINDING_LEVEL[status]]}`}
      >
        <StatusIcon status={status} />
        {FINDING_STATUS_LABELS[status]}
      </p>
      <h4 className="text-lg font-semibold">{title}</h4>
      {meaning && (
        <p className="text-base leading-normal text-ink-soft">{meaning}</p>
      )}
      {fix && (
        <p className="text-base leading-normal">
          <strong>Fix:</strong> {fix}
        </p>
      )}
      <details className="group text-sm text-muted">
        <summary className="summary-reset flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-trust">
          Show details
          <ChevronDownIcon
            size={16}
            className="transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <p className="leading-normal">
          {details && `${details} `}Source:{" "}
          {SOURCE_LABELS[source].toLowerCase()}.
        </p>
      </details>
    </article>
  );
}
