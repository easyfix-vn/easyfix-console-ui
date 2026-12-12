import { forwardRef } from "react";
import { cn } from "../../lib/utils";

export type TextureType =
  | "dots" | "grid" | "noise" | "crosshatch" | "diagonal"
  | "radialDots" | "scatteredDots" | "halftone" | "triangular" | "chevron"
  | "paperGrain" | "horizontalLines" | "verticalLines" | "none";

export interface TextureOverlayProps {
  texture: TextureType;
  /** Layer opacity from 0 to 1. Individual patterns have their own ink density. */
  opacity?: number;
  className?: string;
}

/** Decorative background for a positioned, isolated surface, or a Card. */
export const TextureOverlay = forwardRef<HTMLDivElement, TextureOverlayProps>(function TextureOverlay({
  texture, opacity, className,
}, ref) {
  if (texture === "none") return null;

  const alpha = opacity != null && Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : undefined;
  return <div ref={ref} aria-hidden="true" data-slot="texture-overlay" data-texture={texture}
    className={cn("ef-texture-overlay", className)} style={alpha === undefined ? undefined : { opacity: alpha }} />;
});
