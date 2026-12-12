import { act, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ConfigProvider } from "../config-provider";
import { useConfig } from "../config-context";

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove("dark");
});

it("follows system changes only in system mode and resolves explicit themes in one render", () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  const observed: string[] = [];
  function Probe() {
    const config = useConfig();
    observed.push(config.theme + "/" + config.resolvedTheme);
    return null;
  }

  const { rerender } = render(<ConfigProvider><Probe /></ConfigProvider>);
  expect(observed.at(-1)).toBe("system/light");
  media.matches = true;
  act(() => { media.dispatchEvent(new Event("change")); });
  expect(observed.at(-1)).toBe("system/dark");
  expect(document.documentElement).toHaveClass("dark");
  observed.length = 0;
  rerender(<ConfigProvider theme="light"><Probe /></ConfigProvider>);
  expect(document.documentElement).not.toHaveClass("dark");
  media.matches = false;
  act(() => { media.dispatchEvent(new Event("change")); });
  expect(observed).toEqual(["light/light"]);
});
