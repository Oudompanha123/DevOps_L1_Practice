"use client";
import { useState, type ReactNode } from "react";
import { Box, Calendar, CalendarCheck, Eye, Hash, MoreVertical, Pencil, Ruler, Trash2, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import deleteMaterialMultiple from "@/entities/material/api/deleteMaterialMultipleAction";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/kit/avatar";
import { Button } from "@/shared/ui/kit/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/ui/kit/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/kit/dropdown-menu";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

/** picture + name, for the handler and each supporter */
const PersonChip = ({ name, picture }: { name: string; picture?: string }) => (
  <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-muted py-0.5 pr-3 pl-0.5">
    <Avatar className="size-7">
      {picture && <AvatarImage src={picture} alt="" className="object-cover" />}
      <AvatarFallback className="text-[10px]">{initials(name)}</AvatarFallback>
    </Avatar>
    <span className="truncate text-sm font-semibold" title={name}>{name}</span>
  </span>
);

const Row = ({ icon: Icon, label, children }: { icon: typeof Box; label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[8rem_1fr] items-center gap-3 py-2 sm:grid-cols-[10rem_1fr]">
    <dt className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4" aria-hidden="true" />{label}</dt>
    <dd className="min-w-0 text-sm font-medium">{children}</dd>
  </div>
);

/** "⋮" menu on a material row: View detail, Edit (managers or the handler), Delete (managers). */
export function MaterialActionButton({ data, onEdit, userRole, handler, userId, onDeleted }) {
  const [dialog, setDialog] = useState<"view" | "delete" | null>(null);
  const canDelete = userRole === "ROLE_ADMIN" || userRole === "ROLE_SUB_ADMIN";
  const canEdit = userRole !== "ROLE_USER" || Number(handler) === Number(userId);
  const supporters = Array.isArray(data?.supporters) ? data.supporters : data?.supporters?.data ?? [];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${data?.materialName}`}>
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setDialog("view")}><Eye /> View detail</DropdownMenuItem>
          {canEdit && <DropdownMenuItem onSelect={onEdit}><Pencil /> Edit</DropdownMenuItem>}
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}><Trash2 /> Delete</DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialog === "view"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">{data?.materialName}</DialogTitle>
            <DialogDescription>Material details</DialogDescription>
          </DialogHeader>
          <dl className="divide-y">
            <Row icon={Hash} label="Quantity">{Number(data?.qty ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}</Row>
            <Row icon={Ruler} label="Unit">{data?.unit || "-"}</Row>
            <Row icon={Calendar} label="Assigned">{data?.assignDate || "-"}</Row>
            <Row icon={CalendarCheck} label="Due">{data?.dueDate || "-"}</Row>
            <Row icon={UserRound} label="Handler">
              {data?.handlerName ? <PersonChip name={data.handlerName} picture={data?.picture} /> : <span className="text-muted-foreground">No handler</span>}
            </Row>
            <Row icon={Users} label="Supporters">
              {supporters.length ? (
                <span className="flex flex-wrap gap-2">
                  {supporters.map((s) => <PersonChip key={s.id ?? s.name} name={s.name} picture={s.avatar} />)}
                </span>
              ) : (
                <span className="text-muted-foreground">No supporters</span>
              )}
            </Row>
          </dl>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={(o) => !o && setDialog(null)}
        image="/images/delete.svg"
        title="Delete this material?"
        onConfirm={async () => {
          try {
            await deleteMaterialMultiple([data.materialId]);
            toast.success("Material deleted.");
            onDeleted?.();
          } catch {
            toast.error("Can't delete this material. Please try again.");
            return false;
          }
        }}
      />
    </>
  );
}
