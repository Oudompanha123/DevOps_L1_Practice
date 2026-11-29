'use client'

import { useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"
import { updateCategoryAction } from "@/entities/category/api/categoryAction"
import { Button } from "@/shared/ui/kit/button"
import { FormDialog } from "@/shared/ui/form-dialog"
import { CategoryForm } from "./CategoryForm"

export const CategoryEditAction = ({ cateId, name }) => {
    const [open, setOpen] = useState(false);

    const onSubmit = async (categoryName: string) => {
        const res = await updateCategoryAction(cateId, categoryName);
        if (res?.status === "OK") {
            toast.success("Category updated.");
            setOpen(false);
        } else {
            toast.error(`Can't update category. ${res?.detail ?? ""}`.trim());
        }
    };

    return (
        <FormDialog
            open={open}
            onOpenChange={setOpen}
            title="Update Category"
            className="sm:max-w-md"
            trigger={
                <Button variant="ghost" size="icon" aria-label={`Edit ${name}`} className="text-green-ui hover:bg-soft-green-ui hover:text-green-ui">
                    <Pencil />
                </Button>
            }
        >
            {open && <CategoryForm defaultName={name} submitLabel="Update" submitIcon={<Pencil aria-hidden="true" />} onSubmit={onSubmit} onCancel={() => setOpen(false)} />}
        </FormDialog>
    );
}
