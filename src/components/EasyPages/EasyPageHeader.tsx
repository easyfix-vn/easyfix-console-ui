import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { hasSlotContent } from "@/lib/has-slot-content";

export type EasyPageHeaderProps = {
  title: ReactNode;
  /** 返回链接或按钮，使用该插槽时页首聚焦于当前记录。 */
  back?: ReactNode;
  description?: ReactNode;
  breadcrumb?: ReactNode;
  actions?: ReactNode;
  status?: ReactNode;
  className?: string;
};

/** 页面共用元数据；className 控制页面，headerClassName 单独控制页头。 */
export type EasyPageMetadataProps = Omit<EasyPageHeaderProps, "className"> & {
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
};

/** 标题、状态与主要操作组成页头；面包屑由调用方提供可访问的导航。 */
export function EasyPageHeader({
  title,
  back,
  description,
  breadcrumb,
  actions,
  status,
  className,
}: EasyPageHeaderProps): ReactElement {
  const hasBack = hasSlotContent(back);
  return (
    <header className={cn("@container/easy-page-heading min-w-0 space-y-2", className)} data-slot="easy-page-heading">
      {!hasBack && hasSlotContent(breadcrumb) && <div className="min-w-0 text-xs text-muted-foreground">{breadcrumb}</div>}
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-[1_1_12rem] space-y-1">
          <div className="flex min-w-0 items-center gap-2">
            {hasBack && <div data-slot="easy-page-back" className="flex shrink-0 items-center">{back}</div>}
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <h1 className="min-w-0 wrap-anywhere text-lg font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              {hasSlotContent(status) && <div className="flex min-w-0 items-center">{status}</div>}
            </div>
          </div>
          {!hasBack && hasSlotContent(description) && (
            <div className="max-w-3xl text-xs leading-5 text-muted-foreground">
              {description}
            </div>
          )}
        </div>
        {hasSlotContent(actions) && (
          <div className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2" data-slot="easy-page-actions">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
