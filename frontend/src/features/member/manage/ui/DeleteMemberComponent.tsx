'use client'
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMemberAction } from "@/entities/member/api/memberAction";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

export function DeleteMemberComponent({ memberId }) {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="ghost" size="icon" aria-label="Remove member" className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
          <Trash2 />
        </Button>
      }
      image="/images/delete.svg"
      title="Remove this member?"
      description="They will lose access to your organization."
      onConfirm={async () => {
        await deleteMemberAction(memberId);
        toast.success("Member removed.");
      }}
    />
  );
}
