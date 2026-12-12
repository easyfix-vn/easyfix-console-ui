import * as React from "react";
import { useEasyT } from "../../i18n";
import { Button } from "./button";
import { Spinner } from "./spinner";

class PanelLoadError extends Error {}

/** Share one request across popups. Retry a failed import without resetting the form or table. */
export function lazyPanel<Props extends object>(
  load: () => Promise<React.FC<Props>>,
  placeholderClass: string,
): React.ComponentType<Props> {
  function PanelError({ onRetry }: { onRetry: () => void }) {
    const t = useEasyT("en-US");
    return (
      <div className="flex flex-col items-center gap-2 p-3">
        <span role="alert" className="text-sm text-muted-foreground">{t("panel.loadFailed")}</span>
        <Button variant="outline" size="sm" onClick={onRetry}>{t("panel.retry")}</Button>
      </div>
    );
  }

  function createPanel() {
    return React.lazy(async () => {
      try {
        return { default: await load() };
      } catch (cause) {
        // React.lazy caches rejections. The next open or retry must use a fresh lazy component.
        shared = createPanel();
        throw new PanelLoadError("Panel import failed", { cause });
      }
    });
  }
  let shared = createPanel();

  return class LazyPanel extends React.Component<Props> {
    state = { Panel: shared, failed: false };

    static getDerivedStateFromError(error: unknown) {
      if (!(error instanceof PanelLoadError)) throw error;
      return { failed: true };
    }

    retry = () => this.setState({ Panel: shared, failed: false });

    render() {
      const { Panel, failed } = this.state;
      if (failed) return <PanelError onRetry={this.retry} />;
      return (
        <React.Suspense fallback={<div className={placeholderClass}><Spinner /></div>}>
          <Panel {...this.props as React.Attributes & React.PropsWithRef<Props>} />
        </React.Suspense>
      );
    }
  };
}
