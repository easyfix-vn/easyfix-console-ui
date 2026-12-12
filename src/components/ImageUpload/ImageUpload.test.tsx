import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode, type ReactElement } from "react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "@/components/ui/config-provider";
import { ImageUpload, ImageUploadMultiple } from "./ImageUpload";

function renderWithProvider(ui: ReactElement) {
  return render(
    <ConfigProvider locale="en-US" theme="light">
      {ui}
    </ConfigProvider>,
  );
}

function getFileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error("file input not found");
  }
  return input;
}

describe("ImageUpload", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("uses the application upload callback and returns the uploaded URL", async () => {
    const onChange = vi.fn();
    const onUploadingChange = vi.fn();
    const onUpload = vi.fn(async (file: File, folder?: string) => {
      expect(file.name).toBe("avatar.png");
      expect(folder).toBe("members/avatars");
      return "https://cdn.example/avatar.png";
    });
    const file = new File(["image"], "avatar.png", { type: "image/png" });

    const { container, rerender } = renderWithProvider(
      <ImageUpload
        value={null}
        onChange={onChange}
        onUpload={onUpload}
        onUploadingChange={onUploadingChange}
        folder="members/avatars"
        allowUrlInput={false}
      />,
    );

    fireEvent.change(getFileInput(container), { target: { files: [file] } });

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("https://cdn.example/avatar.png"));
    expect(onUpload).toHaveBeenCalledWith(file, "members/avatars");
    expect(onUploadingChange).toHaveBeenNthCalledWith(1, true);
    expect(onUploadingChange).toHaveBeenLastCalledWith(false);

    rerender(
      <ConfigProvider locale="en-US" theme="light">
        <ImageUpload
          value="https://cdn.example/avatar.png"
          onChange={onChange}
          onUpload={onUpload}
          allowUrlInput={false}
        />
      </ConfigProvider>,
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://cdn.example/avatar.png",
    );
    expect(screen.getByRole("img")).toHaveClass(
      "h-auto",
      "w-auto",
      "max-h-full",
      "max-w-full",
      "object-contain",
    );
    expect(screen.getByRole("img")).not.toHaveClass("size-full", "object-cover");
    expect(screen.getByRole("img").parentElement).toHaveClass("overflow-hidden");
    expect(screen.getByRole("button", { name: "Replace image" })).toBeInTheDocument();
  });

  it("shows metadata text and uses built-in image formats by default", () => {
    const { container } = renderWithProvider(
      <ImageUpload
        value={null}
        onChange={vi.fn()}
        onUpload={vi.fn()}
        allowUrlInput={false}
      />,
    );

    expect(getFileInput(container)).toHaveAttribute(
      "accept",
      ".jpg,.jpeg,.png,.gif,.webp",
    );
    const upload = screen.getByRole("button", { name: "Upload image" });
    expect(upload).toHaveAccessibleDescription(/Preview size 96\s×\s96\spx/);
    expect(upload).toHaveAccessibleDescription(/JPG, JPEG, PNG, GIF, WEBP · Up to 5 MB per file/);
    expect(within(upload).queryByText(/96/)).toBeNull();
    expect(getFileInput(container)).toHaveAttribute("hidden");
    expect(screen.queryByRole("button", { name: "View upload tips" })).toBeNull();
  });

  it("shows a custom tip next to the hint icon", () => {
    renderWithProvider(
      <ImageUpload
        value={null}
        onChange={vi.fn()}
        onUpload={vi.fn()}
        tip="Use a square image for the best result"
        allowUrlInput={false}
      />,
    );

    expect(screen.getByText("Use a square image for the best result")).toBeInTheDocument();
  });

  it("uses custom accepted formats for the picker and validation", async () => {
    const onUpload = vi.fn(async () => "https://cdn.example/avatar.png");
    const onUploadError = vi.fn();
    const file = new File(["image"], "avatar.jpg", { type: "image/jpeg" });
    const { container } = renderWithProvider(
      <ImageUpload
        value={null}
        onChange={vi.fn()}
        onUpload={onUpload}
        onUploadError={onUploadError}
        acceptedFormats={["png"]}
        allowUrlInput={false}
      />,
    );

    expect(getFileInput(container)).toHaveAttribute("accept", ".png");
    expect(screen.queryByLabelText("Formats PNG")).not.toBeInTheDocument();

    fireEvent.change(getFileInput(container), { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Only PNG image formats are supported",
      ),
    );
    expect(onUpload).not.toHaveBeenCalled();
    expect(onUploadError).toHaveBeenCalledExactlyOnceWith(new Error("Only PNG image formats are supported"));
  });

  it("uploads multiple images up to maxCount", async () => {
    const onChange = vi.fn();
    const onUpload = vi
      .fn<(file: File, folder?: string) => Promise<string>>()
      .mockResolvedValueOnce("https://cdn.example/one.png")
      .mockResolvedValueOnce("https://cdn.example/two.png");
    const first = new File(["one"], "one.png", { type: "image/png" });
    const second = new File(["two"], "two.png", { type: "image/png" });

    const { container } = renderWithProvider(
      <ImageUploadMultiple
        value={[]}
        onChange={onChange}
        onUpload={onUpload}
        maxCount={2}
        allowUrlInput={false}
      />,
    );

    fireEvent.change(getFileInput(container), {
      target: { files: [first, second] },
    });

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith([
        "https://cdn.example/one.png",
        "https://cdn.example/two.png",
      ]),
    );
    expect(onUpload).toHaveBeenCalledTimes(2);
  });

  it("supports URL input and custom previews", () => {
    const onChange = vi.fn();

    renderWithProvider(
      <ImageUpload
        value={["https://cdn.example/current.png"]}
        onChange={onChange}
        onUpload={vi.fn()}
        multiple
        showPreviewBorder={false}
        preview={(url) => <span data-testid="custom-preview">{url}</span>}
        emptyPreview={<span>Avatar</span>}
      />,
    );

    expect(screen.getByTestId("custom-preview")).toHaveTextContent(
      "https://cdn.example/current.png",
    );
    expect(screen.getByText("Avatar").closest("button")).toHaveClass("border-0");
    fireEvent.click(screen.getByRole("button", { name: "Edit image URL" }));
    const urlInput = screen.getByDisplayValue("https://cdn.example/current.png");
    fireEvent.change(urlInput, {
      target: { value: "https://cdn.example/updated.png" },
    });
    fireEvent.blur(urlInput);

    expect(onChange).toHaveBeenCalledWith(["https://cdn.example/updated.png"]);
  });

  it("puts the labeled URL editor outside the thumbnail and associates validation errors", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithProvider(
      <ImageUpload value={null} onChange={onChange} onUpload={vi.fn()} size="sm" />,
    );
    const input = screen.getByRole("textbox", { name: "Image URL" });
    expect(container.querySelector('[data-slot="image-upload-previews"]')).not.toContainElement(input);
    await user.type(input, "https://{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a valid image URL");
    await user.clear(input);
    await user.type(input, "https://cdn.example/one.png{Enter}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("https://cdn.example/one.png");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("cancels editing with Escape or the keyboard-accessible Cancel button without committing", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProvider(<ImageUpload value="https://cdn.example/current.png" onChange={onChange} onUpload={vi.fn()} />);
    const edit = screen.getByRole("button", { name: "Edit image URL" });
    for (const cancel of ["escape", "button"]) {
      await user.click(edit);
      const input = screen.getByRole("textbox", { name: "Image URL" });
      expect(input).toHaveFocus();
      await user.type(input, "?changed=1");
      if (cancel === "escape") await user.keyboard("{Escape}");
      else {
        await user.tab();
        expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
        await user.keyboard("{Enter}");
      }
      await waitFor(() => expect(edit).toHaveFocus());
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.queryByRole("textbox")).toBeNull();
    }
  });

  it("validates against the configured file limit and keeps uploading active in StrictMode", async () => {
    const onChange = vi.fn();
    const onUpload = vi.fn(async () => "https://cdn.example/tiny.png");
    const { container } = renderWithProvider(
      <StrictMode><ImageUpload onChange={onChange} onUpload={onUpload} maxFileSizeBytes={4} /></StrictMode>,
    );
    fireEvent.change(getFileInput(container), { target: { files: [new File(["large"], "large.png", { type: "image/png" })] } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Image size cannot exceed 4 B");
    expect(onUpload).not.toHaveBeenCalled();
    fireEvent.change(getFileInput(container), { target: { files: [new File(["tiny"], "tiny.png", { type: "image/png" })] } });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("https://cdn.example/tiny.png"));
  });

  it("keeps controlled image order and count in sync and hides the add controls at the limit", () => {
    const a = "https://cdn.example/a.png", b = "https://cdn.example/b.png";
    const table = (value: string[]) => <ConfigProvider locale="vi" theme="light"><ImageUploadMultiple value={value}
      onChange={vi.fn()} onUpload={vi.fn()} maxCount={2} /></ConfigProvider>;
    const { rerender } = render(table([a, b]));
    expect(screen.getAllByRole("img").map(img => img.getAttribute("src"))).toEqual([a, b]);
    expect(screen.getByText("2 / 2 ảnh")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sắp xếp ảnh thứ 1" })).toHaveAccessibleDescription(/phím cách/);
    expect(screen.queryByRole("textbox")).toBeNull();
    rerender(table([b, a]));
    expect(screen.getAllByRole("img").map(img => img.getAttribute("src"))).toEqual([b, a]);
    rerender(table([b]));
    expect(screen.getByText("1 / 2 ảnh")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Đường dẫn ảnh" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: /Sắp xếp ảnh/ })).toBeNull();
  });

  it("keeps controls outside tiny thumbnails and disables all image actions", () => {
    const { container } = renderWithProvider(
      <ImageUploadMultiple value={["https://cdn.example/a.png", "https://cdn.example/b.png"]}
        size={32} maxCount={2} disabled onChange={vi.fn()} onUpload={vi.fn()} />,
    );
    const group = screen.getByRole("group", { name: "Image 1" });
    const control = within(group).getByRole("button", { name: "Reorder image 1" });
    expect(control).toBeDisabled();
    expect(within(group).getByRole("img").parentElement?.parentElement).not.toContainElement(control);
    expect(getFileInput(container)).toBeDisabled();
    for (const action of within(group).getAllByRole("button")) expect(action).toBeDisabled();
  });

  it("retains edits through reordering but discards drafts when the target disappears", () => {
    const a = "https://cdn.example/a.png", b = "https://cdn.example/b.png";
    const onChange = vi.fn();
    const list = (value: string[]) => <ConfigProvider locale="en-US" theme="light">
      <ImageUploadMultiple value={value} onChange={onChange} onUpload={vi.fn()} />
    </ConfigProvider>;
    const { rerender } = render(list([a, b]));
    const first = screen.getByRole("group", { name: "Image 1" });
    fireEvent.click(within(first).getByRole("button", { name: "Edit image URL" }));
    const input = screen.getByRole("textbox", { name: "Image URL" });
    fireEvent.change(input, { target: { value: "https://draft.example/a.png" } });
    rerender(list([b, a]));
    expect(screen.getByRole("group", { name: "Image 2" })).toBe(first);
    expect(input).toHaveValue("https://draft.example/a.png");
    rerender(list([b]));
    expect(input).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    rerender(list([a, b]));
    expect(screen.getByRole("group", { name: "Image 1" })).not.toBe(first);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("preserves the parent's latest order and deletions during an upload", async () => {
    const a = "https://cdn.example/a.png", b = "https://cdn.example/b.png", c = "https://cdn.example/c.png";
    let finish!: (value: string) => void;
    const onUpload = vi.fn(() => new Promise<string>(resolve => { finish = resolve; }));
    const onChange = vi.fn();
    const list = (value: string[]) => <ConfigProvider locale="en-US" theme="light">
      <ImageUploadMultiple value={value} onChange={onChange} onUpload={onUpload} />
    </ConfigProvider>;
    const { container, rerender } = render(list([a, b, c]));
    fireEvent.change(getFileInput(container), { target: { files: [new File(["d"], "d.png", { type: "image/png" })] } });
    await waitFor(() => expect(onUpload).toHaveBeenCalledOnce());
    rerender(list([c, a]));
    await act(async () => { finish("https://cdn.example/d.png"); });
    expect(onChange).toHaveBeenCalledExactlyOnceWith([c, a, "https://cdn.example/d.png"]);
  });

  it("reports upload errors without owning application notifications", async () => {
    const uploadError = new Error("network unavailable");
    const onUploadError = vi.fn();
    const onUpload = vi.fn(async () => {
      throw uploadError;
    });
    const file = new File(["image"], "avatar.png", { type: "image/png" });

    const { container } = renderWithProvider(
      <ImageUpload
        value={null}
        onChange={vi.fn()}
        onUpload={onUpload}
        onUploadError={onUploadError}
        allowUrlInput={false}
      />,
    );
    fireEvent.change(getFileInput(container), { target: { files: [file] } });

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("network unavailable"));
    expect(onUploadError).toHaveBeenCalledWith(uploadError);
  });
});
