"use client";

import type { ReactElement, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/kit/dialog";

type FormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** element that opens the dialog (rendered asChild); omit when opened from elsewhere */
  trigger?: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Create/edit form in a shadcn Dialog: scrolls on small screens, full width minus a gutter on phones. */
export function FormDialog({ open, onOpenChange, trigger, title, description, className, children }: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn("max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto rounded-3xl sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-primary-text lg:text-xl">{title}</DialogTitle>
          <DialogDescription className={description ? undefined : "sr-only"}>{description ?? title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
