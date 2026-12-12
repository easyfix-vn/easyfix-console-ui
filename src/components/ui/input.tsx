"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import * as React from "react";
import { cn } from "@/lib/utils";
import { isOverMaxLength, syncMaxLengthValidity } from "@/lib/max-length";

export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: "sm" | "default" | "lg" | number;
  unstyled?: boolean;
  /** Non-interactive decoration inside the control frame. */
  controlDecoration?: React.ReactNode;
  nativeInput?: boolean;
  inputClassName?: string;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    size = "default",
    unstyled = false,
    controlDecoration,
    nativeInput = false,
    inputClassName,
    style,
    maxLength,
    value: valueProp,
    defaultValue,
    onChange,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
): React.ReactElement {
  const isControlled = valueProp !== undefined;
  const [innerValue, setInnerValue] = React.useState<string>(
    defaultValue != null ? String(defaultValue) : "",
  );
  const value = isControlled ? String(valueProp ?? "") : innerValue;
  const overMaxLength = isOverMaxLength(value, maxLength);
  const innerRef = React.useRef<HTMLInputElement | null>(null);

  React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

  React.useEffect(() => {
    if (innerRef.current) {
      syncMaxLengthValidity(innerRef.current, value, maxLength);
    }
  }, [maxLength, value]);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      syncMaxLengthValidity(
        event.currentTarget,
        event.currentTarget.value,
        maxLength,
      );
      if (!isControlled) {
        setInnerValue(event.currentTarget.value);
      }
      onChange?.(event as Parameters<NonNullable<typeof onChange>>[0]);
    },
    [isControlled, maxLength, onChange],
  );

  const inputElementClassName = cn(
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-muted-foreground/72 sm:h-7.5 sm:leading-7.5",
    size === "sm" &&
      "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    props.type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    props.type === "file" &&
      "text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm",
    inputClassName,
  );

  return (
    <span
      className={
        cn(
          !unstyled &&
            "relative inline-flex w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-(--easy-shadow-surface) ring-ring/24 easy-interactive has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24",
          className,
        ) || undefined
      }
      data-size={size}
      data-slot="input-control"
    >
      {controlDecoration}
      {nativeInput ? (
        <input
          className={inputElementClassName}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          style={typeof style === "function" ? undefined : style}
          {...props}
          value={isControlled ? value : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          aria-invalid={overMaxLength ? true : ariaInvalid}
          onChange={handleChange}
          ref={innerRef}
        />
      ) : (
        <InputPrimitive
          className={inputElementClassName}
          data-slot="input"
          ref={innerRef}
          size={typeof size === "number" ? size : undefined}
          style={style}
          {...props}
          value={isControlled ? value : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          aria-invalid={overMaxLength ? true : ariaInvalid}
          onChange={handleChange}
        />
      )}
    </span>
  );
});

export { InputPrimitive };
