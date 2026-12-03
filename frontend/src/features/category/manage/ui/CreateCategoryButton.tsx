"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { addNewCategoryAction } from "@/entities/category/api/categoryAction";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";
import { CategoryForm } from "./CategoryForm";

const CreateCategoryButton = () => {
    const [open, setOpen] = useState(false);

    const onSubmit = async (name: string) => {
        const res = await addNewCategoryAction(name);
        if (res?.status === "CREATED") {
            toast.success("Category created.");
            setOpen(false);
        } else {
            toast.error(`Can't create category. ${res?.detail ?? ""}`.trim());
        }
    };

    return (
        <FormDialog
            open={open}
            onOpenChange={setOpen}
            title="Create Category"
            className="sm:max-w-md"
            trigger={
                <Button className="h-11 rounded-full px-5">
                    <Plus aria-hidden="true" /> New Category
                </Button>
            }
        >
            {open && <CategoryForm submitLabel="Create" submitIcon={<Plus aria-hidden="true" />} onSubmit={onSubmit} onCancel={() => setOpen(false)} />}
        </FormDialog>
    );
};

export default CreateCategoryButton;
