/**
 * Flat, non-3D brand wordmark. Each letter of the mark gets its own color
 * from the palette below so the logotype reads as distinctive and hand-set
 * rather than a plain uniform string.
 */
const LETTER_COLORS = [
  "#2DD4BF", // teal
  "#F59E0B", // amber
  "#FB7185", // rose
  "#34D399", // emerald
  "#60A5FA", // sky
  "#C084FC", // violet
  "#FBBF24", // gold
];

interface BrandTitleProps {
  text?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<NonNullable<BrandTitleProps["size"]>, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl",
};

export default function BrandTitle({ text = "InvenAI", size = "md", className = "" }: BrandTitleProps) {
  return (
    <span className={`brand-letters font-semibold tracking-tight ${sizeClasses[size]} ${className}`} aria-label={text}>
      {text.split("").map((char, i) => (
        <span
          key={i}
          style={char === " " ? undefined : { color: LETTER_COLORS[i % LETTER_COLORS.length] }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}
