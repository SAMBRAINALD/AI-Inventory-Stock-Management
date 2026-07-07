/**
 * Shared geometry for the app's isometric "crate" illustrations.
 * A cube is drawn as three rhombus/parallelogram faces (top, left, right)
 * from a single top vertex, using a classic 2:1 isometric projection.
 */
export interface CubeFaces {
  top: string;
  left: string;
  right: string;
}

/**
 * @param cx,cy - the top vertex of the cube (the point nearest the viewer's top)
 * @param w - full width of the top diamond
 * @param h - vertical height of the extruded side faces
 */
export function isoCube(cx: number, cy: number, w: number, h: number): CubeFaces {
  const hw = w / 2;
  const qw = w / 4;

  const top = `M${cx},${cy} L${cx + hw},${cy + qw} L${cx},${cy + qw * 2} L${cx - hw},${cy + qw} Z`;

  const left = `M${cx - hw},${cy + qw} L${cx},${cy + qw * 2} L${cx},${cy + qw * 2 + h} L${cx - hw},${cy + qw + h} Z`;
  const right = `M${cx + hw},${cy + qw} L${cx},${cy + qw * 2} L${cx},${cy + qw * 2 + h} L${cx + hw},${cy + qw + h} Z`;

  return { top, left, right };
}
