"use client";

import * as React from "react";
import type { VariantProps } from "class-variance-authority";
import type { toggleVariants } from "./toggle-variants";

export const ToggleGroupContext: React.Context<
  VariantProps<typeof toggleVariants>
> = React.createContext<VariantProps<typeof toggleVariants>>({
  size: "default",
  variant: "default",
});
