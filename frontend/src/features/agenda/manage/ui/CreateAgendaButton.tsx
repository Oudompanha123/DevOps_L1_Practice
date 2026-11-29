"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCreateAgenda } from "@/entities/agenda";
import { isApiError } from "@/shared/api/types";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";
import { AgendaEditor, type AgendaItem } from "./AgendaEditor";

/** "Create agenda" for an event that has none yet. The agenda list refreshes by itself. */
export function CreateAgendaButton({ id }: { id: string | number }) {
  const [open, setOpen] = useState(false);
  const createAgenda = useCreateAgenda(id);

  const onSubmit = async (agenda: AgendaItem[]) => {
    try {
      await createAgenda.mutateAsync(agenda);
      toast.success("Agenda created.");
      setOpen(false);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : "Can't create the agenda. Please try again.");
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title="Create Agenda"
      className="sm:max-w-2xl"
      trigger={
        <Button className="h-11 rounded-full px-5">
          <Plus aria-hidden="true" /> Create agenda
        </Button>
      }
    >
      {open && <AgendaEditor submitLabel="Save" onSubmit={onSubmit} onCancel={() => setOpen(false)} />}
    </FormDialog>
  );
}

export default CreateAgendaButton;
