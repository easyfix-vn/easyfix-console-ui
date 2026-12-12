"use client";

import { Form as FormPrimitive } from "@base-ui/react/form";
import type React from "react";
import { cn } from "@/lib/utils";

export function Form({
  className,
  ...props
}: FormPrimitive.Props): React.ReactElement {
  return <FormPrimitive className={className} data-slot="form" {...props} />;
}

export { FormPrimitive };

/** 当前表单的操作容器，保留原生提交与校验。 */
export function FormActions({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return <div data-slot="form-actions" className={cn("flex min-w-0 flex-wrap items-center justify-end gap-2 bg-transparent", className)} {...props} />;
}
