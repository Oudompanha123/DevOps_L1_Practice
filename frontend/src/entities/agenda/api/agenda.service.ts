"use server"
// Server-side read used by "Duplicate event" (entities/event/api/eventFormAction.ts). Client
// components use the React Query hooks in entities/agenda/model instead.
import { headerToken } from "@/shared/api/headerToken";

export const getAgendaByEventId = async (id) => {
  try {
    const header = await headerToken()
    const res = await fetch(`${process.env.API_URL}agendas/${id}`, {
      next: { tags: ['agendas'] },
      cache: "no-store",
      headers: header
    });

    if (!res.ok) {
      throw new Error(`HTTP error! Status: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching the agenda data:", error);
  }
};
