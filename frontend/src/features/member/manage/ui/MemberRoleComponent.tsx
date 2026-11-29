"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ChevronDown, Shield, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { updateMemberAction } from "@/entities/member/api/memberAction";
import { ChangeRoleComponent } from "@/features/member/manage/ui/ChangeRoleComponent";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/kit/dropdown-menu";

type RoleKey = "ROLE_ADMIN" | "ROLE_SUB_ADMIN" | "ROLE_USER";

const ROLES: Record<RoleKey, { label: string; icon: LucideIcon; className: string }> = {
  ROLE_ADMIN: { label: "Admin", icon: ShieldCheck, className: "border-purple text-purple" },
  ROLE_SUB_ADMIN: { label: "Sub Admin", icon: Shield, className: "border-[#088A4C] text-[#088A4C]" },
  ROLE_USER: { label: "User", icon: UserRound, className: "border-[#457EFF] text-[#457EFF]" },
};

const roleInfo = (role: string) => ROLES[role as RoleKey] ?? { label: "Unknown", icon: UserRound, className: "" };

/**
 * A member's role. Admins can change other members' roles (with a confirmation). Making someone
 * Admin hands the admin role over: the current admin becomes Sub Admin and is signed out.
 */
export const MemberRoleComponent = ({ memberId, memberRoles, userRole, userId }) => {
  const [pending, setPending] = useState<RoleKey | null>(null);
  const router = useRouter();
  const current = roleInfo(memberRoles);
  const editable = userRole === "ROLE_ADMIN" && memberRoles !== "ROLE_ADMIN";
  const pillClass = cn("h-8 w-32 justify-between rounded-full border bg-white px-3 text-sm font-medium", current.className);

  const changeRole = async () => {
    if (!pending) return;
    const response = await updateMemberAction(memberId, pending);
    if (response?.status !== "OK") {
      toast.error(response?.detail ?? response?.message ?? "Couldn't change the role.");
      return false;
    }
    if (pending === "ROLE_ADMIN") {
      await updateMemberAction(userId, "ROLE_SUB_ADMIN");
      toast.success("Admin role handed over. Please sign in again.");
      signOut({ callbackUrl: "/login" });
      return;
    }
    toast.success(`Role changed to ${roleInfo(pending).label}.`);
    setPending(null);
    router.refresh(); // updateMemberAction doesn't revalidate the member list
  };

  if (!editable) {
    return <span className={cn(pillClass, "inline-flex items-center justify-center")}>{current.label}</span>;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={cn(pillClass, "hover:bg-accent")} aria-label={`Role: ${current.label}. Change role`}>
            {current.label}
            <ChevronDown className="size-4 opacity-70" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44">
          <DropdownMenuLabel className="text-xs text-muted-foreground">Change role to</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {(Object.keys(ROLES) as RoleKey[])
            .filter((r) => r !== memberRoles)
            .map((r) => {
              const { label, icon: Icon } = ROLES[r];
              return (
                <DropdownMenuItem key={r} onSelect={() => setPending(r)}>
                  <Icon /> {label}
                </DropdownMenuItem>
              );
            })}
        </DropdownMenuContent>
      </DropdownMenu>

      <ChangeRoleComponent
        role={pending ? roleInfo(pending).label : ""}
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        onConfirm={changeRole}
      />
    </>
  );
};
