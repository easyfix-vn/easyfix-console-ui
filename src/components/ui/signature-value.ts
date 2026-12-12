export type SignaturePoint = readonly [x: number, y: number, pressure: number];
export type SignatureStroke = readonly SignaturePoint[];
export type SignatureValue = { name: string; strokes: readonly SignatureStroke[] };

export const emptySignature: SignatureValue = { name: "", strokes: [] };
export const viewBox = "0 0 400 160";

export function validStrokes(raw: unknown): SignatureStroke[] {
  if (!Array.isArray(raw)) return [];
  const result: SignatureStroke[] = [];
  for (const stroke of raw) {
    if (!Array.isArray(stroke)) continue;
    const points: SignaturePoint[] = [];
    for (const point of stroke) {
      if (!Array.isArray(point)) continue;
      const [x, y, pressure] = point;
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(pressure)) continue;
      points.push([Math.min(400, Math.max(0, x)), Math.min(160, Math.max(0, y)), Math.min(1, Math.max(0, pressure))]);
    }
    if (points.length) result.push(points);
  }
  return result;
}

function penRadius(pressure: number) {
  return 0.8 + Math.max(0, Math.min(1, pressure)) * 1.4;
}

export function strokePath(points: SignatureStroke) {
  if (!points.length) return "";
  const [x, y] = points[0];
  const commands = [`M${x - 1.4} ${y}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z`];

  // Each pair of samples adds ink. A sharp reversal cannot pull back an earlier segment.
  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1], end = points[i];
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const nx = -dy / length, ny = dx / length;
    const offset = (point: SignaturePoint, radius: number) =>
      `${(point[0] + nx * radius).toFixed(2)} ${(point[1] + ny * radius).toFixed(2)}`;
    const r1 = penRadius(start[2]), r2 = penRadius(end[2]);
    // Both round caps have the same winding as the initial dot and the other segments.
    commands.push(
      `M${offset(start, r1)} L${offset(end, r2)}`,
      `A${r2.toFixed(2)} ${r2.toFixed(2)} 0 0 0 ${offset(end, -r2)}`,
      `L${offset(start, -r1)} A${r1.toFixed(2)} ${r1.toFixed(2)} 0 0 0 ${offset(start, r1)}Z`,
    );
  }
  return commands.join(" ");
}

/** The drawing is portable and does not depend on the display size or device pixel ratio. */
export function signatureToSvg(value: SignatureValue): string {
  const strokes = validStrokes(value?.strokes);
  const name = typeof value?.name === "string" ? value.name.trim() : "";
  if (!strokes.length && !name) return "";
  const text = name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const content = strokes.length
    ? strokes.map(stroke => `<path d="${strokePath(stroke)}"/>`).join("")
    : `<text x="12" y="105" font-size="32" font-family="cursive">${text}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>`;
}
