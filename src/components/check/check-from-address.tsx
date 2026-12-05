"use client";

import { useSearchParams } from "next/navigation";
import { LiveCheck } from "@/components/check/live-check";
import { MessagePage } from "@/components/layout/message-page";
import { ButtonLink } from "@/components/ui/button-link";

/**
 * Reads the site and business type the home form put in the address. A new
 * address starts a new check (the key resets it).
 */
export function CheckFromAddress() {
  const params = useSearchParams();
  const site = params.get("url")?.trim();
  const type = params.get("type") ?? undefined;

  if (!site) {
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

  return <LiveCheck key={`${site}|${type}`} site={site} type={type} />;
}
