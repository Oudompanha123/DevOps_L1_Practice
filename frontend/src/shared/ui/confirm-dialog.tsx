"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/kit/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/kit/alert-dialog";

type ConfirmDialogProps = {
  /** the element that opens the dialog (rendered asChild); omit when `open` is controlled */
  trigger?: ReactElement;
  /** controlled mode, e.g. opened after picking a menu item */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** illustration above the title, e.g. "/images/delete.svg" */
  image?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "destructive" (red) or "default" (brand) confirm button */
  variant?: "destructive" | "default";
  /** runs on confirm; the dialog stays open with a spinner until it settles. Return false to keep it open. */
  onConfirm: () => unknown | Promise<unknown>;
};

/** Yes/No confirmation (delete, approve...) built on shadcn AlertDialog. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  image,
  confirmLabel = "Yes",
  cancelLabel = "No",
  variant = "destructive",
  onConfirm,
  open: controlledOpen,
  onOpenChange,
}: ConfirmDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (o: boolean) => (onOpenChange ? onOpenChange(o) : setUncontrolledOpen(o));
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      const result = await onConfirm();
      if (result !== false) setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent className="max-w-[min(calc(100%-2rem),22rem)] rounded-3xl">
        <AlertDialogHeader className="items-center text-center sm:text-center">
          {image && <Image src={image} alt="" width={200} height={160} className="mb-2 h-auto w-3/5" />}
          <AlertDialogTitle className="text-lg font-bold text-primary-text">{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
          <AlertDialogCancel disabled={busy} className="w-28 rounded-full">{cancelLabel}</AlertDialogCancel>
          {/* a plain button (not AlertDialogAction) so the dialog stays open while onConfirm runs */}
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className={cn(buttonVariants({ variant: variant === "destructive" ? "destructive" : "default" }), "w-28 rounded-full")}
          >
            {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
