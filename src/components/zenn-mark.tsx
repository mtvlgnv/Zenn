import { cn } from "@/lib/utils";

/**
 * Editorial Zenn mark — a serif Z inscribed in a square,
 * with a single burnt-orange brush underline that hints at the
 * "zen" brushstroke without being literal. Inherits text color.
 */
export function ZennMark({
  className,
  size = 36,
  strokeWidth = 1.25,
}: {
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      {/* Frame */}
      <rect
        x={strokeWidth / 2}
        y={strokeWidth / 2}
        width={40 - strokeWidth}
        height={40 - strokeWidth}
        rx="1"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth={strokeWidth}
      />
      {/* Serif Z, drawn with strokes for crispness at any size */}
      <path
        d="M11 13 H29 L13 28 H29"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        fill="none"
      />
      {/* Tiny serif feet on the Z's top + bottom bars */}
      <path
        d="M11 11.5 V14.5 M29 11.5 V14.5 M13 26.5 V29.5 M29 26.5 V29.5"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      {/* Burnt-orange brush — a single quiet accent, never loud */}
      <path
        d="M14.5 32 Q20 33.4 26.5 32"
        stroke="var(--primary)"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
