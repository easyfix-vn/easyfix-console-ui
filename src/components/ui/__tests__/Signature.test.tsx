import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Signature } from "../signature";
import { signatureToSvg, strokePath, type SignaturePoint, type SignatureStroke, type SignatureValue } from "../signature-value";

function mockPad() {
  const pad = screen.getByRole("img", {name: "手写签名区域"}) as unknown as SVGSVGElement;
  vi.spyOn(pad, "getBoundingClientRect").mockReturnValue({left: 10, top: 20, width: 200, height: 80} as DOMRect);
  Object.defineProperty(pad, "setPointerCapture", {value: vi.fn()});
  return pad;
}

it("validates either a nonblank typed name or ink and serializes the submitted value", () => {
  render(<form aria-label="收货"><Signature label="签收" name="sig" required /></form>);
  const form = screen.getByRole("form") as HTMLFormElement;
  const input = screen.getByRole("textbox");
  expect(form.checkValidity()).toBe(false);
  fireEvent.change(input, {target: {value: "   "}});
  expect(form.checkValidity()).toBe(false);
  fireEvent.change(input, {target: {value: "陈明"}});
  expect(form.checkValidity()).toBe(true);
  expect(JSON.parse(String(new FormData(form).get("sig")))).toEqual({name: "陈明", strokes: []});
  fireEvent.click(screen.getByRole("button", {name: "清空"}));
  expect(new FormData(form).get("sig")).toBe("");
});

it("normalizes pointer coordinates and commits only completed strokes", () => {
  const changed = vi.fn();
  render(<form aria-label="收货"><Signature label="签收" name="sig" required onValueChange={changed} /></form>);
  const pad = mockPad();
  const down = { pointerId: 2, clientX: 10, clientY: 20, button: 0, pressure: 0.5 };
  const up = { ...down, clientX: 110, clientY: 60, pressure: 0.8 };
  fireEvent.pointerDown(pad, down);
  fireEvent.pointerMove(pad, up);
  expect(changed).not.toHaveBeenCalled();
  fireEvent.pointerCancel(pad, up);
  fireEvent.pointerUp(pad, up);
  expect(changed).not.toHaveBeenCalled();
  fireEvent.pointerDown(pad, down);
  fireEvent.pointerUp(pad, up);
  expect(changed).toHaveBeenCalledTimes(1);
  expect(changed.mock.calls[0][0].strokes[0].map((p: number[]) => p.slice(0, 2))).toEqual([[0, 0], [200, 80]]);
  expect((screen.getByRole("form") as HTMLFormElement).checkValidity()).toBe(true);
  fireEvent.click(screen.getByRole("button", {name: "撤销一笔"}));
  expect(changed).toHaveBeenLastCalledWith({name: "", strokes: []});
});

it("keeps coalesced samples and the final position when a fast stroke ends outside the pad", () => {
  const changed = vi.fn();
  render(<Signature label="签收" onValueChange={changed} />);
  const pad = mockPad();
  const pointer = { pointerId: 1, pointerType: "mouse", button: 0, clientX: 10, clientY: 20 };
  fireEvent.pointerDown(pad, pointer);
  const move = new PointerEvent("pointermove", { ...pointer, bubbles: true, buttons: 1, clientX: 130, clientY: 60 });
  Object.defineProperty(move, "getCoalescedEvents", { value: () => [
    { clientX: 50, clientY: 70, pressure: 0.4 },
    { clientX: 90, clientY: 30, pressure: 0.6 },
  ] });
  fireEvent(pad, move);
  fireEvent.pointerUp(pad, { ...pointer, clientX: 230, clientY: 90 });
  expect(changed).toHaveBeenCalledTimes(1);
  expect(changed.mock.lastCall?.[0].strokes).toEqual([[
    [0, 0, 0.5], [80, 100, 0.4], [160, 20, 0.6], [240, 80, 0.5], [400, 140, 0.5],
  ]]);
});

it("retains successive controlled strokes when an existing ink path loses pointer capture", () => {
  function Receipt() {
    const [value, setValue] = useState<SignatureValue>({ name: "", strokes: [] });
    return <form aria-label="收货"><Signature label="签收" name="sig" value={value} onValueChange={setValue} /></form>;
  }
  render(<Receipt />);
  const pad = mockPad();
  const form = screen.getByRole("form") as HTMLFormElement;
  const readSignature = (): SignatureValue => JSON.parse(String(new FormData(form).get("sig")));
  const first = { pointerId: 2, pointerType: "touch", clientX: 10, clientY: 20, button: 0, pressure: 0.5 };
  const second = { ...first, pointerId: 3, clientX: 30 };

  fireEvent.pointerDown(pad, first);
  fireEvent.pointerUp(pad, { ...first, clientX: 50 });
  fireEvent.lostPointerCapture(pad, first);
  const [firstStroke] = readSignature().strokes;
  expect(firstStroke).toEqual([[0, 0, 0.5], [80, 0, 0.5]]);

  const ink = pad.querySelector<SVGPathElement>("path[d]:not([aria-hidden])")!;
  fireEvent.pointerDown(ink, second);
  fireEvent.lostPointerCapture(ink, second);
  fireEvent.pointerMove(pad, { ...second, clientY: 40 });
  fireEvent.pointerUp(pad, { ...second, clientY: 60 });
  fireEvent.lostPointerCapture(pad, second);

  expect(readSignature().strokes).toEqual([firstStroke, [[40, 0, 0.5], [40, 40, 0.5], [40, 80, 0.5]]]);
  fireEvent.click(screen.getByRole("button", { name: "撤销一笔" }));
  expect(readSignature().strokes).toEqual([firstStroke]);
});

it.each([false, true])("keeps rapid strokes before React renders or the preview paints (controlled: %s)", controlled => {
  const changed = vi.fn();
  function Receipt() {
    const [value, setValue] = useState<SignatureValue>({ name: "陈明", strokes: [] });
    return <form aria-label="收货">
      <Signature label="签收" name="sig" defaultValue={value} value={controlled ? value : undefined}
        onValueChange={next => { changed(next); if (controlled) setValue(next); }} />
    </form>;
  }
  render(<Receipt />);
  const pad = mockPad();
  const form = screen.getByRole("form") as HTMLFormElement;
  const pointer = { pointerId: 1, pointerType: "mouse", button: 0, clientX: 10, pressure: 0.5 };
  act(() => {
    for (const clientY of [20, 40, 60]) {
      fireEvent.pointerDown(pad, { ...pointer, clientY });
      fireEvent.pointerUp(pad, { ...pointer, clientY, clientX: 110 });
    }
  });
  const strokes = [0, 40, 80].map(y => [[0, y, 0.5], [200, y, 0.5]]);
  expect(changed.mock.calls.map(([next]) => next.strokes.length)).toEqual([1, 2, 3]);
  expect(JSON.parse(String(new FormData(form).get("sig")))).toEqual({ name: "陈明", strokes });
  expect(pad.querySelectorAll("path[d]:not([aria-hidden])")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "撤销一笔" }));
  expect(changed).toHaveBeenLastCalledWith({ name: "陈明", strokes: strokes.slice(0, 2) });
});

it("preserves sampled ink exactly once if capture is lost before pointerup", () => {
  const changed = vi.fn();
  render(<Signature label="签收" onValueChange={changed} />);
  const pad = mockPad();
  const hasCapture = vi.fn().mockReturnValue(true);
  Object.defineProperty(pad, "hasPointerCapture", { value: hasCapture });
  const pointer = { pointerId: 1, pointerType: "mouse", clientX: 10, clientY: 20, button: 0, pressure: 0.5 };

  fireEvent.pointerDown(pad, pointer);
  fireEvent.pointerUp(pad, pointer);
  fireEvent.pointerDown(pad, pointer);
  // The mouse reuses its pointer ID. Its earlier release can arrive after this capture.
  fireEvent.lostPointerCapture(pad, pointer);
  fireEvent.pointerUp(pad, { ...pointer, clientX: 50 });
  expect(changed).toHaveBeenCalledTimes(2);
  expect(changed.mock.lastCall?.[0].strokes).toHaveLength(2);

  fireEvent.pointerDown(pad, pointer);
  fireEvent.pointerMove(pad, { ...pointer, buttons: 1, clientX: 90, clientY: 50 });
  hasCapture.mockReturnValue(false);
  fireEvent.lostPointerCapture(pad, { pointerId: 2 });
  expect(changed).toHaveBeenCalledTimes(2);
  // Capture events need not carry the position of the last pointer sample.
  fireEvent.lostPointerCapture(pad, { pointerId: 1 });
  expect(changed).toHaveBeenCalledTimes(3);
  expect(changed.mock.lastCall?.[0].strokes[2]).toEqual([[0, 0, 0.5], [160, 60, 0.5]]);
  fireEvent.pointerUp(pad, pointer);
  fireEvent.lostPointerCapture(pad, pointer);
  expect(changed).toHaveBeenCalledTimes(3);
});

it("uses the parent's current value when a controlled stroke is rejected or replaced", () => {
  const changed = vi.fn();
  const renderPad = (value: SignatureValue) => <Signature label="签收" value={value} onValueChange={changed} />;
  const view = render(renderPad({ name: "陈明", strokes: [] }));
  const pad = mockPad();
  const pointer = { pointerId: 1, pointerType: "mouse", button: 0, clientX: 10, clientY: 20 };
  for (let i = 0; i < 3; i++) {
    fireEvent.pointerDown(pad, pointer);
    fireEvent.pointerUp(pad, pointer);
    expect(changed.mock.lastCall?.[0].strokes).toHaveLength(1);
  }
  view.rerender(renderPad({ name: "张三", strokes: [[[20, 30, 0.5]]] }));
  fireEvent.pointerDown(pad, pointer);
  fireEvent.pointerUp(pad, pointer);
  expect(changed).toHaveBeenLastCalledWith({ name: "张三", strokes: [[[20, 30, 0.5]], [[0, 0, 0.5]]] });
});

it("preserves the ink already drawn when the next sample reverses direction", () => {
  const outward: SignatureStroke = [[40, 80, 0.3], [336, 80, 0.8]];
  const returning: SignaturePoint = [28, 80, 0.6];
  const drawnInk = strokePath(outward);
  const completed = [...outward, returning];

  const completedInk = strokePath(completed);
  expect(drawnInk).not.toBe(strokePath([outward[0]]));
  expect(completedInk).not.toBe(drawnInk);
  expect(completedInk).toContain(drawnInk);
  expect(signatureToSvg({ name: "", strokes: [completed] })).toContain(completedInk);
});

it("restores uncontrolled defaults on form reset and keeps controlled ownership", async () => {
  const initial = {name: "张三", strokes: []};
  const changed = vi.fn();
  const view = render(<form aria-label="收货"><Signature label="签收" defaultValue={initial} /></form>);
  const input = screen.getByRole("textbox");
  fireEvent.change(input, {target: {value: "李四"}});
  act(() => (screen.getByRole("form") as HTMLFormElement).reset());
  await waitFor(() => expect(input).toHaveValue("张三"));
  view.rerender(<form><Signature label="签收" value={initial} onValueChange={changed} /></form>);
  fireEvent.change(input, {target: {value: "李四"}});
  expect(changed).toHaveBeenLastCalledWith({name: "李四", strokes: []});
  expect(input).toHaveValue("张三");
});

it("submits read-only signatures and excludes disabled signatures", () => {
  const view = render(<form aria-label="收货"><Signature label="签收" name="sig" defaultValue={{name: "陈明", strokes: []}} readOnly /></form>);
  const form = screen.getByRole("form") as HTMLFormElement;
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(screen.getByRole("img", {name: "陈明"})).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(new FormData(form).has("sig")).toBe(true);
  view.rerender(<form aria-label="收货"><Signature label="签收" name="sig" disabled /></form>);
  expect(new FormData(form).has("sig")).toBe(false);
});

it("exports escaped text, finite dot paths and safely ignores malformed stored points", () => {
  expect(signatureToSvg({name: "A < B & C", strokes: []})).toContain("A &lt; B &amp; C");
  const raw = {name: "", strokes: [null, [[1, "broken", 1], [0, 0, Infinity], [-8, 200, 2]]]} as unknown as SignatureValue;
  const output = signatureToSvg(raw);
  expect(output).toContain('<path d="M-1.4 160a');
  expect(output).not.toMatch(/NaN|Infinity|broken/);
  expect(signatureToSvg({name: " ", strokes: [[[1, NaN, 1]]]})).toBe("");
});
