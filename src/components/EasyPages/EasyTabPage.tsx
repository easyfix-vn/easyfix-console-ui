import { useId, type ReactElement, type ReactNode } from "react";
import { EasyTabContainer, type EasyTabContainerProps, type EasyTabItem } from "../EasyTabContainer/EasyTabContainer";
import { cn } from "@/lib/utils";
import { WorkspacePageContainer, type WorkspacePageProps } from "./WorkspacePageContainer";

export type EasyTabPageProps = WorkspacePageProps & {
  items: EasyTabItem[];
  tabsProps?: Omit<EasyTabContainerProps, "items">;
  footer?: ReactNode;
};

export function EasyTabPage({
  items,
  tabsProps,
  actions,
  ...pageProps
}: EasyTabPageProps): ReactElement {
  const titleId = useId();
  const tablistLabelId = tabsProps?.["aria-labelledby"] ??
    (tabsProps?.["aria-label"] ? undefined : titleId);
  return (
    <WorkspacePageContainer {...pageProps} titleId={titleId}>
      <EasyTabContainer
        variant="navigation"
        {...tabsProps}
        aria-labelledby={tablistLabelId}
        defaultValue={tabsProps?.defaultValue ?? items.find((item) => !item.disabled)?.value}
        items={items}
        listActions={tabsProps?.listActions ?? actions}
        className={cn("easy-tab-page min-w-0 gap-3", tabsProps?.className)}
        listClassName={cn("min-w-0", tabsProps?.variant && tabsProps.variant !== "navigation" && "overflow-x-auto overflow-y-hidden", tabsProps?.listClassName)}
        contentClassName={cn("min-w-0", tabsProps?.contentClassName)}
      />
    </WorkspacePageContainer>
  );
}
