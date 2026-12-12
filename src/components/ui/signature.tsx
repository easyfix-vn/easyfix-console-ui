"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { RotateCcw, Undo2 } from "lucide-react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { emptySignature, strokePath, validStrokes, viewBox, type SignaturePoint, type SignatureValue } from "./signature-value";

export type SignatureProps = {
  label: ReactNode;
  value?: SignatureValue;
  defaultValue?: SignatureValue;
  onValueChange?: (value: SignatureValue) => void;
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
};

export function Signature({ label, value, defaultValue = emptySignature, onValueChange, name, required, readOnly = false, disabled = false, className }: SignatureProps): ReactElement {
  const t = useEasyT("zh-CN");
  const inputId = useId();
  const field = useRef<HTMLFieldSetElement>(null);
  const preview = useRef<SVGPathElement>(null);
  const drawing = useRef<{ pointerId: number; points: SignaturePoint[] } | null>(null);
  const frame = useRef(0);
  const [{ local, notice }, setState] = useState({ local: defaultValue, notice: "" });
  const raw = value ?? local;
  const strokes = useMemo(() => validStrokes(raw.strokes), [raw.strokes]);
  const current: SignatureValue = { name: typeof raw.name === "string" ? raw.name : "", strokes };
  const controlled = value !== undefined;
  const editable = !disabled && !readOnly;
  const paths = useMemo(() => current.strokes.map(strokePath), [current.strokes]);
  const latest = useRef(current);

  // Accumulate events within a batch, then honor the value the parent actually rendered.
  useLayoutEffect(() => {
    latest.current = current;
  });

  function cancelStroke() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drawing.current = null;
    preview.current?.removeAttribute("d");
  }

  function commit(next: SignatureValue, notice = "") {
    latest.current = next;
    setState({ local: controlled ? local : next, notice });
    onValueChange?.(next);
  }

  useEffect(() => {
    if (!editable) cancelStroke();
    return () => cancelAnimationFrame(frame.current);
  }, [editable]);

  useEffect(() => {
    const form = field.current?.form;
    if (!form) return;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !field.current) return;
        cancelStroke();
        setState(previous => ({ local: controlled ? previous.local : defaultValue, notice: "" }));
      });
    }
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [defaultValue, controlled]);

  function collect(event: PointerEvent<SVGSVGElement>, points: SignaturePoint[]) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const native = event.nativeEvent;
    const samples = native.getCoalescedEvents?.() ?? [];
    for (const sample of samples.length ? [...samples, native] : [native]) {
      const x = Math.round(Math.max(0, Math.min(400, (sample.clientX - rect.left) * 400 / rect.width)) * 10) / 10;
      const y = Math.round(Math.max(0, Math.min(160, (sample.clientY - rect.top) * 160 / rect.height)) * 10) / 10;
      const prev = points.at(-1);
      if (!prev || Math.hypot(x - prev[0], y - prev[1]) >= 0.6) points.push([x, y, sample.pressure || 0.5]);
    }
  }

  function append(event: PointerEvent<SVGSVGElement>) {
    const draft = drawing.current;
    if (!draft || draft.pointerId !== event.pointerId) return;
    collect(event, draft.points);
    if (!frame.current) frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (drawing.current) preview.current?.setAttribute("d", strokePath(drawing.current.points));
    });
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    const draft = drawing.current;
    if (!draft || draft.pointerId !== event.pointerId || !editable) return;
    // Capture loss can precede pointerup and has no reliable pen coordinates.
    if (event.type === "pointerup") collect(event, draft.points);
    cancelStroke();
    if (draft.points.length) {
      const previous = latest.current;
      commit({ ...previous, strokes: [...previous.strokes, draft.points] }, "drawn");
    }
  }

  return <fieldset ref={field} disabled={disabled} data-slot="signature" className={cn("min-w-0 space-y-2", className)}>
    <legend className="mb-2 text-sm font-medium">{label}</legend>
    <div className="relative overflow-hidden rounded-lg border border-input bg-background text-foreground">
      <svg viewBox={viewBox} preserveAspectRatio="none" role="img"
        aria-label={readOnly ? (current.strokes.length ? t("signature.recorded") : current.name || t("signature.empty")) : t("signature.pad")}
        data-slot="signature-pad" className={cn("block aspect-[5/2] w-full", editable && "touch-none select-none cursor-crosshair")}
        onPointerDown={event => {
          if (!editable || event.currentTarget.closest("fieldset:disabled") || drawing.current || event.button !== 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drawing.current = { pointerId: event.pointerId, points: [] };
          append(event);
        }} onPointerMove={append} onPointerUp={finish}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget && drawing.current?.pointerId === event.pointerId
            && !event.currentTarget.hasPointerCapture(event.pointerId)) finish(event);
        }}
        onPointerCancel={event => { if (drawing.current?.pointerId === event.pointerId) cancelStroke(); }}>
        <g pointerEvents="none">
          <path aria-hidden="true" d="M12 127 H388" fill="none" stroke="var(--border)" strokeDasharray="3 3" />
          {!current.strokes.length && current.name && <text x="12" y="105" fontFamily="cursive" fontSize="32" fill="currentColor">{current.name}</text>}
          {paths.map((path, i) => <path key={i} fill="currentColor" d={path} />)}
          <path ref={preview} fill="currentColor" />
        </g>
      </svg>
      {!current.strokes.length && !current.name && <span aria-hidden="true" className="pointer-events-none absolute start-3 top-3 text-xs text-muted-foreground">{t(editable ? "signature.placeholder" : "signature.empty")}</span>}
    </div>
    {editable && <div className="flex flex-wrap justify-end gap-1">
      <Button type="button" variant="ghost" size="sm" disabled={!current.strokes.length} onClick={() => {
        const previous = latest.current;
        commit({ ...previous, strokes: previous.strokes.slice(0, -1) }, "undone");
      }}><Undo2 aria-hidden="true" />{t("signature.undo")}</Button>
      <Button type="button" variant="ghost" size="sm" disabled={!current.strokes.length && !current.name} onClick={() => {
        cancelStroke(); commit(emptySignature, "cleared");
      }}><RotateCcw aria-hidden="true" />{t("actions.clear")}</Button>
    </div>}
    {readOnly ? (current.strokes.length > 0 && current.name && <p className="wrap-anywhere text-sm">{current.name}</p>) : <>
    <label htmlFor={inputId} className="block text-sm font-medium">{t("signature.name")}</label>
    <Input id={inputId} value={current.name} disabled={disabled} autoComplete="name"
      pattern={required && !current.strokes.length ? ".*\\S.*" : undefined}
      required={required && !current.strokes.length} onChange={event => commit({ ...latest.current, name: event.target.value })} />
    </>}
    {name && <input type="hidden" name={name} value={current.name.trim() || current.strokes.length ? JSON.stringify(current) : ""} />}
    <span className="sr-only" role="status">{notice && t("signature." + notice)}</span>
  </fieldset>;
}
