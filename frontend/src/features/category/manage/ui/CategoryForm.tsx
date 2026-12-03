"use client";

import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { FormField } from "@/shared/ui/form-field";

type CategoryFormProps = {
  defaultName?: string;
  submitLabel: string;
  submitIcon?: ReactNode;
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
};

/** Single "Category name" field, shared by the create and edit dialogs. */
export function CategoryForm({ defaultName = "", submitLabel, submitIcon, onSubmit, onCancel }: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { categoryName: defaultName } });

  return (
    <form onSubmit={handleSubmit(({ categoryName }) => onSubmit(categoryName.trim()))} noValidate className="space-y-6">
      <FormField id="categoryName" label="Category name" required error={errors.categoryName?.message}>
        <Input
          id="categoryName"
          placeholder="e.g. Conferences"
          autoFocus
          aria-invalid={!!errors.categoryName}
          className="h-11 rounded-xl"
          {...register("categoryName", { validate: (v) => v.trim() !== "" || "Category name can't be empty" })}
        />
      </FormField>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting} className="h-11 rounded-full px-6">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="h-11 min-w-32 rounded-full px-6">
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : submitIcon}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
