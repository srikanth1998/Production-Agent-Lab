import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** Wordmark + geometric agent-node glyph. Deliberately abstract and technical. */
export function Logo({
  className,
  onNavy = false,
}: {
  className?: string;
  onNavy?: boolean;
}) {
  return (
    <Link
      to="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Production Agent Lab home"
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="2" />
          <circle cx="5" cy="18" r="2" />
          <circle cx="19" cy="18" r="2" />
          <path d="M12 7v4m0 0-5 5m5-5 5 5" />
        </svg>
      </span>
      <span
        className={cn(
          "text-[15px] font-semibold leading-tight tracking-tight",
          onNavy ? "text-navy-foreground" : "text-foreground",
        )}
      >
        Production
        <span className="text-primary"> Agent</span> Lab
      </span>
    </Link>
  );
}
