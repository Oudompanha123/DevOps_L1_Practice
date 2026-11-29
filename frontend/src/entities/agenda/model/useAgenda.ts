"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { agendaApi } from "@/entities/agenda/api/agenda-api";

export interface AgendaItem {
    topic: string;
    startTime: string;
    endTime: string;
    speaker?: string;
    description?: string;
}

export const agendaKeys = {
    all: ["agenda"] as const,
    byEvent: (eventId: number | string) => ["agenda", String(eventId)] as const,
};

/** An event's agenda sessions (empty list when it has none yet). */
export function useAgendaQuery(eventId: number | string) {
    return useQuery({
        queryKey: agendaKeys.byEvent(eventId),
        queryFn: () => agendaApi.getByEvent(eventId),
    });
}

/** Shared by create / update / delete: refresh the event's agenda once the change is saved. */
function useAgendaMutation<TVars>(eventId: number | string, mutationFn: (vars: TVars) => Promise<unknown>) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: agendaKeys.byEvent(eventId) }),
    });
}

export const useCreateAgenda = (eventId: number | string) =>
    useAgendaMutation(eventId, (agenda: AgendaItem[]) => agendaApi.create(eventId, agenda));

export const useUpdateAgenda = (eventId: number | string) =>
    useAgendaMutation(eventId, (agenda: AgendaItem[]) => agendaApi.update(eventId, agenda));

export const useDeleteAgenda = (eventId: number | string) =>
    useAgendaMutation(eventId, () => agendaApi.remove(eventId));
