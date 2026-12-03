"use client";

import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { FormField } from "@/shared/ui/form-field";

/** fields of the asset form */
export interface AssetFormValues {
  assetName: string;
  qty: number | string;
  unit: string;
}

type AssetFormProps = {
  defaultValues?: AssetFormValues;
  submitLabel: string;
  submitIcon?: ReactNode;
  onSubmit: (values: AssetFormValues) => Promise<void>;
  onCancel: () => void;
};

const inputClass = "h-11 rounded-xl";

/** Asset name / quantity / unit, shared by the create and edit dialogs. */
export function AssetForm({ defaultValues, submitLabel, submitIcon, onSubmit, onCancel }: AssetFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssetFormValues>({ defaultValues: defaultValues ?? { assetName: "", qty: "", unit: "" } });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <FormField id="assetName" label="Asset Name" required error={errors.assetName?.message}>
        <Input
          id="assetName"
          placeholder="Enter asset name"
          aria-invalid={!!errors.assetName}
          className={inputClass}
          {...register("assetName", {
            required: "Asset name is required",
            maxLength: { value: 40, message: "Asset name cannot exceed 40 characters" },
          })}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="qty" label="Quantity" required error={errors.qty?.message}>
          <Input
            id="qty"
            type="number"
            step={0.01}
            inputMode="decimal"
            placeholder="Enter quantity"
            aria-invalid={!!errors.qty}
            className={inputClass}
            {...register("qty", {
              required: "Quantity is required",
              max: { value: 9999, message: "Quantity cannot exceed 9999" },
            })}
          />
        </FormField>
        <FormField id="unit" label="Unit" required error={errors.unit?.message}>
          <Input
            id="unit"
            placeholder="e.g. pcs, box, kg"
            aria-invalid={!!errors.unit}
            className={inputClass}
            {...register("unit", {
              required: "Unit is required",
              maxLength: { value: 40, message: "Unit cannot exceed 40 characters" },
            })}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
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
