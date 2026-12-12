"use client";

import { forwardRef } from "react";
import { Button, type ButtonProps } from "../ui/button";

export type EasyButtonProps = ButtonProps;

// Keep the legacy slot for consumers that style or test EasyButton.
export const EasyButton = forwardRef<HTMLButtonElement, EasyButtonProps>(
  function EasyButton(props, ref) {
    return <Button data-slot="easy-button" {...props} ref={ref} />;
  },
);
