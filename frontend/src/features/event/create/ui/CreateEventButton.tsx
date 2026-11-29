"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { addNewEventAction } from "@/entities/category/api/categoryAction";
import { resolveCategoryId, uploadPoster, useCategories } from "@/entities/category";
import { EventForm, type EventFormResult } from "@/entities/event";
import { OPEN_CREATE_EVENT } from "@/features/event/create/model/openCreateEvent";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";

/** Navbar "New Event" button + the create-event dialog (also opened by "Get Started"). */
export const CreateEventButton = () => {
    const [open, setOpen] = useState(false);
    const categories = useCategories(open);

    // "Get Started" on the overview opens this dialog
    useEffect(() => {
        const show = () => setOpen(true);
        window.addEventListener(OPEN_CREATE_EVENT, show);
        return () => window.removeEventListener(OPEN_CREATE_EVENT, show);
    }, []);

    const onSubmit = async (values: EventFormResult) => {
        const category = await resolveCategoryId(values.category);
        if (!category.id) {
            toast.error(category.error);
            return;
        }
        const poster = values.image ? await uploadPoster(values.image) : undefined;

        const res = await addNewEventAction({
            eventName: values.name,
            description: values.description,
            startDate: values.startDate,
            endDate: values.endDate,
            duration: values.duration,
            address: values.address,
            poster,
            isPost: values.isPost,
            maxAttendee: values.maxAttendee,
            categoryId: category.id,
        });

        if (res?.status === "CREATED") {
            toast.success("Event created.");
            setOpen(false);
            return;
        }
        const detail = res?.Errors?.description || res?.Errors?.poster || res?.detail || "";
        if (res?.status == 404) toast.error(`Please select the category again. ${detail}`.trim());
        else toast.error(`Can't create the event. Please check each field. ${detail}`.trim());
    };

    return (
        <FormDialog
            open={open}
            onOpenChange={setOpen}
            title="Create Event"
            className="sm:max-w-3xl"
            trigger={
                <Button variant="secondary" className="h-11 rounded-full bg-background-ui px-3 text-primary-text hover:bg-accent lg:px-5" aria-label="New event">
                    <Plus className="size-5" aria-hidden="true" />
                    <span className="hidden lg:inline">New Event</span>
                </Button>
            }
        >
            {/* mounted only while open, so every open starts with an empty form */}
            {open && (
                <EventForm
                    categories={categories}
                    futureStartOnly
                    submitLabel="Create"
                    submitIcon={<Plus aria-hidden="true" />}
                    onSubmit={onSubmit}
                    onCancel={() => setOpen(false)}
                />
            )}
        </FormDialog>
    );
};
