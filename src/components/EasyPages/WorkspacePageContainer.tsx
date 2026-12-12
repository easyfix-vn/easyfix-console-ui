import type { ReactElement, ReactNode } from "react";
import { EasyPageContainer } from "../EasyPageContainer/EasyPageContainer";
import { cn } from "@/lib/utils";
import { hasSlotContent } from "@/lib/has-slot-content";
import { EasyPageHeader, type EasyPageMetadataProps } from "./EasyPageHeader";

export type WorkspacePageProps = Omit<EasyPageMetadataProps, "back"> & {
  /** 独立页面需要可见标题时开启。默认由工作区页签提供可见名称。 */
  showTitle?: boolean;
};

export function WorkspacePageContainer({
  titleId,
  title,
  showTitle = false,
  description,
  breadcrumb,
  status,
  className,
  headerClassName,
  contentClassName,
  children,
  footer,
}: Omit<WorkspacePageProps, "actions"> & {
  titleId: string;
  children: ReactNode;
  footer?: ReactNode;
}): ReactElement {
  const hasDetails = hasSlotContent(description) || hasSlotContent(status);
  const hasContext = hasSlotContent(breadcrumb) || hasDetails;
  const header = showTitle && (hasSlotContent(title) || hasContext) ? (
    <EasyPageHeader title={<span id={titleId}>{title}</span>} description={description}
      breadcrumb={breadcrumb} status={status} className={cn("easy-page-record-heading", headerClassName)} />
  ) : hasContext ? (
    <header className={cn("easy-page-record-heading min-w-0 space-y-1.5 text-sm text-muted-foreground", headerClassName)}
      data-slot="easy-page-context">
      {breadcrumb}
      {hasDetails && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          {hasSlotContent(description) && <div className="min-w-0 max-w-3xl">{description}</div>}
          {status}
        </div>
      )}
    </header>
  ) : undefined;

  return (
    <EasyPageContainer aria-labelledby={titleId}
      className={cn("@container min-w-0 space-y-[var(--easy-page-gap,0.75rem)]", className)}
      contentClassName={cn("min-w-0 space-y-[var(--easy-page-gap,0.75rem)]", contentClassName)}
      header={header} footer={footer}>
      {!showTitle && <h1 id={titleId} className="sr-only">{title}</h1>}
      {children}
    </EasyPageContainer>
  );
}
