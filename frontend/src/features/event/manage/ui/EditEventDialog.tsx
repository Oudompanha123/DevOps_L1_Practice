"use client";

import type { ReactElement } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { resolveCategoryId, uploadPoster, useCategories } from "@/entities/category";
import { EventForm, type EventFormResult } from "@/entities/event";
import { handleUpdateEvent } from "@/entities/event/api/updateEventAction";
import { FormDialog } from "@/shared/ui/form-dialog";

export interface EditableEvent {
    eventId: number;
    eventName: string;
    startDate: string;
    endDate: string;
    address: string;
    description: string;
    poster?: string;
    isPost: boolean;
    /** registration open; sent back unchanged (the form doesn't edit it) */
    isOpen?: boolean;
    maxAttendee: number;
    category?: { categoryId: number; categoryName: string };
}

type EditEventDialogProps = {
    event: EditableEvent;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    trigger?: ReactElement;
};

/** Update-event dialog, used by the events board card menu and the event detail page. */
export function EditEventDialog({ event, open, onOpenChange, trigger }: EditEventDialogProps) {
    const categories = useCategories(open);

    const onSubmit = async (values: EventFormResult) => {
        const category = await resolveCategoryId(values.category);
        if (!category.id) {
            toast.error(category.error);
            return;
        }
        const poster = values.image ? await uploadPoster(values.image) : event.poster;

        try {
            const res = await handleUpdateEvent(event.eventId, {
                eventName: values.name,
                description: values.description,
                startDate: values.startDate,
                endDate: values.endDate,
                duration: values.duration,
                address: values.address,
                poster,
                isOpen: event.isOpen,
                isPost: values.isPost,
                maxAttendee: values.maxAttendee,
                categoryId: category.id,
            });
            if (res?.status === "OK") {
                toast.success("Event updated.");
                onOpenChange(false);
            } else {
                toast.error(`Can't update the event. ${res?.detail ?? ""}`.trim());
            }
        } catch {
            toast.error("Failed to update the event. Please try again.");
        }
    };

    return (
        <FormDialog open={open} onOpenChange={onOpenChange} title="Update Event" className="sm:max-w-3xl" trigger={trigger}>
            {open && (
                <EventForm
                    categories={categories}
                    defaults={{
                        name: event.eventName,
                        startDate: event.startDate,
                        endDate: event.endDate,
                        maxAttendee: event.maxAttendee,
                        address: event.address,
                        description: event.description,
                        isPost: event.isPost,
                        category: event.category,
                        posterUrl: event.poster,
                    }}
                    submitLabel="Update"
                    submitIcon={<Pencil aria-hidden="true" />}
                    onSubmit={onSubmit}
                    onCancel={() => onOpenChange(false)}
                />
            )}
        </FormDialog>
    );
}
