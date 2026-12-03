"use client";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

/** Confirmation shown after picking a new role in the member table. */
export function ChangeRoleComponent({
  role,
  open,
  onOpenChange,
  onConfirm,
}: {
  role: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => unknown;
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      image="/images/Questions-pana.svg"
      title={`Change this member's role to ${role}?`}
      description={role === "Admin" ? "There is one admin: you will become a Sub Admin and be signed out." : undefined}
      variant="default"
      onConfirm={onConfirm}
    />
  );
}
