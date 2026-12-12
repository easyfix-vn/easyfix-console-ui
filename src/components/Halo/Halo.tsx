"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Button, type ButtonProps } from "../ui/button";
import { Card } from "../ui/card";
import { Input, type InputProps } from "../ui/input";
import { Textarea, type TextareaProps } from "../ui/textarea";
import { cn } from "../../lib/utils";
import { HaloEffect, type HaloSurfaceOptions } from "./HaloSurface";

export type HaloInputProps = InputProps & HaloSurfaceOptions;
export type HaloTextareaProps = TextareaProps & HaloSurfaceOptions;
export type HaloButtonProps = ButtonProps & HaloSurfaceOptions;
export type HaloCardProps = ComponentPropsWithoutRef<typeof Card> & HaloSurfaceOptions;

export const HaloInput = forwardRef<HTMLInputElement, HaloInputProps>(
  function HaloInput({ frosted = true, motion, className, controlDecoration, ...props }, ref) {
    return <Input {...props} ref={ref} controlDecoration={<><HaloEffect motion={props.disabled ? "none" : motion} />{controlDecoration}</>}
      className={cn("ef-halo ef-halo-field", frosted && "ef-halo-frosted", className)} />;
  },
);

export const HaloTextarea = forwardRef<HTMLTextAreaElement, HaloTextareaProps>(
  function HaloTextarea({ frosted = true, motion, className, controlDecoration, ...props }, ref) {
    return <Textarea {...props} ref={ref} controlDecoration={<><HaloEffect motion={props.disabled ? "none" : motion} />{controlDecoration}</>}
      className={cn("ef-halo ef-halo-field", frosted && "ef-halo-frosted", className)} />;
  },
);

export const HaloButton = forwardRef<HTMLButtonElement, HaloButtonProps>(
  function HaloButton({ frosted = true, motion, className, variant = "default", loading, children, ...props }, ref) {
    const inactive = Boolean(loading || props.disabled || props["aria-disabled"] === true || props["aria-disabled"] === "true");
    const blockLink = props.render && inactive;
    return <Button variant={variant} {...props} ref={ref} loading={loading} aria-busy={loading || undefined}
      aria-disabled={loading || props.disabled || props["aria-disabled"]}
      tabIndex={blockLink ? -1 : props.tabIndex}
      onClickCapture={blockLink ? event => { event.preventDefault(); event.stopPropagation(); } : props.onClickCapture}
      className={cn("ef-halo ef-halo-button", frosted && "ef-halo-frosted", className)}
      data-halo-variant={variant}>
      <HaloEffect motion={inactive ? "none" : motion} />
      {children}
    </Button>;
  },
);

export const HaloCard = forwardRef<HTMLDivElement, HaloCardProps>(
  function HaloCard({ frosted = true, motion, className, children, ...props }, ref) {
    return <Card {...props} ref={ref}
      className={cn("ef-halo ef-halo-card", frosted && "ef-halo-frosted", className)}>
      <HaloEffect motion={motion} trail />
      {children}
    </Card>;
  },
);
