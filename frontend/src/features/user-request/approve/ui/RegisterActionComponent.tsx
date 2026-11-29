'use client'

import { Check, X } from "lucide-react"
import { toast } from "sonner"
import { deleteUserRequestAction, updateUserRequestAction } from "@/entities/user-request/api/userRequestAction"
import { Button } from "@/shared/ui/kit/button"
import { ConfirmDialog } from "@/shared/ui/confirm-dialog"

export const RegisterActionComponent = ({ memberId }) => (
    <div className="flex flex-wrap gap-2">
        <ConfirmDialog
            trigger={
                <Button size="sm" className="rounded-full bg-green-ui px-4 hover:bg-green-ui/90">
                    <Check aria-hidden="true" /> Approve
                </Button>
            }
            image="/images/accept.svg"
            title="Approve this user?"
            description="They will be able to sign in and join your organization."
            variant="default"
            onConfirm={async () => {
                await updateUserRequestAction(memberId);
                toast.success("User approved.");
            }}
        />
        <ConfirmDialog
            trigger={
                <Button size="sm" variant="destructive" className="rounded-full px-4">
                    <X aria-hidden="true" /> Reject
                </Button>
            }
            image="/images/delete.svg"
            title="Reject this user?"
            description="Their sign-up request will be removed."
            onConfirm={async () => {
                await deleteUserRequestAction(memberId);
                toast.success("Request rejected.");
            }}
        />
    </div>
)
