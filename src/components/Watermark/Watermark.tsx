"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface WatermarkConfig {
  /** 简短文字或静态装饰节点。 */
  content?: ReactNode;
  /** 图案之间的水平、垂直净间距（px）。 */
  gap?: readonly [number, number];
  /** 顺时针旋转角度。 */
  rotate?: number;
  /** 整层透明度，范围 0–1。 */
  opacity?: number;
  enabled?: boolean;
  /** 挂载到已有定位的宿主；传 null 等待宿主就绪。 */
  container?: HTMLElement | null;
}

export interface WatermarkProps extends WatermarkConfig {
  className?: string;
}

function finite(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

// Small custom marks must not allocate one React subtree per screen pixel.
const MAX_DOM_TILES = 512;

function fitGrid(width: number, height: number, surface: HTMLElement) {
  const surfaceWidth = surface.clientWidth;
  const surfaceHeight = surface.clientHeight;
  let columns = Math.max(1, Math.ceil(surfaceWidth / width));
  let rows = Math.max(1, Math.ceil(surfaceHeight / height));
  if (columns * rows > MAX_DOM_TILES) {
    const aspect = columns / rows;
    columns = Math.min(columns, MAX_DOM_TILES, Math.max(1, Math.round(Math.sqrt(MAX_DOM_TILES * aspect))));
    rows = Math.min(rows, Math.floor(MAX_DOM_TILES / columns));
    width = Math.max(width, Math.ceil(surfaceWidth / columns));
    height = Math.max(height, Math.ceil(surfaceHeight / rows));
  }
  return { width, height, columns, rows };
}

function WatermarkLayer({
  content = "Easyfix", gap, rotate, opacity, className, viewport,
}: WatermarkProps & { viewport?: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const patternId = useId();
  const text = typeof content === "string" || typeof content === "number";
  const angle = finite(rotate, -22);
  const gapX = Math.max(0, finite(gap?.[0], 96));
  const gapY = Math.max(0, finite(gap?.[1], 64));
  const [tiles, setTiles] = useState({ width: 0, height: 0, columns: 1, rows: 1 });

  useEffect(() => {
    const surface = layer.current;
    const sample = mark.current;
    if (!surface || !sample) return;
    // React 18 does not forward the boolean inert attribute.
    surface.inert = true;
    const radians = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const measure = () => {
      // Use local CSS pixels, even when a preview scales its entire surface.
      const markWidth = sample.offsetWidth;
      const markHeight = sample.offsetHeight;
      if (!markWidth || !markHeight) return;
      const width = Math.ceil(markWidth * cos + markHeight * sin + gapX);
      const height = Math.ceil(markWidth * sin + markHeight * cos + gapY);
      const next = text ? { width, height, columns: 1, rows: 1 } : fitGrid(width, height, surface);
      setTiles(prev => prev.width === next.width && prev.height === next.height &&
        prev.columns === next.columns && prev.rows === next.rows ? prev : next);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(sample);
    if (!text) observer?.observe(surface);
    return () => observer?.disconnect();
  }, [angle, gapX, gapY, text]);

  const markStyle = { transform: `rotate(${angle}deg)` };
  return (
    <div ref={layer} data-slot="watermark" data-viewport={viewport || undefined} aria-hidden="true"
      className={className} style={{ opacity: Math.min(1, Math.max(0, finite(opacity, 0.10))) }}>
      {text ? (
        <>
          <span ref={mark} data-watermark-sample="" style={markStyle}>{content}</span>
          {tiles.width > 0 && (
            <svg width="100%" height="100%" focusable="false">
              <defs>
                <pattern id={patternId} width={tiles.width} height={tiles.height} patternUnits="userSpaceOnUse">
                  <text fill="currentColor" textAnchor="middle" dominantBaseline="central"
                    transform={`translate(${tiles.width / 2} ${tiles.height / 2}) rotate(${angle})`}>
                    {content}
                  </text>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>
          )}
        </>
      ) : (
        <div data-watermark-grid="" style={{
          gridTemplateColumns: `repeat(${tiles.columns}, ${tiles.width || 1}px)`,
          gridAutoRows: `${tiles.height || 1}px`,
        }}>
          {Array.from({ length: tiles.columns * tiles.rows }, (_, cell) => (
            <span key={cell} ref={cell === 0 ? mark : undefined} style={markStyle}>{content}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/** 在定位父容器内渲染局部装饰水印。 */
export function Watermark({ enabled = true, container, ...config }: WatermarkProps) {
  if (!enabled || container === null || config.content === null) return null;
  const layer = <WatermarkLayer {...config} />;
  return container ? createPortal(layer, container) : layer;
}

const subscribeToBody = () => () => {};
const getBody = () => document.body;
const getServerBody = () => null;

/** ConfigProvider 的文档级模式；首次客户端挂载后才创建 portal，兼容 SSR。 */
export function GlobalWatermark({ container, ...config }: WatermarkConfig) {
  const body = useSyncExternalStore(subscribeToBody, getBody, getServerBody);
  const target = container === undefined ? body : container;
  if (!target || config.enabled === false || config.content === null) return null;
  return createPortal(<WatermarkLayer {...config} viewport={target === target.ownerDocument.body} />, target);
}
