import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckFromAddress } from "@/components/check/check-from-address";
import { CheckingView } from "@/components/check/checking-view";

export const metadata: Metadata = {
  title: "Checking your site",
  robots: { index: false },
};

/**
 * A static shell: the site to check comes from the address, which is only
 * known in the browser, so the progress screen is the fallback until then.
 */
export default function CheckPage() {
  return (
    <Suspense fallback={<CheckingView site={null} />}>
      <CheckFromAddress />
    </Suspense>
  );
}
