"use client";

import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils";

export type HaloMotion = "auto" | "none";

export interface HaloSurfaceOptions {
  /** Tints the panel and lets more of the moving light through. */
  frosted?: boolean;
  /** Both modes respect the user's reduced-motion preference. */
  motion?: HaloMotion;
}

export interface HaloSurfaceProps extends ComponentPropsWithoutRef<"div">, HaloSurfaceOptions {
  /** Follows the edge while a pointer, finger or keyboard focus is inside. */
  trail?: boolean;
}

type Pool = { observer: IntersectionObserver; count: number };
const observers = new WeakMap<Document, Pool>();

/** All Halo effects in one document share one observer. No per-frame JS or React updates. */
function watchVisibility(element: HTMLElement) {
  const doc = element.ownerDocument;
  const Observer = doc.defaultView?.IntersectionObserver;
  if (!Observer) return;
  let pool = observers.get(doc);
  if (!pool) {
    const observer = new Observer(entries => {
      for (const entry of entries) entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    pool = { observer, count: 0 };
    observers.set(doc, pool);
  }
  pool.count++;
  element.setAttribute("data-offscreen", "");
  pool.observer.observe(element);
  return () => {
    pool.observer.unobserve(element);
    element.removeAttribute("data-offscreen");
    if (--pool.count === 0) {
      pool.observer.disconnect();
      observers.delete(doc);
    }
  };
}

/** @internal Insert directly inside a positioned, isolated Halo host. */
export function HaloEffect({ motion = "auto", trail = false }: { motion?: HaloMotion; trail?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (motion === "auto" && ref.current) return watchVisibility(ref.current);
  }, [motion]);
  return <span ref={ref} aria-hidden="true" className="ef-halo-effect" data-halo-motion={motion}>
    {trail && <span className="ef-halo-trail" />}
  </span>;
}

export const HaloSurface = forwardRef<HTMLDivElement, HaloSurfaceProps>(function HaloSurface({
  frosted = true, motion, trail, children, className, ...props
}, ref) {
  return <div {...props} ref={ref} className={cn("ef-halo ef-halo-surface", frosted && "ef-halo-frosted", className)}>
    <HaloEffect motion={motion} trail={trail} />
    {children}
  </div>;
});
