"use client";

import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";
import { openCreateEventDialog } from "@/features/event/create/model/openCreateEvent";

/** "Get Started" on the overview hero: opens the navbar's create-event dialog. */
export const Getstart = ({ className, ...props }: ComponentProps<"button">) => (
    <button
        type="button"
        onClick={openCreateEventDialog}
        className={cn(
            "mt-4 rounded-full bg-white px-8 py-3 text-sm font-bold text-primary-text transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:mt-8",
            className,
        )}
        {...props}
    >
        Get Started
    </button>
);
