import { AnimatedHeadline } from "@/components/ui/animated-headline";

/** The page's h1: rises in word by word, then "costing you." tints light blue. */
export function HeroHeadline() {
  return (
    <AnimatedHeadline
      as="h1"
      lead={["See", "what", "your", "website", "is"]}
      highlight="costing you."
      stagger={0.06}
      tintAt={1.15}
      className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl"
    />
  );
}
