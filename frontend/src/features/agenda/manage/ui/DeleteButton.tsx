"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDeleteAgenda } from "@/entities/agenda";
import { isApiError } from "@/shared/api/types";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

/** Deletes the event's whole agenda (after confirmation). The agenda list refreshes by itself. */
export function DeleteButton({ id }: { id: string | number }) {
  const deleteAgenda = useDeleteAgenda(id);
  return (
    <ConfirmDialog
      trigger={
        <Button variant="destructive" className="h-11 rounded-full px-5">
          <Trash2 aria-hidden="true" /> Delete agenda
        </Button>
      }
      image="/images/delete.svg"
      title="Delete this agenda?"
      description="All of its sessions are removed."
      onConfirm={async () => {
        try {
          await deleteAgenda.mutateAsync(undefined);
          toast.success("Agenda deleted.");
        } catch (error) {
          toast.error(isApiError(error) ? error.message : "Can't delete the agenda. Please try again.");
          return false;
        }
      }}
    />
  );
}

export default DeleteButton;
