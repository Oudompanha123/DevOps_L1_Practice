"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { handleAsset } from "@/entities/asset/api/handleAssetInput";
import { CreateNewAsset } from "@/features/asset/manage/ui/CreateNewAssetButton";
import { FormDialog } from "@/shared/ui/form-dialog";
import { AssetForm, type AssetFormValues } from "./AssetForm";

export const AssetPopupComponent = () => {
  const [open, setOpen] = useState(false);

  const onSubmit = async (values: AssetFormValues) => {
    const res = await handleAsset(values);
    if (res?.detail === "Duplicate asset name") {
      toast.warning("An asset with this name already exists.");
      return;
    }
    toast.success("Asset created.");
    setOpen(false);
  };

  return (
    <FormDialog open={open} onOpenChange={setOpen} title="Create Asset" trigger={<CreateNewAsset />}>
      <AssetForm submitLabel="Save" submitIcon={<Plus aria-hidden="true" />} onSubmit={onSubmit} onCancel={() => setOpen(false)} />
    </FormDialog>
  );
};
