import { useId, type ReactElement, type ReactNode } from "react";
import { hasSlotContent } from "@/lib/has-slot-content";
import { EasySearchTable, type EasySearchTableProps } from "../EasySearchTable/EasySearchTable";
import { WorkspacePageContainer, type WorkspacePageProps } from "./WorkspacePageContainer";

export type EasySearchTablePageProps<T extends Record<string, unknown>> = WorkspacePageProps & {
  summary?: ReactNode;
  tableProps: EasySearchTableProps<T>;
  footer?: ReactNode;
};

export function EasySearchTablePage<T extends Record<string, unknown>>({
  summary,
  tableProps,
  actions,
  ...pageProps
}: EasySearchTablePageProps<T>): ReactElement {
  const titleId = useId();
  const start = tableProps.toolbarStart === undefined ? tableProps.toolbarActions : tableProps.toolbarStart;
  return (
    <WorkspacePageContainer {...pageProps} titleId={titleId}>
      {summary != null && <div className="min-w-0" data-slot="easy-page-summary">{summary}</div>}
      <EasySearchTable {...tableProps} toolbarStart={hasSlotContent(actions) ? <>{actions}{start}</> : start} />
    </WorkspacePageContainer>
  );
}
