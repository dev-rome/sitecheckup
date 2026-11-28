import { Fragment } from "react";

/**
 * A domain name that may wrap only after a dot ("joesplumbing." / "example"),
 * never in the middle of a word.
 */
export function DomainName({ domain }: { domain: string }) {
  return (
    <>
      {domain.split(".").map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              .<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </>
  );
}
