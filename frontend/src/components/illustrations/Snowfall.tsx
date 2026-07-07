import { useMemo } from "react";

interface SnowfallProps {
  count?: number;
  className?: string;
}

interface Flake {
  left: number;
  size: number;
  duration: number;
  driftDuration: number;
  delay: number;
  opacity: number;
}

/** Lightweight, dependency-free falling-snow ambience for dark-themed screens. */
export default function Snowfall({ count = 60, className = "" }: SnowfallProps) {
  const flakes = useMemo<Flake[]>(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 8 + Math.random() * 12,
        driftDuration: 3 + Math.random() * 4,
        delay: Math.random() * 10,
        opacity: 0.4 + Math.random() * 0.5,
      })),
    [count]
  );

  return (
    <div className={`snowfall-layer ${className}`} aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s, ${f.driftDuration}s`,
            animationDelay: `${f.delay}s, ${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
