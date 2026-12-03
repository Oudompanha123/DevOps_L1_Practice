"use client";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAttendeeAction } from "@/entities/attendee/api/attendeeDeleteAction";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

export function DeleteAttendeeComponent({ attendeeId, userRole }) {
  if (userRole !== "ROLE_ADMIN" && userRole !== "ROLE_SUB_ADMIN") return null;

  return (
    <ConfirmDialog
      trigger={
        <Button variant="ghost" size="icon" aria-label="Remove attendee" className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
          <Trash2 />
        </Button>
      }
      image="/images/delete.svg"
      title="Remove this attendee?"
      onConfirm={async () => {
        try {
          await deleteAttendeeAction(attendeeId);
          toast.success("Attendee removed.");
        } catch {
          toast.error("Failed to remove the attendee. Please try again.");
          return false;
        }
      }}
    />
  );
}
