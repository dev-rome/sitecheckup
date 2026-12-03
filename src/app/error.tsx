"use client";

import { useEffect } from "react";
import { MessagePage } from "@/components/layout/message-page";
import { ButtonLink, buttonClasses } from "@/components/ui/button-link";

interface ErrorPageProps {
  error: Error & { digest?: string };
  /** Re-fetches the page and tries to show it again. */
  retry: () => void;
}

/**
 * Shown when a page fails while loading. Visitors get a plain message and a
 * way to try again; the error is logged to the browser console, not shown.
 */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      eyebrow="Something went wrong"
      title="This page didn’t load properly."
      actions={
        <>
          <button
            type="button"
            onClick={retry}
            className={`${buttonClasses({ variant: "dark", size: "lg" })} cursor-pointer`}
          >
            Try again
          </button>
          <ButtonLink href="/" variant="light" size="lg">
            Go to the home page
          </ButtonLink>
        </>
      }
    >
      It’s a problem on our side, not yours. Trying again usually fixes it.
    </MessagePage>
  );
}
