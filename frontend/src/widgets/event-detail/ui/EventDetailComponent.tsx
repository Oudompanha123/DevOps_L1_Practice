"use client";
import { CalendarDays, Clock, Globe, Lock, MapPin, Users } from "lucide-react";
import { UpdateEventButton } from "@/features/event/manage";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/kit/badge";
import { Card } from "@/shared/ui/kit/card";

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }) : "-";

/** Poster, title, status and key facts at the top of the event detail page. */
export const EventDetail = ({ eventData, userRole }) => {
  const event = eventData;
  if (!event) return null;

  return (
    <Card className="gap-0 overflow-hidden rounded-3xl border-slate-100 p-4 shadow-none sm:p-6">
      <div className="relative h-56 overflow-hidden rounded-2xl bg-muted sm:h-72 lg:h-96">
        {event.poster && (
          <>
            {/* blurred copy fills the space around the poster */}
            <div className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-2xl" style={{ backgroundImage: `url(${event.poster})` }} aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element -- the poster keeps its own aspect ratio */}
            <img src={event.poster} alt="" className="relative size-full object-contain" />
          </>
        )}
        {userRole !== "ROLE_USER" && (
          <span className="absolute top-3 right-3 z-10">
            <UpdateEventButton event={event} />
          </span>
        )}
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 text-2xl font-semibold break-words text-primary-text lg:text-3xl">{event.eventName}</h1>
          <Badge className={cn("rounded-full px-4 py-1 text-sm", event.isOpen ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700")}>
            {event.isOpen ? "Open" : "Closed"}
          </Badge>
        </div>
        {event.description && <p className="max-w-3xl text-muted-foreground">{event.description}</p>}
        <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-x-8">
          <div className="flex items-center gap-2">
            <dt><MapPin className="size-5 text-purple" aria-hidden="true" /><span className="sr-only">Location</span></dt>
            <dd>{event.address || "-"}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt><CalendarDays className="size-5 text-purple" aria-hidden="true" /><span className="sr-only">Date</span></dt>
            <dd>{formatDate(event.startDate)}</dd>
          </div>
          {event.duration && (
            <div className="flex items-center gap-2">
              <dt><Clock className="size-5 text-purple" aria-hidden="true" /><span className="sr-only">Duration</span></dt>
              <dd>{event.duration}</dd>
            </div>
          )}
          {event.maxAttendee != null && (
            <div className="flex items-center gap-2">
              <dt><Users className="size-5 text-purple" aria-hidden="true" /><span className="sr-only">Maximum attendees</span></dt>
              <dd>{event.maxAttendee} attendees max</dd>
            </div>
          )}
          <div className="flex items-center gap-2">
            <dt>
              {event.isPost ? <Globe className="size-5 text-purple" aria-hidden="true" /> : <Lock className="size-5 text-purple" aria-hidden="true" />}
              <span className="sr-only">Visibility</span>
            </dt>
            <dd>{event.isPost ? "Public" : "Private"}</dd>
          </div>
        </dl>
      </div>
    </Card>
  );
};
