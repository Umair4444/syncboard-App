"use client";

import * as React from "react";
import { toast as sonnerToast } from "sonner";

// For compatibility with your old type imports
export type ToastActionElement = React.ReactNode;
export interface ToastProps {
  title?: string;
  description?: string;
  action?: ToastActionElement;
  variant?: "default" | "success" | "error" | "warning";
}

type ToasterToast = ToastProps & {
  id?: string | number;
};

function toast({ title, description, action, variant = "default" }: ToasterToast) {
  switch (variant) {
    case "success":
      return sonnerToast.success(title ?? "Success", { description, action });
    case "error":
      return sonnerToast.error(title ?? "Error", { description, action });
    case "warning":
      return sonnerToast.warning(title ?? "Warning", { description, action });
    default:
      return sonnerToast(title ?? "", { description, action });
  }
}

function useToast() {
  return {
    toast,
    dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
  };
}

export { useToast, toast };
