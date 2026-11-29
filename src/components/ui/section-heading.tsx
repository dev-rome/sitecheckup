import { delayStyle } from "@/lib/motion";

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
}

/** Eyebrow and h2 at the top of a home page section. Rises in with its section. */
export function SectionHeading({ id, eyebrow, title }: SectionHeadingProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-3.5">
      <p className="animate-rise text-sm font-semibold tracking-wider text-trust uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="animate-rise font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
        style={delayStyle(0.08)}
      >
        {title}
      </h2>
    </div>
  );
}
