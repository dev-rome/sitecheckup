/** Possible work as a navy bar; the lost share grows onto the end in red stripes. */
export function LossBar({ lostShare }: { lostShare: number }) {
  return (
    <span aria-hidden="true" className="relative ml-10 flex h-3 gap-1">
      <span
        className="animate-grow rounded-l-full bg-ink"
        style={{ flexGrow: 1 - lostShare, animationDelay: "1.8s" }}
      />
      <span
        className="animate-grow rounded-r-full bg-loss-stripes"
        style={{ flexGrow: lostShare, animationDelay: "2.5s" }}
      />
    </span>
  );
}
