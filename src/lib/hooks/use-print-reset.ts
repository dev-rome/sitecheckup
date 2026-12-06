import { useEffect, useEffectEvent } from "react";
import { flushSync } from "react-dom";

/**
 * Runs `reset` just before the page prints ("Save as PDF" or Cmd+P), so a
 * filter the visitor picked never leaves findings out of the copy. flushSync
 * puts the change on screen before the browser takes its snapshot.
 */
export function usePrintReset(reset: () => void) {
  const onBeforePrint = useEffectEvent(() => flushSync(reset));

  useEffect(() => {
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, []);
}
