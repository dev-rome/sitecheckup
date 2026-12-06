import { site } from "@/lib/constants/site";
import { CHECKS_PER_VISITOR_PER_DAY } from "@/lib/rate-limit/daily-limit";

export interface Faq {
  question: string;
  answer: string;
}

/** Copy for the FAQ. The answers are in the owner's own voice. */
export const faqIntro = {
  eyebrow: "FAQ",
  title: "Five honest answers.",
  answeredBy: `Answered by ${site.ownerName}, who built ${site.name}`,
};

/**
 * Two answers are promises the app must keep: the limits (Vercel's firewall
 * allows 5 checks per visitor every 10 minutes; lib/rate-limit counts the
 * daily ones) and "I don't save your report" (true until version 2's
 * shareable links).
 */
export const faqs: Faq[] = [
  {
    question: "Is it really free?",
    answer: `Yes. No sign-up and no card. To keep it free for everyone, each visitor can run up to ${CHECKS_PER_VISITOR_PER_DAY} checks a day, and no more than 5 every 10 minutes.`,
  },
  {
    question: "What happens to my website’s information?",
    answer:
      "I visit your public home page once, like any visitor would, and ask Google for its speed scores. I don’t save your report.",
  },
  {
    question: "Is this a legal accessibility audit?",
    answer:
      "No. It’s a quick check that catches the common problems I see most. It isn’t a WCAG or ADA certification.",
  },
  {
    question: "How accurate is the lost-revenue estimate?",
    answer:
      "It’s an estimate from typical numbers for your type of business, and you can change them. That’s why I show every step of the working.",
  },
  {
    question: `Who’s behind ${site.name}?`,
    answer:
      "Me. I’m a web developer who helps local businesses get more bookings from their websites. If something here doesn’t make sense, book a call and ask me.",
  },
];
