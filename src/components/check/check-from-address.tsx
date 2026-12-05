"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { LiveCheck } from "@/components/check/live-check";
import { MessagePage } from "@/components/layout/message-page";
import { ButtonLink } from "@/components/ui/button-link";
import { amountFrom } from "@/lib/amount";

/**
 * Reads what the home form put in the address: the site, business type and
 * the optional estimate numbers. A new address starts a new check (the key
 * resets it).
 */
export function CheckFromAddress() {
  const params = useSearchParams();
  const request = useMemo(
    () => ({
      site: params.get("url")?.trim() ?? "",
      type: params.get("type") ?? undefined,
      visitors: amountFrom(params.get("visitors")),
      value: amountFrom(params.get("value")),
    }),
    [params],
  );

  if (!request.site) {
    return (
      <MessagePage
        eyebrow="No website yet"
        title="Enter your website to start a check."
        actions={
          <ButtonLink href="/" variant="dark" size="lg">
            Go to the check form
          </ButtonLink>
        }
      >
        The check needs your website’s address. It takes under a minute and it’s
        free.
      </MessagePage>
    );
  }

  return <LiveCheck key={params.toString()} request={request} />;
}
