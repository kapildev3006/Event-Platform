import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  inverted?: boolean;
  badgeClassName?: string;
}

export function BrandMark({
  href = "/",
  inverted = false,
  badgeClassName = "bg-[#0d9488]",
}: BrandMarkProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-xs ${badgeClassName}`}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
          <path d="M9 15l2 2 4-4" />
        </svg>
      </span>
      <span
        className={`text-xl font-bold tracking-tight ${
          inverted ? "text-white" : "text-[#0f172a]"
        }`}
        style={{ fontFamily: "var(--font-heading)" }}
      >
        Gatherly
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex items-center rounded-lg">
      {content}
    </Link>
  );
}
