import { MessagePage } from "@/components/layout/message-page";
import { ButtonLink, buttonClasses } from "@/components/ui/button-link";

interface CheckErrorProps {
  message: string;
  onRetry: () => void;
}

/** Why the check stopped, in plain words, with a way to try again. */
export function CheckError({ message, onRetry }: CheckErrorProps) {
  return (
    <MessagePage
      eyebrow="Check stopped"
      title="We couldn’t finish checking your site."
      actions={
        <>
          <button
            type="button"
            onClick={onRetry}
            className={`${buttonClasses({ variant: "dark", size: "lg" })} cursor-pointer`}
          >
            Try again
          </button>
          <ButtonLink href="/" variant="light" size="lg">
            Check a different site
          </ButtonLink>
        </>
      }
    >
      {message}
    </MessagePage>
  );
}
