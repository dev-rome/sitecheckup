"use client";

import { buttonClasses } from "@/components/ui/button-link";
import { DownloadIcon } from "@/components/ui/icons";

/** Opens the browser's print window, where "Save as PDF" keeps a copy. */
export function SavePdfButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`${buttonClasses({ variant: "light" })} cursor-pointer gap-2`}
    >
      <DownloadIcon size={18} />
      Save as PDF
    </button>
  );
}
