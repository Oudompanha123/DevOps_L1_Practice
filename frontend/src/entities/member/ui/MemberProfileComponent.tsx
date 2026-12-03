"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/kit/avatar";

const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

/** Member name with their picture (initials when there is none or it fails to load). */
export const MemberComponent = ({ memberInfo }) => (
  <div className="flex min-w-0 items-center gap-3">
    <Avatar className="size-10 shrink-0">
      {memberInfo?.picture && <AvatarImage src={memberInfo.picture} alt="" className="object-cover" />}
      <AvatarFallback className="bg-secondary text-sm font-medium text-secondary-foreground">{initials(memberInfo?.memberName)}</AvatarFallback>
    </Avatar>
    <span className="truncate font-medium">{memberInfo?.memberName}</span>
  </div>
);
