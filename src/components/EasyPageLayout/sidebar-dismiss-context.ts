import { createContext } from "react";

/** 仅在窄屏导航覆盖层展开时提供关闭操作。 */
export const SidebarDismissContext = createContext<(() => void) | undefined>(undefined);
