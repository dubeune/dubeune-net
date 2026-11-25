const PATHS: Record<string, React.ReactNode> = {
  WEBSITE: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
    </>
  ),
  YOUTUBE: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.5" />
      <path d="m10.5 9.5 4 2.5-4 2.5Z" />
    </>
  ),
  PLAYLIST: (
    <>
      <path d="M4 7h11M4 12h11M4 17h6" />
      <path d="m17 14 4 2.5-4 2.5Z" />
    </>
  ),
  ARTICLE: (
    <>
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M14 3v5h5M9 13h7M9 17h7" />
    </>
  ),
  BLOG: (
    <>
      <path d="M4 20 5 15 16 4l4 4L9 19Z" />
      <path d="m14 6 4 4" />
    </>
  ),
  HUB: (
    <>
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="5" cy="6" r="1.8" />
      <circle cx="19" cy="6" r="1.8" />
      <circle cx="5" cy="18" r="1.8" />
      <circle cx="19" cy="18" r="1.8" />
      <path d="m6.5 7.3 3.3 3M17.5 7.3l-3.3 3M6.5 16.7l3.3-3M17.5 16.7l-3.3-3" />
    </>
  ),
};

/** Small line-art icon for a link kind. */
export function KindIcon({ kind, className = "h-4 w-4" }: { kind: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[kind] ?? PATHS.WEBSITE}
    </svg>
  );
}
