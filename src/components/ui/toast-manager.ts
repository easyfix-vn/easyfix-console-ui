"use client";

import { Toast } from "@base-ui/react/toast";

export const rawToastManager = Toast.createToastManager();

type RawToastManager = typeof rawToastManager;
type RawAddOptions = Parameters<RawToastManager["add"]>[0];

export type ToastMessageType = "error" | "halo" | "info" | "loading" | "success" | "warning";

// Keep custom Base UI message types while suggesting the built-in treatments.
export type ToastAddOptions = Omit<RawAddOptions, "type"> & {
  type?: ToastMessageType | (string & Record<never, never>);
  position?: ToastPosition;
};

export const toastManager: Omit<RawToastManager, "add"> & {
  add(options: ToastAddOptions): ReturnType<RawToastManager["add"]>;
} = Object.create(rawToastManager, {
  add: {
    value(options: ToastAddOptions) {
      const { position, ...rest } = options;
      const existingData =
        typeof rest.data === "object" && rest.data !== null
          ? (rest.data as Record<string, unknown>)
          : {};
      return rawToastManager.add({
        ...rest,
        data: { ...existingData, position },
      });
    },
    writable: true,
    configurable: true,
    enumerable: true,
  },
});

export const anchoredToastManager: ReturnType<typeof Toast.createToastManager> =
  Toast.createToastManager();

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
