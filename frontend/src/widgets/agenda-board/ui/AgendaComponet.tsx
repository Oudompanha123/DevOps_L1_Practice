'use client'

import { CalendarClock, Loader2, RotateCw } from "lucide-react";
import { AgendaComponent as AgendaSlot, useAgendaQuery } from "@/entities/agenda";
import { CreateAgendaButton, DeleteButton, UpdateAgendaButton } from "@/features/agenda/manage";
import { isApiError } from "@/shared/api/types";
import { Button } from "@/shared/ui/kit/button";

/** "13:30" -> "1:30 PM" */
const to12h = (time?: string) => {
  if (!time) return "";
  const [h, m] = time.split(":");
  if (m === undefined) return "";
  const hours = parseInt(h, 10);
  return `${hours % 12 || 12}:${m.padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
};

/** Agenda tab on the event detail page: the sessions, and create / edit / delete for organizers. */
export default function AgendaComponent({ id, userRole }) {
  const { data: agenda, isPending, isError, error, refetch, isFetching } = useAgendaQuery(id);
  const canEdit = userRole !== "ROLE_USER";
  const hasAgenda = !!agenda?.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-primary-text sm:text-2xl">Agenda</h2>
        {canEdit && !isPending && !isError && (
          <div className="flex flex-wrap gap-2">
            {hasAgenda ? (
              <>
                <DeleteButton id={id} />
                <UpdateAgendaButton id={id} agenda={agenda} />
              </>
            ) : (
              <CreateAgendaButton id={id} />
            )}
          </div>
        )}
      </div>

      {isPending ? (
        <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Loading agenda" /></div>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-4 py-12 text-center">
          <p className="font-medium text-destructive">{isApiError(error) ? error.message : "Can't load the agenda."}</p>
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="rounded-full">
            <RotateCw className={isFetching ? "animate-spin" : undefined} aria-hidden="true" /> Try again
          </Button>
        </div>
      ) : hasAgenda ? (
        <ol className="space-y-4">
          {agenda.map((item, index) => (
            <AgendaSlot
              key={index}
              no={index + 1}
              startTime={to12h(item?.startTime)}
              endTime={to12h(item?.endTime)}
              title={item?.topic}
              description={item?.description}
              speaker={item?.speaker}
            />
          ))}
        </ol>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-4 py-16 text-center">
          <CalendarClock className="size-12 text-purple-text" aria-hidden="true" />
          <p className="text-lg font-semibold text-primary-text">No agenda yet</p>
          <p className="text-muted-foreground">{canEdit ? "Create an agenda so attendees know what's happening and when." : "The organizers haven't published an agenda yet."}</p>
        </div>
      )}
    </div>
  );
}
