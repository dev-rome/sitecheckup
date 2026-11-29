import { checks } from "@/data/home-content";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

export function WhatWeCheck() {
  return (
    <section
      id="checks"
      aria-labelledby="checks-title"
      className="scroll-mt-4 border-y border-line bg-white"
    >
      <div className={`${PAGE_CONTAINER} flex flex-col gap-8 py-16`}>
        <h2
          id="checks-title"
          className="font-display text-3xl font-bold sm:text-4xl"
        >
          What we check
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {checks.map((check) => (
            <li
              key={check.title}
              className="flex animate-reveal flex-col gap-2 rounded-xl border border-line p-5"
            >
              <h3 className="text-lg font-semibold">{check.title}</h3>
              <p className="leading-normal text-muted">{check.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
