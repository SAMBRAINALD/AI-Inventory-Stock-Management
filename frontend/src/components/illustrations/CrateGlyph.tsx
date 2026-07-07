import { isoCube } from "./iso";

export default function CrateGlyph({ size = 26 }: { size?: number }) {
  const faces = isoCube(16, 3, 22, 15);
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d={faces.top} fill="currentColor" opacity="0.35" />
      <path d={faces.left} fill="currentColor" opacity="0.55" />
      <path d={faces.right} fill="currentColor" opacity="0.75" />
    </svg>
  );
}
