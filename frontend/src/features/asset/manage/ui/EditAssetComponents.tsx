"use client";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { handleUpdateAsset } from "@/entities/asset/api/handleAssetInput";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";
import { AssetForm, type AssetFormValues } from "./AssetForm";

export const EditAssetComponents = ({ assetEdit, name, qty, unit }) => {
  const [open, setOpen] = useState(false);

  const onSubmit = async (values: AssetFormValues) => {
    await handleUpdateAsset(assetEdit, values);
    toast.success("Asset updated.");
    setOpen(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title="Edit Asset"
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Edit ${name}`} className="text-green-ui hover:bg-soft-green-ui hover:text-green-ui">
          <Pencil />
        </Button>
      }
    >
      {/* remounts on every open, so the form always starts from the saved values */}
      {open && (
        <AssetForm
          defaultValues={{ assetName: name, qty, unit }}
          submitLabel="Update"
          submitIcon={<Pencil aria-hidden="true" />}
          onSubmit={onSubmit}
          onCancel={() => setOpen(false)}
        />
      )}
    </FormDialog>
  );
};
