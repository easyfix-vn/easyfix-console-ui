import type { EasyModelSelectorOption } from "./EasyModelSelector";

export const EASY_MODEL_SELECTOR_OPTIONS: EasyModelSelectorOption[] = [
  {
    value: "light",
    label: "Light",
    description: "快速响应，适合轻量任务",
  },
  {
    value: "medium",
    label: "Medium",
    description: "速度和能力均衡",
  },
  {
    value: "high",
    label: "High",
    description: "更强推理与复杂任务",
  },
  {
    value: "extra-high",
    label: "Extra High",
    description: "高难度分析和规划",
  },
  {
    value: "ultra",
    label: "Ultra",
    description: "最高智能档位",
  },
];
