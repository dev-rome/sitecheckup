// Milestone 1 placeholder. The real home page is built in milestone 2 from the design concept.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <p className="animate-rise text-sm font-semibold tracking-wider text-trust uppercase">
        Coming soon
      </p>
      <h1 className="animate-rise font-display text-5xl leading-tight font-bold tracking-tight [animation-delay:80ms]">
        SiteCheckup
      </h1>
      <p className="max-w-xl animate-rise text-lg leading-relaxed text-muted [animation-delay:160ms]">
        A free website check for local businesses. Paste your site and see what
        it may be costing you each month.
      </p>
    </main>
  );
}
