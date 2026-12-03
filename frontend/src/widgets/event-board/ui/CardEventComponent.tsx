"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Lock, MapPin } from "lucide-react";
import { toast } from "sonner";
import { EventActionButton } from "@/features/event/manage";
import { handleChangeStatusAction } from "@/entities/event/api/eventStatusAction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";
import { Card } from "@/shared/ui/kit/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

const FALLBACK_POSTER = "https://buffer.com/library/content/images/size/w1200/2023/10/free-images.jpg";

const dayMonth = (value: string) => {
  const date = new Date(value);
  return {
    day: date.getDate().toString().padStart(2, "0"),
    month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
  };
};

/** Events board grid: poster, date chip, open/closed toggle, visibility and links. */
export default function CardEventComponent({ eventData, userRole }) {
  const router = useRouter();
  const canManage = userRole !== "ROLE_USER";

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 lg:gap-5 2xl:gap-6">
      {eventData.map((data) => {
        const { day, month } = dayMonth(data.startDate);
        const statusClass = data.isOpen ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-red-100 text-red-700 hover:bg-red-200";
        return (
          <Card key={data.eventId} className="min-w-0 gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-lg">
            <div className="relative h-48 w-full bg-muted sm:h-52 xl:h-56">
              <Image src={data.poster || FALLBACK_POSTER} alt="" fill sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-x-3 top-3 flex items-start justify-between">
                <div className="flex h-11 w-10 flex-col items-center justify-center rounded-xl bg-white text-sm leading-tight text-primary-text">
                  <span className="font-semibold">{day}</span>
                  <small className="font-semibold text-red-500">{month}</small>
                </div>
                <EventActionButton userRole={userRole} {...data} />
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="line-clamp-1 min-w-0 flex-1 font-bold">{data.eventName}</h3>
                {canManage ? (
                  <ConfirmDialog
                    trigger={
                      <button
                        type="button"
                        aria-label={`Status: ${data.isOpen ? "open" : "closed"}. Change status`}
                        className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", statusClass)}
                      >
                        {data.isOpen ? "Open" : "Closed"}
                      </button>
                    }
                    image="/images/question.svg"
                    title={data.isOpen ? "Close registration for this event?" : "Open registration for this event?"}
                    variant="default"
                    onConfirm={async () => {
                      await handleChangeStatusAction(data.eventId, data.isOpen ? "close" : "open");
                      toast.success(data.isOpen ? "Registration closed." : "Registration opened.");
                      router.refresh();
                    }}
                  />
                ) : (
                  <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold", statusClass)}>{data.isOpen ? "Open" : "Closed"}</span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <p className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="size-4 shrink-0 text-purple" aria-hidden="true" />
                  <span className="line-clamp-1">{data.address}</span>
                </p>
                <p className="flex shrink-0 items-center gap-1.5">
                  {data.isPost ? <Globe className="size-4" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
                  {data.isPost ? "Public" : "Private"}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button asChild variant="outline" className="h-10 flex-1 rounded-full border-purple-text text-purple-text hover:bg-secondary hover:text-purple-text">
                  <Link href={`/attendees/${data.eventId}`}>View attendees</Link>
                </Button>
                <Button asChild className="h-10 flex-1 rounded-full">
                  <Link href={`/event-detail/${data.eventId}`}>View detail</Link>
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
