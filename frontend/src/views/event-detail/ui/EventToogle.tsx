'use client'

import { Boxes, CalendarClock } from "lucide-react";
import { MaterialComponent } from "@/widgets/material-board";
import { AgendaComponet as AgendaComponent } from "@/widgets/agenda-board";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/kit/tabs";

/** Materials / Agenda tabs on the event detail page. */
export const EventToggle = ({ id, userRole, userId, endDate }) => (
    <Tabs defaultValue="material" className="gap-6">
        <TabsList className="h-12! w-full rounded-2xl bg-background-ui p-1.5 sm:w-fit">
            <TabsTrigger value="material" className="h-full rounded-xl px-6 data-[state=active]:shadow-sm">
                <Boxes aria-hidden="true" /> Materials
            </TabsTrigger>
            <TabsTrigger value="agenda" className="h-full rounded-xl px-6 data-[state=active]:shadow-sm">
                <CalendarClock aria-hidden="true" /> Agenda
            </TabsTrigger>
        </TabsList>
        <TabsContent value="material">
            <MaterialComponent id={id} userRole={userRole} userId={userId} endDate={endDate} />
        </TabsContent>
        <TabsContent value="agenda">
            <AgendaComponent id={id} userRole={userRole} />
        </TabsContent>
    </Tabs>
)
