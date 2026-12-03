import { http } from "@/shared/api/http";
import { isApiError, type ApiResponse } from "@/shared/api/types";
import type { AgendaItem } from "@/entities/agenda/model/useAgenda";

const ENDPOINT = {
    BY_EVENT: (eventId: number | string) => `agendas/${eventId}`,
};

/** The API stores an event's agenda as `{ data: { agenda: [...] } }`. */
type AgendaPayload = { data?: { agenda?: AgendaItem[] } };

/** The event's sessions; an event without an agenda yet (404) gives an empty list. */
const getByEvent = async (eventId: number | string): Promise<AgendaItem[]> => {
    try {
        const { data } = await http.get<ApiResponse<AgendaPayload>>(ENDPOINT.BY_EVENT(eventId));
        return data.payload?.data?.agenda ?? [];
    } catch (error) {
        if (isApiError(error) && error.status === 404) return [];
        throw error;
    }
};

const create = async (eventId: number | string, agenda: AgendaItem[]) => {
    const { data } = await http.post<ApiResponse<AgendaPayload>>(ENDPOINT.BY_EVENT(eventId), { data: { agenda } });
    return data;
};

const update = async (eventId: number | string, agenda: AgendaItem[]) => {
    const { data } = await http.put<ApiResponse<AgendaPayload>>(ENDPOINT.BY_EVENT(eventId), { data: { agenda } });
    return data;
};

const remove = async (eventId: number | string) => {
    const { data } = await http.delete<ApiResponse<unknown>>(ENDPOINT.BY_EVENT(eventId));
    return data;
};

/** Client-side agenda API (React Query hooks live in `model/`). */
export const agendaApi = {
    getByEvent,
    create,
    update,
    remove,
};
