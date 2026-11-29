"use client";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { handleDeleteAsset } from "@/entities/asset/api/handleAssetInput";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

export const DeleteAssetComponent = ({ assetIdprop }) => (
  <ConfirmDialog
    trigger={
      <Button variant="ghost" size="icon" aria-label="Delete asset" className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
        <Trash2 />
      </Button>
    }
    image="/images/delete.svg"
    title="Remove this asset?"
    description="This can't be undone."
    onConfirm={async () => {
      await handleDeleteAsset(assetIdprop);
      toast.success("Asset deleted.");
    }}
  />
);
