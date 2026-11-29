"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/shared/ui/kit/button";
import { EditEventDialog, type EditableEvent } from "./EditEventDialog";

/** Pencil button on the event detail poster: opens the update-event dialog for this event. */
export const UpdateEventButton = ({ event }: { event: EditableEvent }) => {
  const [open, setOpen] = useState(false);
  if (!event) return null;
  return (
    <EditEventDialog
      event={event}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="secondary" size="icon" aria-label="Update event" className="size-10 rounded-full bg-white/90 hover:bg-white">
          <Pencil />
        </Button>
      }
    />
  );
};
