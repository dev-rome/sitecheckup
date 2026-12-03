import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <MessagePage
      eyebrow="Page not found"
      title="We can’t find that page."
      actions={
        <>
          <ButtonLink href="/" variant="dark" size="lg">
            Check your site
          </ButtonLink>
          <ButtonLink href="/report" variant="light" size="lg">
            See a sample report
          </ButtonLink>
        </>
      }
    >
      The link may be old or mistyped. You can check your own site from the home
      page, or see what a report looks like first.
    </MessagePage>
  );
}
