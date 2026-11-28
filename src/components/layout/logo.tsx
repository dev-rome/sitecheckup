/** The SiteCheckup house mark. Matches src/app/icon.svg. */
export function Logo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="size-7 text-trust sm:size-8"
    >
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M9 21V13l7-5 7 5v8"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M13 21v-5h6v5" fill="none" stroke="white" strokeWidth="2.2" />
    </svg>
  );
}
