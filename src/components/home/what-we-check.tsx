import { checks } from "@/data/home-content";

export function WhatWeCheck() {
  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="scroll-mt-4 border-y border-line bg-white"
    >
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 py-16 sm:px-6">
        <h2
          id="how-title"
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
