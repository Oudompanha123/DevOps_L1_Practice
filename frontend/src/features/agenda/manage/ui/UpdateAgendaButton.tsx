"use client";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { useUpdateAgenda } from "@/entities/agenda";
import { isApiError } from "@/shared/api/types";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";
import { AgendaEditor, type AgendaItem } from "./AgendaEditor";

/** "Edit agenda": opens the current sessions for editing. The agenda list refreshes by itself. */
export function UpdateAgendaButton({ id, agenda }: { id: string | number; agenda: AgendaItem[] }) {
  const [open, setOpen] = useState(false);
  const updateAgenda = useUpdateAgenda(id);

  const onSubmit = async (items: AgendaItem[]) => {
    try {
      await updateAgenda.mutateAsync(items);
      toast.success("Agenda updated.");
      setOpen(false);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : "Can't update the agenda. Please try again.");
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title="Edit Agenda"
      className="sm:max-w-2xl"
      trigger={
        <Button className="h-11 rounded-full bg-green-ui px-5 hover:bg-green-ui/90">
          <Pencil aria-hidden="true" /> Edit agenda
        </Button>
      }
    >
      {open && <AgendaEditor initial={agenda} submitLabel="Update" onSubmit={onSubmit} onCancel={() => setOpen(false)} />}
    </FormDialog>
  );
}

export default UpdateAgendaButton;
