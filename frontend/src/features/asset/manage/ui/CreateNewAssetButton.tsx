"use client";
import type { ComponentProps } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";

/** "New Asset" button (icon only on phones). Forwards props so it can be a dialog trigger. */
export const CreateNewAsset = ({ className, ...props }: ComponentProps<typeof Button>) => (
  <Button className={cn("h-11 shrink-0 rounded-full px-5", className)} {...props}>
    <Plus aria-hidden="true" />
    New Asset
  </Button>
);
