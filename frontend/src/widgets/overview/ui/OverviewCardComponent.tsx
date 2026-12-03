import { CalendarCheck, CalendarDays, UserRound, Users, type LucideIcon } from "lucide-react"
import { cn } from "@/shared/lib/utils"

const STYLES: Record<string, { gradient: string; icon: LucideIcon; iconColor: string }> = {
    event: { gradient: "from-violet-500 to-blue-300", icon: CalendarDays, iconColor: "text-[#7B61FF]" },
    published: { gradient: "from-blue-300 to-blue-300/50", icon: CalendarCheck, iconColor: "text-[#8BB4FF]" },
    attendee: { gradient: "from-[#9288ff] to-[#948BFF]/50", icon: Users, iconColor: "text-[#948BFF]" },
    member: { gradient: "from-violet-400 to-violet-400/50", icon: UserRound, iconColor: "text-[#B08BFF]" },
}

/** Count tile on the overview (events, published events, attendees, members). */
export const OverviewCardComponent = ({ title, count, logo }) => {
    const { gradient, icon: Icon, iconColor } = STYLES[logo] ?? STYLES.member
    return (
        <div className={cn("relative space-y-5 overflow-hidden rounded-2xl bg-linear-to-r p-4 text-white", gradient)}>
            <div className="flex items-center gap-4">
                <span className="w-fit rounded-full bg-white p-2">
                    <Icon className={cn("size-6", iconColor)} aria-hidden="true" />
                </span>
                <p className="text-base font-medium">{title}</p>
            </div>
            <p className="text-2xl font-semibold">{count}</p>
            <div aria-hidden="true" className="absolute -top-8 -right-14 size-24 rounded-full bg-white/25" />
            <div aria-hidden="true" className="absolute -right-2 -bottom-8 size-24 rounded-full bg-white/25" />
        </div>
    )
}
