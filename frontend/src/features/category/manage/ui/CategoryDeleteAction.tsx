'use client'

import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteCategoryAction } from "@/entities/category/api/categoryAction"
import { Button } from "@/shared/ui/kit/button"
import { ConfirmDialog } from "@/shared/ui/confirm-dialog"

export const CategoryDeleteAction = ({ cateId }) => (
    <ConfirmDialog
        trigger={
            <Button variant="ghost" size="icon" aria-label="Delete category" className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
                <Trash2 />
            </Button>
        }
        image="/images/delete.svg"
        title="Remove this category?"
        description="Categories that are used by an event can't be removed."
        onConfirm={async () => {
            const res = await deleteCategoryAction(cateId);
            if (res?.status === "OK") toast.success("Category deleted.");
            else if (res?.status == 400) toast.warning("Can't delete this category: an event is using it.");
            else toast.error(res?.detail ?? "Can't delete this category.");
        }}
    />
)
