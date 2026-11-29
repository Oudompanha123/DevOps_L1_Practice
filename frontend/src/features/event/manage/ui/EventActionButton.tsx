"use client";
import { useState } from "react";
import { CopyPlus, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import deleteEvent from "@/entities/event/api/deleteEventAction";
import { addAgendaToCloneAction, addMaterialToCloneAction, getAgendaByIdAction, getEventByIdAction, updateEventFormAction } from "@/entities/event/api/eventFormAction";
import { addNewEventAction, getEventByNameOrgAction } from "@/entities/category/api/categoryAction";
import { getMaterialByEventId } from "@/entities/material/api/materialService";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/kit/dropdown-menu";
import { EditEventDialog, type EditableEvent } from "./EditEventDialog";

type EventActionButtonProps = EditableEvent & { duration?: string | number; userRole: string };

/**
 * Copies an event (with its registration form, agenda and materials) as "Name (n)", starting tomorrow.
 * Returns the API status of the new event.
 */
async function cloneEvent(id: number) {
  const res = await getEventByIdAction(id);
  const eventData = res?.payload;
  const now = Date.now();
  const baseName = eventData?.eventName.replace(/\(\d+\)$/, "").trim();
  const sameName = await getEventByNameOrgAction(baseName);
  const count = sameName?.payload?.length;

  const resInsert = await addNewEventAction({
    eventName: count > 0 ? `${baseName} (${count})` : baseName,
    description: eventData?.description,
    startDate: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(now + 48 * 60 * 60 * 1000).toISOString(),
    duration: eventData?.duration,
    address: eventData?.address,
    poster: eventData?.poster,
    isPost: eventData?.isPost,
    maxAttendee: eventData?.maxAttendee,
    categoryId: eventData?.category?.categoryId,
  });
  const newId = resInsert?.payload?.eventId;

  // registration form
  await updateEventFormAction({ data: { form: res?.payload?.form?.form } }, newId);

  // agenda
  const agendaApi = await getAgendaByIdAction(id);
  if (agendaApi != undefined) {
    await addAgendaToCloneAction({ data: { agenda: agendaApi?.payload?.data?.agenda } }, newId);
  }

  // materials
  const materialApi = await getMaterialByEventId(id);
  if (materialApi != undefined) {
    await addMaterialToCloneAction(materialApi?.payload?.map((item) => ({ ...item, eventId: newId })));
  }

  return resInsert;
}

/** "⋯" menu on an events-board card: Update, Delete (admin) and Duplicate. */
export const EventActionButton = ({ userRole, duration: _duration, ...event }: EventActionButtonProps) => {
  const [dialog, setDialog] = useState<"edit" | "delete" | "clone" | null>(null);
  if (userRole === "ROLE_USER") return null;
  const isAdmin = userRole === "ROLE_ADMIN";
  const close = (o: boolean) => !o && setDialog(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" aria-label={`Actions for ${event.eventName}`} className="size-8 rounded-full bg-white/90 hover:bg-white">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setDialog("edit")}>
            <Pencil className="text-blue-600" /> Update
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setDialog("clone")}>
            <CopyPlus className="text-blue-600" /> Duplicate
          </DropdownMenuItem>
          {isAdmin && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <EditEventDialog event={event} open={dialog === "edit"} onOpenChange={close} />

      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={close}
        image="/images/delete.svg"
        title="Remove this event?"
        description="Its attendees, agenda and materials go with it."
        onConfirm={async () => {
          try {
            await deleteEvent(event.eventId);
            toast.success("Event deleted.");
          } catch {
            toast.error("Failed to delete the event. Please try again.");
            return false;
          }
        }}
      />

      <ConfirmDialog
        open={dialog === "clone"}
        onOpenChange={close}
        image="/images/clone-illu.svg"
        title="Duplicate this event?"
        description="The copy starts tomorrow and includes the registration form, agenda and materials."
        variant="default"
        onConfirm={async () => {
          const res = await cloneEvent(event.eventId);
          if (res?.status === "CREATED") toast.success("Event duplicated.");
          else if (res?.status == 404) toast.error(`Please select the category again. ${res?.detail ?? ""}`.trim());
          else toast.error(`Can't duplicate this event. ${res?.detail ?? ""}`.trim());
        }}
      />
    </>
  );
};
