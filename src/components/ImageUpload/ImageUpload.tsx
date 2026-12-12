"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Announcements,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  ImageUpIcon,
  ImagePlus,
  Info,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  Button,
  Input,
  Popconfirm,
  Spinner,
} from "@/components/ui";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";
import { DEFAULT_IMAGE_UPLOAD_FORMATS } from "./constants";

export type ImageUploadSize = "sm" | "md" | "lg" | number;

export type ImageUploadPreview =
  | ReactNode
  | ((url: string, index: number) => ReactNode);

/** 应用层上传适配器：组件库不感知具体 HTTP API 或响应结构。 */
export type ImageUploadHandler = (file: File, folder?: string) => Promise<string>;

export type ImageUploadErrorHandler = (error: unknown) => void;

type ImageSizeStyle = {
  className: string;
  style?: { width: number; height: number };
};

type ImageItem = {
  id: string;
  url: string;
};

type ImageList = {
  source: string[];
  items: ImageItem[];
  nextId: number;
};

function reconcileImageItems(source: string[], fieldId: string, previous?: ImageList): ImageList {
  const unused = previous ? [...previous.items] : [];
  let nextId = previous?.nextId ?? 0;
  const items = source.filter(url => url.trim()).map((url) => {
    const existingIndex = unused.findIndex((item) => item.url === url);
    if (existingIndex < 0) return { id: `${fieldId}-${nextId++}`, url };
    const [existing] = unused.splice(existingIndex, 1);
    return existing;
  });
  return { source, items, nextId };
}

function resolveImageSize(size: ImageUploadSize): ImageSizeStyle {
  if (typeof size === "number") {
    return { className: "shrink-0", style: { width: size, height: size } };
  }
  const className = { sm: "size-16", md: "size-24", lg: "size-32" }[size];
  return { className: `${className} shrink-0` };
}

function resolveImageSizePixels(size: ImageUploadSize): number {
  if (typeof size === "number") return size;
  return { sm: 64, md: 96, lg: 128 }[size];
}

function normalizeAcceptedFormats(formats?: readonly string[]): string[] {
  const source = formats?.length ? formats : DEFAULT_IMAGE_UPLOAD_FORMATS;
  const normalized = source
    .map((format) => format.trim().replace(/^\./, "").toLowerCase())
    .filter(Boolean);

  return [...new Set(normalized)];
}

function formatAcceptedFormats(formats: readonly string[]): string {
  return formats.map((format) => format.toUpperCase()).join(", ");
}

function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  return lastDot < 0 ? "" : fileName.slice(lastDot + 1).toLowerCase();
}

function matchesAcceptedFormat(file: File, acceptedFormats: readonly string[]): boolean {
  const fileType = file.type.toLowerCase().split(";", 1)[0];
  const fileExtension = getFileExtension(file.name);

  return acceptedFormats.some((format) => {
    if (format === "*" || format === "image/*") {
      return fileType.startsWith("image/");
    }
    if (format.includes("/")) {
      return fileType === format;
    }
    const mimeType = `image/${format === "jpg" ? "jpeg" : format}`;
    return fileExtension === format || fileType === mimeType;
  });
}

function validateImage(
  file: File,
  maxFileSizeBytes: number,
  imageOnlyMessage: string,
  unsupportedFormatMessage: string,
  fileTooLargeMessage: string,
  acceptedFormats: readonly string[],
): string | null {
  if (!file.type.startsWith("image/")) return imageOnlyMessage;
  if (!matchesAcceptedFormat(file, acceptedFormats)) return unsupportedFormatMessage;
  if (file.size > maxFileSizeBytes) return fileTooLargeMessage;
  return null;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function isValidImageUrl(value: string): boolean {
  try {
    return /^https?:$/.test(new URL(value).protocol) && /^https?:\/\//i.test(value);
  } catch {
    return false;
  }
}

function formatFileLimit(bytes: number) {
  const unit = bytes >= 1024 * 1024 ? "MB" : bytes >= 1024 ? "KB" : "B";
  const divisor = unit === "MB" ? 1024 * 1024 : unit === "KB" ? 1024 : 1;
  return `${Number((bytes / divisor).toFixed(2))} ${unit}`;
}

type ImageUploadBaseProps = {
  /** 上传文件并返回最终可访问的图片 URL。 */
  onUpload: ImageUploadHandler;
  onUploadingChange?: (uploading: boolean) => void;
  /** 文件校验失败或上传请求失败时通知应用。 */
  onUploadError?: ImageUploadErrorHandler;
  disabled?: boolean;
  folder?: string;
  size?: ImageUploadSize;
  /** 是否展示已上传图片和上传 tile 的外框；默认为 true。 */
  showPreviewBorder?: boolean;
  /** 补充上传说明，显示在尺寸和格式之后。 */
  tip?: ReactNode;
  allowUrlInput?: boolean;
  urlPlaceholder?: string;
  /** 允许上传的图片扩展名；不传时使用 jpg、jpeg、png、gif、webp。 */
  acceptedFormats?: readonly string[];
  maxFileSizeBytes?: number;
  className?: string;
  /** 自定义已上传图片预览，也可以传入 render function。 */
  preview?: ImageUploadPreview;
  /** `preview` 的 render function 别名。 */
  renderPreview?: (url: string, index: number) => ReactNode;
  /** 自定义空状态 tile 内容，例如头像 fallback。 */
  emptyPreview?: ReactNode;
};

export type ImageUploadSingleProps = ImageUploadBaseProps & {
  value?: string | null;
  onChange: (value: string) => void;
  multiple?: false;
};

export type ImageUploadArrayProps = ImageUploadBaseProps & {
  value?: string[];
  onChange: (value: string[]) => void;
  multiple?: true;
  maxCount?: number;
};

export type ImageUploadProps = ImageUploadSingleProps | ImageUploadArrayProps;

type InternalImageUploadProps = ImageUploadBaseProps & {
  value: string[];
  onChange: (value: string[]) => void;
  multiple: boolean;
  maxCount: number;
};

type SortableImageItemProps = {
  item: ImageItem;
  index: number;
  sizeStyle: ImageSizeStyle;
  sizePixels: number;
  showPreviewBorder: boolean;
  disabled: boolean;
  uploading: boolean;
  allowUrlInput: boolean;
  preview?: ImageUploadPreview;
  renderPreview?: (url: string, index: number) => ReactNode;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onChooseFile: (id: string) => void;
  deleteConfirmTitle: string;
  deleteConfirmDescription: string;
  deleteConfirmLabel: string;
  deleteCancelLabel: string;
  showDragHandle: boolean;
  editLabel: string;
  dragLabel: string;
  replaceLabel: string;
  previewAlt: string;
};

const tileAction = "pointer-events-auto absolute inline-flex size-6 items-center justify-center rounded-md border bg-background/95 text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-3.5";

function SortableImageItem({
  item,
  index,
  sizeStyle,
  sizePixels,
  showPreviewBorder,
  disabled,
  uploading,
  allowUrlInput,
  preview,
  renderPreview,
  onEdit,
  onDelete,
  onChooseFile,
  deleteConfirmTitle,
  deleteConfirmDescription,
  deleteConfirmLabel,
  deleteCancelLabel,
  showDragHandle,
  editLabel,
  dragLabel,
  replaceLabel,
  previewAlt,
}: SortableImageItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled: !showDragHandle || disabled || uploading,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : undefined,
    width: Math.max(sizePixels, 56),
  };
  const handleEdit = useCallback(() => onEdit(item.id), [item.id, onEdit]);
  const handleDelete = useCallback(() => onDelete(item.id), [item.id, onDelete]);
  const handleChooseFile = useCallback(
    () => onChooseFile(item.id),
    [item.id, onChooseFile],
  );
  const customPreview = renderPreview ?? preview;
  const previewContent =
    typeof customPreview === "function" ? (
      customPreview(item.url, index)
    ) : (
      customPreview ?? (
        <img
          src={item.url}
          alt={previewAlt}
          className="block h-auto max-h-full max-w-full w-auto object-contain"
        />
      )
    );

  const smallPreview = sizePixels < 56;
  const controls = (
    <div className={cn(
      "pointer-events-none",
      smallPreview ? "relative mt-1 size-14" : "absolute inset-0 transition-opacity motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
    )}>
      {showDragHandle && (
        <button
          ref={setActivatorNodeRef} type="button" className={cn(tileAction, "start-0.5 top-0.5 touch-none cursor-grab active:cursor-grabbing")}
          {...attributes} {...listeners} disabled={disabled || uploading} aria-label={dragLabel} title={dragLabel}
        >
          <GripVertical aria-hidden="true" />
        </button>
      )}
      <button type="button" className={cn(tileAction, "bottom-0.5 start-0.5")} onClick={handleChooseFile}
        disabled={disabled || uploading} aria-label={replaceLabel} title={replaceLabel}>
        <ImageUpIcon aria-hidden="true" />
      </button>
      {allowUrlInput && (
        <button type="button" className={cn(tileAction, "bottom-0.5 end-0.5")} onClick={handleEdit}
          data-image-url-edit={item.id} disabled={disabled || uploading} aria-label={editLabel} title={editLabel}>
          <Pencil aria-hidden="true" />
        </button>
      )}
      <Popconfirm title={deleteConfirmTitle} description={deleteConfirmDescription}
        confirmText={deleteConfirmLabel} cancelText={deleteCancelLabel} onConfirm={handleDelete}>
        <button type="button" className={cn(tileAction, "end-0.5 top-0.5 hover:text-destructive")}
          disabled={disabled || uploading} aria-label={deleteConfirmTitle} title={deleteConfirmTitle}>
          <Trash2 aria-hidden="true" />
        </button>
      </Popconfirm>
    </div>
  );
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group max-w-full",
        isDragging && "opacity-70",
      )}
      role="group" aria-label={previewAlt}
      data-image-upload-id={item.id}
    >
      <div
        className={cn(
          "relative max-w-full overflow-hidden rounded-lg",
          showPreviewBorder
            ? "border bg-muted/20"
            : "border-0 bg-transparent shadow-none",
          sizeStyle.className,
        )}
        style={sizeStyle.style}
      >
        <div
          className="flex size-full min-h-0 min-w-0 items-center justify-center overflow-hidden [&_img]:max-h-full [&_img]:max-w-full"
        >
          {previewContent}
        </div>
        {!smallPreview && controls}
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-[1px]">
            <Spinner />
          </div>
        ) : null}
      </div>
      {smallPreview && controls}
    </div>
  );
}

function ImageUploadField({
  value,
  onChange,
  onUpload,
  onUploadingChange,
  onUploadError,
  disabled = false,
  folder,
  size = "md",
  showPreviewBorder = true,
  tip,
  allowUrlInput = true,
  urlPlaceholder,
  acceptedFormats,
  maxFileSizeBytes = 5 * 1024 * 1024,
  className,
  preview,
  renderPreview,
  emptyPreview,
  multiple,
  maxCount,
}: InternalImageUploadProps) {
  const t = useEasyT();
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const fieldId = useId();
  const [list, setList] = useState(() => reconcileImageItems(value, fieldId));
  const { items } = list;
  const latestList = useRef({ list, maxCount });
  useEffect(() => { latestList.current = { list, maxCount }; }, [list, maxCount]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [addUrlDraft, setAddUrlDraft] = useState("");
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const sizeStyle = useMemo(() => resolveImageSize(size), [size]);
  const sizePixels = useMemo(() => resolveImageSizePixels(size), [size]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const canAdd = multiple && items.length < maxCount;
  const hasValue = items.length > 0;
  const resolvedUrlPlaceholder = urlPlaceholder ?? t("imageUpload.urlPlaceholder");
  const previewAlt = t("imageUpload.previewAlt");
  const resolvedAcceptedFormats = useMemo(
    () => normalizeAcceptedFormats(acceptedFormats),
    [acceptedFormats],
  );
  const acceptedFormatsLabel = formatAcceptedFormats(resolvedAcceptedFormats);
  const sizeLabel = `${sizePixels} × ${sizePixels} px`;
  const fileLimit = formatFileLimit(maxFileSizeBytes);
  const fieldRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const urlId = `${fieldId}-url`;
  const hintsId = `${fieldId}-hints`;
  const errorId = `${fieldId}-error`;

  useEffect(() => {
    if (editingId) urlRef.current?.focus();
  }, [editingId]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 对齐受控列表后再提交预览，避免编辑框短暂指向已删除的图片。
  if (list.source !== value) {
    const next = reconcileImageItems(value, fieldId, list);
    setList(next);
    if (editingId && !next.items.some(item => item.id === editingId)) {
      setEditingId(null);
      setUrlDraft("");
      setError(null);
    }
  }

  const emitChange = useCallback(
    (next: ImageList) => {
      setList(next);
      onChange(next.items.map((item) => item.url));
    },
    [onChange],
  );

  const addImages = useCallback(
    (current: ImageList, urls: string[]) => {
      let nextId = current.nextId;
      const additions = urls.map(url => ({ id: `${fieldId}-${nextId++}`, url }));
      emitChange({ ...current, nextId, items: multiple ? [...current.items, ...additions] : additions });
    },
    [emitChange, fieldId, multiple],
  );

  const setUploadingState = useCallback(
    (next: boolean) => {
      if (!mountedRef.current) return;
      setUploading(next);
      onUploadingChange?.(next);
    },
    [onUploadingChange],
  );

  const handleChooseFile = useCallback((targetId: string | null = null) => {
    setError(null);
    setUploadTargetId(targetId);
    inputRef.current?.click();
  }, []);

  const handleFiles = useCallback(
    async (files: File[]) => {
      const targetId = uploadTargetId;
      const candidateFiles = targetId
        ? files.slice(0, 1)
        : files.slice(0, multiple ? Math.max(0, maxCount - items.length) : 1);

      if (!targetId && multiple && files.length > candidateFiles.length) {
        setError(t("imageUpload.maxCount", { count: maxCount }));
      } else {
        setError(null);
      }
      if (candidateFiles.length === 0) return;

      for (const file of candidateFiles) {
        const validationError = validateImage(
          file,
          maxFileSizeBytes,
          t("imageUpload.imageOnly"),
          t("imageUpload.unsupportedFormat", {
            formats: formatAcceptedFormats(resolvedAcceptedFormats),
          }),
          t("imageUpload.fileTooLarge", { limit: fileLimit }),
          resolvedAcceptedFormats,
        );
        if (validationError) {
          setError(validationError);
          onUploadError?.(new Error(validationError));
          return;
        }
      }

      setUploadingState(true);
      try {
        const uploadedUrls: string[] = [];
        for (const file of candidateFiles) {
          uploadedUrls.push(await onUpload(file, folder));
        }

        if (!mountedRef.current) return;

        // 传输期间父表单可能重排或移除受控图片。
        const { list: latest, maxCount: limit } = latestList.current;
        if (targetId) {
          if (!latest.items.some(item => item.id === targetId)) return;
          const nextItems = latest.items.map((item) =>
            item.id === targetId ? { ...item, url: uploadedUrls[0] } : item,
          );
          emitChange({ ...latest, items: nextItems });
          setEditingId(null);
          setUrlDraft("");
        } else {
          const remaining = multiple ? Math.max(0, limit - latest.items.length) : 1;
          if (!remaining) return;
          addImages(latest, uploadedUrls.slice(0, remaining));
          setAddUrlDraft("");
        }
      } catch (uploadError) {
        if (mountedRef.current) {
          setError(errorMessage(uploadError, t("imageUpload.uploadFailed")));
          onUploadError?.(uploadError);
        }
      } finally {
        if (mountedRef.current) {
          setUploadTargetId(null);
          setUploadingState(false);
        }
      }
    },
    [
      addImages,
      emitChange,
      folder,
      fileLimit,
      items,
      maxCount,
      maxFileSizeBytes,
      multiple,
      onUpload,
      onUploadError,
      resolvedAcceptedFormats,
      setUploadingState,
      t,
      uploadTargetId,
    ],
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      event.target.value = "";
      if (files.length > 0) void handleFiles(files);
    },
    [handleFiles],
  );

  const handleEdit = useCallback(
    (id: string) => {
      const item = items.find((candidate) => candidate.id === id);
      if (!item) return;
      setError(null);
      setEditingId(id);
      setUrlDraft(item.url);
    },
    [items],
  );

  const handleDelete = useCallback(
    (id: string) => {
      emitChange({ ...list, items: list.items.filter((item) => item.id !== id) });
      if (editingId === id) {
        setEditingId(null);
        setUrlDraft("");
      }
    },
    [editingId, emitChange, list],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (!multiple || !event.over || event.active.id === event.over.id) return;
      const oldIndex = list.items.findIndex((item) => item.id === event.active.id);
      const newIndex = list.items.findIndex((item) => item.id === event.over?.id);
      if (oldIndex < 0 || newIndex < 0) return;
      emitChange({ ...list, items: arrayMove(list.items, oldIndex, newIndex) });
    },
    [emitChange, list, multiple],
  );

  const commitAddUrl = useCallback(() => {
    const nextUrl = addUrlDraft.trim();
    if (!nextUrl) return;
    if (!isValidImageUrl(nextUrl)) {
      setError(t("imageUpload.invalidUrl"));
      return;
    }
    if (multiple && list.items.length >= maxCount) {
      setError(t("imageUpload.maxCount", { count: maxCount }));
      return;
    }
    addImages(list, [nextUrl]);
    setAddUrlDraft("");
    setError(null);
  }, [addImages, addUrlDraft, list, maxCount, multiple, t]);

  const commitEditUrl = useCallback(() => {
    if (!editingId) return;
    const nextUrl = urlDraft.trim();
    if (!isValidImageUrl(nextUrl)) {
      setError(t("imageUpload.invalidUrl"));
      return;
    }
    const nextItems = list.items.map((item) =>
      item.id === editingId ? { ...item, url: nextUrl } : item,
    );
    emitChange({ ...list, items: nextItems });
    setEditingId(null);
    setUrlDraft("");
    setError(null);
  }, [editingId, emitChange, list, t, urlDraft]);

  const cancelEdit = () => {
    const trigger = fieldRef.current?.querySelector<HTMLButtonElement>(`[data-image-url-edit="${editingId}"]`);
    requestAnimationFrame(() => trigger?.focus());
    setEditingId(null);
    setUrlDraft("");
    setError(null);
  };
  const handleUrlKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && editingId) {
      event.preventDefault();
      cancelEdit();
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (editingId) {
        const trigger = fieldRef.current?.querySelector<HTMLButtonElement>(`[data-image-url-edit="${editingId}"]`);
        if (isValidImageUrl(urlDraft.trim())) requestAnimationFrame(() => trigger?.focus());
        commitEditUrl();
      } else commitAddUrl();
    }
  };
  const announcements = useMemo<Announcements>(() => {
    const position = (id: string | number) => items.findIndex(item => item.id === id) + 1;
    return {
      onDragStart: ({ active }) => t("imageUpload.dragStart", { position: position(active.id) }),
      onDragOver: ({ over }) => over ? t("imageUpload.dragOver", { position: position(over.id) }) : undefined,
      onDragEnd: ({ active, over }) => t("imageUpload.dragEnd", { position: position(over?.id ?? active.id) }),
      onDragCancel: () => t("imageUpload.dragCancel"),
    };
  }, [items, t]);

  const isBusy = disabled || uploading;

  const showAdd = multiple ? canAdd : !hasValue;
  const showUrlInput = allowUrlInput && (showAdd || editingId !== null);
  const urlInvalid = error != null && error === t("imageUpload.invalidUrl");
  return (
    <div ref={fieldRef} className={cn("flex min-w-0 flex-col gap-2", className)}
      data-slot="image-upload" aria-busy={uploading}>
      <input ref={inputRef} hidden type="file" multiple={multiple} disabled={isBusy}
        accept={resolvedAcceptedFormats.map(format => format.includes("/") ? format : format === "*" ? "image/*" : `.${format}`).join(",")}
        onChange={handleFileChange} aria-label={t("imageUpload.uploadImage")} />
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}
          accessibility={{ screenReaderInstructions: { draggable: t("imageUpload.dragInstructions") }, announcements }}>
          <SortableContext items={items.map(item => item.id)} strategy={rectSortingStrategy}>
            <div className="flex max-w-full flex-wrap items-start gap-2" data-slot="image-upload-previews">
              {items.map((item, index) => (
                <SortableImageItem key={item.id} item={item} index={index}
                  sizeStyle={sizeStyle} sizePixels={sizePixels} showPreviewBorder={showPreviewBorder}
                  disabled={disabled} uploading={uploading} allowUrlInput={allowUrlInput}
                  preview={preview} renderPreview={renderPreview} onEdit={handleEdit}
                  onDelete={handleDelete} onChooseFile={handleChooseFile}
                  deleteConfirmTitle={t("imageUpload.deleteTitle")} deleteConfirmDescription={t("imageUpload.deleteDescription")}
                  deleteConfirmLabel={t("actions.confirm")} deleteCancelLabel={t("actions.cancel")}
                  showDragHandle={multiple && items.length > 1}
                  editLabel={t("imageUpload.edit")} dragLabel={t("imageUpload.dragImage", { position: index + 1 })}
                  replaceLabel={t("imageUpload.replaceImage")} previewAlt={multiple ? t("imageUpload.numberedPreview", { position: index + 1 }) : previewAlt} />
              ))}
              {showAdd && (
                <button type="button" data-slot="image-upload-add"
                  className={cn("flex max-w-full flex-col items-center justify-center gap-1 rounded-lg text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 motion-reduce:transition-none",
                    showPreviewBorder ? "border border-dashed border-input bg-muted/25 enabled:hover:border-foreground/50 enabled:hover:bg-muted enabled:hover:text-foreground" : "border-0 enabled:hover:bg-muted/40",
                    sizeStyle.className)}
                  style={sizeStyle.style} onClick={() => handleChooseFile()} disabled={isBusy}
                  aria-label={t("imageUpload.uploadImage")} aria-describedby={hintsId}>
                  {uploading ? <Spinner /> : emptyPreview ?? (
                    <><ImagePlus className="size-5" aria-hidden="true" />
                      {sizePixels >= 80 && <span className="max-w-full px-1 text-center text-xs font-medium leading-4">{t("imageUpload.uploadImage")}</span>}
                    </>
                  )}
                </button>
              )}
            </div>
          </SortableContext>
        </DndContext>
        <div className="flex min-w-0 max-w-sm flex-[1_1_13rem] flex-col gap-2.5" data-slot="image-upload-details">
          <div id={hintsId} className="min-w-0 space-y-1 text-xs leading-5 text-muted-foreground">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm font-medium leading-5 text-foreground">
                {t("imageUpload.sizeHint", { size: sizeLabel.replaceAll(" ", "\u00a0") })}
              </span>
              {multiple && <span aria-live="polite">{t("imageUpload.count", { count: items.length, max: maxCount })}</span>}
            </div>
            <p>{t("imageUpload.fileRequirements", { formats: acceptedFormatsLabel, limit: fileLimit })}</p>
            {tip != null && <div className="flex min-w-0 items-start gap-1.5"><Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><div className="min-w-0 break-words">{tip}</div></div>}
          </div>
          {showUrlInput && (
            <div className="flex min-w-0 items-end gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor={urlId} className="mb-1 block text-sm font-medium">{t("imageUpload.urlLabel")}</label>
                <Input id={urlId} ref={urlRef} type="url" value={editingId ? urlDraft : addUrlDraft}
                  placeholder={resolvedUrlPlaceholder} disabled={isBusy} aria-invalid={urlInvalid || undefined}
                  aria-describedby={urlInvalid ? errorId : undefined}
                  onChange={event => { (editingId ? setUrlDraft : setAddUrlDraft)(event.target.value); if (urlInvalid) setError(null); }}
                  onBlur={event => {
                    if (event.relatedTarget instanceof HTMLElement && event.relatedTarget.hasAttribute("data-image-url-cancel")) return;
                    if (editingId) commitEditUrl(); else commitAddUrl();
                  }} onKeyDown={handleUrlKeyDown} />
              </div>
              {editingId && <Button type="button" data-image-url-cancel size="icon" variant="outline" className="shrink-0"
                onMouseDown={event => event.preventDefault()} onClick={cancelEdit} disabled={isBusy} aria-label={t("actions.cancel")}>
                <X className="size-4" aria-hidden="true" />
              </Button>}
            </div>
          )}
        </div>
      </div>
      {error && <div id={errorId} className="text-sm text-destructive" role="alert">{error}</div>}
    </div>
  );
}

export function ImageUpload(props: ImageUploadSingleProps): ReactElement;
export function ImageUpload(props: ImageUploadArrayProps): ReactElement;
export function ImageUpload(props: ImageUploadProps): ReactElement {
  const isMultiple = props.multiple === true || Array.isArray(props.value);

  if (isMultiple) {
    const value = Array.isArray(props.value)
      ? props.value
      : props.value
        ? [props.value]
        : [];
    return (
      <ImageUploadField
        {...props}
        value={value}
        onChange={props.onChange as (value: string[]) => void}
        multiple
        maxCount={
          "maxCount" in props && props.maxCount !== undefined ? props.maxCount : 9
        }
      />
    );
  }

  const value =
    typeof props.value === "string" && props.value.trim() ? [props.value] : [];
  return (
    <ImageUploadField
      {...props}
      value={value}
      onChange={(nextValue) =>
        (props.onChange as (value: string) => void)(nextValue[0] ?? "")
      }
      multiple={false}
      maxCount={1}
    />
  );
}

export type ImageUploadMultipleProps = ImageUploadArrayProps;

export function ImageUploadMultiple(props: ImageUploadMultipleProps) {
  return <ImageUpload {...props} multiple />;
}
