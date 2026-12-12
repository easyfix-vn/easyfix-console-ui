"use client";

import { forwardRef, useMemo, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { cn } from "../../lib/utils";
import type { HaloMotion } from "./HaloSurface";

export interface HaloTextProps extends Omit<ComponentPropsWithoutRef<"span">, "children" | "dangerouslySetInnerHTML"> {
  /** A short label or title. Rich text should remain in the original control. */
  children: string;
  motion?: HaloMotion;
}

let segmenter: Intl.Segmenter | undefined;
const isolatedLetters = /[\p{Script=Latin}\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u;

function splitLabel(text: string) {
  if (!text || text.length > 160 || typeof Intl.Segmenter !== "function") return null;
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const glyphs: string[] = [];
  for (const { segment } of segmenter.segment(text)) {
    // Keep joining scripts in a single native text run to preserve shaping.
    if (glyphs.length >= 32 || (/\p{Letter}/u.test(segment) && !isolatedLetters.test(segment))) return null;
    glyphs.push(segment);
  }
  return glyphs;
}

export const HaloText = forwardRef<HTMLSpanElement, HaloTextProps>(function HaloText({
  children, motion = "auto", className, ...props
}, ref) {
  const glyphs = useMemo(() => motion === "auto" ? splitLabel(children) : null, [children, motion]);
  const step = glyphs ? Math.min(18, 200 / Math.max(1, glyphs.length - 1)) : 0;
  return <span {...props} ref={ref} className={cn("ef-halo-text", className)}>
    {glyphs ? <>
      <span className="ef-halo-text-source">{children}</span>
      <span key={children} aria-hidden="true" className="ef-halo-text-visual">
        {glyphs.map((glyph, index) => /^\s+$/u.test(glyph) ? glyph : (
          <span key={index} className="ef-halo-glyph" style={{ "--ef-halo-delay": `${Math.round(step * index)}ms` } as CSSProperties}>{glyph}</span>
        ))}
      </span>
    </> : children}
  </span>;
});
