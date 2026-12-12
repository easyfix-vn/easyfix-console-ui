import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "../../i18n";
import { CardContent, CardHeader, CardTitle } from "../ui/card";
import { ToastProvider } from "../ui/toast";
import { toastManager } from "../ui/toast-manager";
import { HaloButton, HaloCard, HaloInput, HaloSearch, HaloSurface, HaloTextarea } from "./index";

describe("Halo fields", () => {
  it("forwards input events, labels, form attributes and ref", async () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    function Form() {
      const [value, setValue] = useState("EF-");
      return <form><label htmlFor="number">工单号</label><HaloInput id="number" name="number"
        value={value} ref={ref} onChange={event => { onChange(event.target.value); setValue(event.target.value); }} /></form>;
    }
    render(<Form />);
    await userEvent.setup().type(screen.getByLabelText("工单号"), "12");
    expect(ref.current).toHaveValue("EF-12");
    expect(onChange).toHaveBeenLastCalledWith("EF-12");
    expect(new FormData(ref.current!.form!).get("number")).toBe("EF-12");
  });

  it("preserves multiline editing, invalid state, describedby and ref", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<><HaloTextarea ref={ref} aria-label="备注" aria-invalid aria-describedby="hint" frosted={false}
      defaultValue="a" /><span id="hint">请补全备注</span></>);
    await userEvent.setup().type(ref.current!, "{Enter}b");
    expect(ref.current).toHaveValue("a\nb");
    expect(ref.current).toHaveAccessibleDescription("请补全备注");
    expect(ref.current).toHaveAttribute("aria-invalid", "true");
    expect(ref.current!.parentElement).not.toHaveClass("ef-halo-frosted");
  });
});

describe("HaloSearch", () => {
  it("submits Enter and the leading button without submitting the enclosing form", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onSubmit = vi.fn();
    render(<form onSubmit={e => { e.preventDefault(); onSubmit(); }}>
      <HaloSearch aria-label="工单" searchLabel="执行搜索" defaultValue="EF" onSearch={onSearch} /></form>);
    const input = screen.getByRole("searchbox", { name: "工单" });
    await user.type(input, "-1{Enter}");
    await user.click(screen.getByRole("button", { name: "执行搜索" }));
    expect(onSearch.mock.calls).toEqual([["EF-1"], ["EF-1"]]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("clears controlled input, emits events once, uses locale and returns focus", async () => {
    const ref = createRef<HTMLInputElement>();
    const cleared = vi.fn();
    const changes = vi.fn();
    function Form() {
      const [value, setValue] = useState("abc");
      return <EasyI18nProvider locale="vi"><HaloSearch ref={ref} value={value} aria-label="Filter"
        onChange={e => { changes(e.target.value); setValue(e.target.value); }} onClear={cleared} /></EasyI18nProvider>;
    }
    render(<Form />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Xóa" }));
    expect(ref.current).toHaveValue("");
    expect(changes.mock.calls).toEqual([[""]]);
    expect(cleared).toHaveBeenCalledOnce();
    expect(ref.current).toHaveFocus();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("respects composition, cancellation, validation, loading and disabled", async () => {
    const submit = vi.fn();
    const view = render(<HaloSearch aria-label="Search" aria-required required onSearch={submit} />);
    const input = screen.getByRole("searchbox");
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.change(input, { target: { value: "a" } });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(input, { key: "Enter", repeat: true });
    view.rerender(<HaloSearch onSearch={submit} onKeyDown={e => e.preventDefault()} />);
    fireEvent.keyDown(input, { key: "Enter" });
    view.rerender(<HaloSearch loading onSearch={submit} />);
    expect(input).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "搜索" })).toBeDisabled();
    fireEvent.keyDown(input, { key: "Enter" });
    view.rerender(<HaloSearch disabled onSearch={submit} />);
    expect(input).toBeDisabled();
    expect(submit).not.toHaveBeenCalled();
  });

  it("keeps native form submission when no onSearch is supplied", async () => {
    const submit = vi.fn();
    render(<form onSubmit={e => { e.preventDefault(); submit(); }}><HaloSearch aria-label="Find" /></form>);
    await userEvent.setup().type(screen.getByRole("searchbox"), "ab{Enter}");
    expect(submit).toHaveBeenCalledOnce();
  });
});

describe("Halo actions and surfaces", () => {
  it("supports Card slots, DOM refs and keyboard activation of the child button", async () => {
    const card = createRef<HTMLDivElement>();
    const button = createRef<HTMLButtonElement>();
    const click = vi.fn();
    const user = userEvent.setup();
    render(<HaloCard ref={card} render={<article aria-label="Ticket" />}>
      <CardHeader><CardTitle>EF-1</CardTitle></CardHeader>
      <CardContent><HaloButton ref={button} onClick={click}>查看</HaloButton></CardContent></HaloCard>);
    expect(card.current).toBe(screen.getByRole("article", { name: "Ticket" }));
    expect(card.current).toHaveAttribute("data-slot", "card");
    await user.tab();
    expect(button.current).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(click).toHaveBeenCalledOnce();
  });

  it("disables loading buttons without firing clicks or form submits", async () => {
    const click = vi.fn(), submit = vi.fn();
    render(<form onSubmit={e => { e.preventDefault(); submit(); }}><HaloButton type="submit" loading onClick={click}>保存</HaloButton></form>);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    await userEvent.setup().click(button);
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it("blocks activation when a loading button renders a link", async () => {
    const handler = vi.fn();
    render(<HaloButton loading render={<a href="#details" />} onClick={handler}>详情</HaloButton>);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(fireEvent.click(link)).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  it("shares the toast provider with other message types and supports action and close", async () => {
    const action = vi.fn(), close = vi.fn();
    render(<EasyI18nProvider locale="en-US"><ToastProvider position="top-right" /></EasyI18nProvider>);
    act(() => {
      toastManager.add({ title: "Saved", description: "One order", type: "halo", timeout: 0, onClose: close,
        actionProps: { children: "Inspect", onClick: action } });
    });
    const root = (await screen.findByText("One order")).closest(".ef-halo-toast");
    expect(root?.querySelector(":scope > .ef-halo-effect > .ef-halo-trail")).not.toBeNull();
    expect(root?.closest("[data-slot=toast-viewport]")).toHaveAttribute("data-position", "top-right");
    await userEvent.setup().click(root!.querySelector("[data-slot=toast-action]")!);
    expect(action).toHaveBeenCalledOnce();
    const closeButton = root!.querySelector("[data-slot=halo-toast-close]")!;
    expect(closeButton).toHaveAttribute("aria-label", "Close");
    await userEvent.setup().click(closeButton);
    await waitFor(() => expect(close).toHaveBeenCalledOnce());
    act(() => { toastManager.add({ title: "Other", type: "success", timeout: 0 }); });
    expect((await screen.findByText("Other")).closest(".ef-halo-toast")).toBeNull();
  });
});

describe("shared Halo motion", () => {
  it("preserves the host and children, hiding all decoration from assistive technology", () => {
    const ref = createRef<HTMLDivElement>();
    render(<HaloSurface ref={ref} role="region" aria-label="Exports" trail motion="none" frosted={false}>
      <button>Open</button>
    </HaloSurface>);
    expect(screen.getByRole("region", { name: "Exports" })).toBe(ref.current);
    expect(ref.current).not.toHaveClass("ef-halo-frosted");
    expect(ref.current?.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(ref.current?.firstElementChild).toHaveAttribute("data-halo-motion", "none");
    expect(ref.current?.querySelector(".ef-halo-trail")).not.toBeNull();
    expect(screen.getByRole("button")).toHaveAccessibleName("Open");
  });

  it("keeps exactly one shared layer per control, stops disabled decoration and preserves the field frame", () => {
    const { container } = render(<>
      <HaloInput disabled /><HaloTextarea motion="none" /><HaloSearch motion="none" />
      <HaloButton loading>Submit</HaloButton><HaloCard>Summary</HaloCard>
    </>);
    const effects = [...container.querySelectorAll(".ef-halo-effect")];
    expect(effects.map(node => node.getAttribute("data-halo-motion"))).toEqual(["none", "none", "none", "none", "auto"]);
    expect(effects.map(node => node.parentElement?.getAttribute("data-slot"))).toEqual(["input-control", "textarea-control", "easy-input", "button", "card"]);
    expect(effects.every(node => node.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("shares the visibility observer, pauses offscreen effects and releases each subscription", () => {
    const observe = vi.fn(), unobserve = vi.fn(), disconnect = vi.fn();
    let report!: (entries: Pick<IntersectionObserverEntry, "target" | "isIntersecting">[]) => void;
    const create = vi.fn();
    class Observer {
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
      constructor(callback: typeof report) { create(); report = callback; }
    }
    vi.stubGlobal("IntersectionObserver", Observer);
    try {
      const { container, rerender, unmount } = render(<><HaloSurface /><HaloButton>Save</HaloButton></>);
      const layer = container.querySelector(".ef-halo-effect")!;
      expect(create).toHaveBeenCalledOnce();
      expect(observe).toHaveBeenCalledTimes(2);
      expect(layer).toHaveAttribute("data-offscreen");
      report([{ target: layer, isIntersecting: true }]);
      expect(layer).not.toHaveAttribute("data-offscreen");
      report([{ target: layer, isIntersecting: false }]);
      expect(layer).toHaveAttribute("data-offscreen");
      rerender(<><HaloSurface motion="none" /><HaloButton>Save</HaloButton></>);
      expect(unobserve).toHaveBeenCalledOnce();
      expect(layer).not.toHaveAttribute("data-offscreen");
      expect(disconnect).not.toHaveBeenCalled();
      unmount();
      expect(unobserve).toHaveBeenCalledTimes(2);
      expect(disconnect).toHaveBeenCalledOnce();
    } finally { vi.unstubAllGlobals(); }
  });
});
