"use client";
import { useMemo, useState, type KeyboardEvent } from "react";
import type { ColumnDef, Table } from "@tanstack/react-table";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import DataTable from "@/shared/ui/data-table/DataTable";
import { DropdownSupporterComponent as Dropdown } from "@/features/material/manage";
import { MaterialActionButton } from "@/features/material/manage";
import {
  UpdateMaterialService,
  UpdateMaterialStatusService,
} from "@/entities/material/api/materialService";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";
import { Checkbox } from "@/shared/ui/kit/checkbox";
import { Input } from "@/shared/ui/kit/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/kit/select";

export type MaterialStatus = "Pending" | "OnGoing" | "Done" | "Issue";

const STATUSES: MaterialStatus[] = ["Pending", "OnGoing", "Done", "Issue"];
const STATUS_DOT: Record<MaterialStatus, string> = {
  Pending: "bg-[#FBBC04]",
  OnGoing: "bg-blue-ui",
  Done: "bg-green-ui",
  Issue: "bg-red-ui",
};
const STATUS_LABELS: Record<MaterialStatus, string> = { Pending: "Pending", OnGoing: "On going", Done: "Done", Issue: "Issue" };

export interface Supporter {
  id: number;
  name: string;
  avatar?: string;
}

/** supporters as stored by the API: `{ data: [...] }` */
export interface SupporterSelection {
  data: Supporter[];
}

/**
 * Fields of a saved material (from the API) and of a new, unsaved row
 * (from MaterialComponent). Saved rows use `materialId`/`handlerId`/
 * `supporters`; new rows use `id`/`handler`/`supporterIds`.
 */
export interface MaterialFields {
  materialId?: number;
  id?: string;
  materialName?: string;
  inputValue?: string;
  qty?: number | string;
  unit?: string;
  assignDate?: string;
  dueDate?: string;
  handlerId?: number | string;
  handler?: string;
  handlerName?: string;
  picture?: string;
  supporters?: SupporterSelection | string | null;
  supporterIds?: SupporterSelection;
  status?: MaterialStatus;
  remark?: string;
  eventId?: number | string;
}

/** a row of the table: material fields plus bookkeeping */
export interface MaterialRow extends MaterialFields {
  _key: string;
  _isNew: boolean;
  _newIndex?: number;
}

export type MaterialFieldErrors = Partial<Record<"materialName" | "name" | "qty" | "unit" | "dueDate", string>>;

interface Member {
  memberId: number;
  memberName: string;
  picture?: string;
}

interface Asset {
  assetName: string;
}

/** edit state and callbacks handed to the cells through `table.options.meta` */
interface MaterialTableMeta {
  userRole?: string;
  userId?: number;
  memberData?: Member[];
  assets?: Asset[];
  checkedRows: Array<number | string>;
  onToggleChecked: (id: number | string) => void;
  selectAllChecked?: boolean;
  onSelectAll?: (checked: boolean) => void;
  onChanged?: () => void;
  valuesOf: (row: MaterialRow) => MaterialFields;
  isEditing: (row: MaterialRow) => boolean;
  canEditFields: (row: MaterialRow) => boolean;
  errorsOf: (row: MaterialRow) => MaterialFieldErrors;
  setField: (row: MaterialRow, patch: Partial<MaterialFields>) => void;
  startEdit: (row: MaterialRow) => void;
  cancelEdit: (row: MaterialRow) => void;
  saveEdit: (row: MaterialRow) => Promise<void>;
  removeNewRow: (id: string) => void;
}

// DataTable passes our meta through untouched, so this cast is safe
const metaOf = (table: Table<MaterialRow>) => table.options.meta as MaterialTableMeta;

const cellInput = (hasError: unknown, extra = "") =>
  cn("h-10 rounded-xl bg-white px-2 read-only:bg-muted/40 read-only:focus-visible:ring-0", hasError && "shake-animation", extra);

// allow only digits, one dot and editing keys in quantity inputs
const numericKeysOnly = (e: KeyboardEvent<HTMLInputElement>) => {
  const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "."];
  if (!(e.key >= "0" && e.key <= "9") && !allowed.includes(e.key)) e.preventDefault();
};

function validateMaterial(item: MaterialFields, endDate?: string): MaterialFieldErrors {
  const errors: MaterialFieldErrors = {};
  const today = new Date().toISOString().split("T")[0];
  if (!item.materialName) errors.materialName = "Name is required";
  if (!item.qty) errors.qty = "Quantity is required";
  else if (isNaN(Number(item.qty)) || Number(item.qty) <= 0) errors.qty = "Quantity must be greater than 0";
  if (!item.unit) errors.unit = "Unit is required";
  if (!item.dueDate) errors.dueDate = "Due date is required.";
  else if (endDate && item.dueDate > endDate) errors.dueDate = `Due date must be before ${endDate}.`;
  else if (item.dueDate < today) errors.dueDate = "Due date cannot be in the past.";
  return errors;
}

/** item-name input with suggestions from the asset list */
interface AssetNameInputProps {
  value?: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  hasError: unknown;
  assets?: Asset[];
}

function AssetNameInput({ value, onChange, readOnly, hasError, assets }: AssetNameInputProps) {
  const [focused, setFocused] = useState(false);
  const suggestions = useMemo(() => {
    if (!value || readOnly) return [];
    const q = value.toLowerCase();
    return (assets ?? [])
      .map((a) => a.assetName)
      .filter((name) => name?.toLowerCase().includes(q) && name !== value)
      .slice(0, 20);
  }, [value, readOnly, assets]);

  return (
    <div className="relative w-36">
      <Input
        type="text"
        aria-label="Item name"
        aria-invalid={!!hasError}
        className={cellInput(hasError, "w-full")}
        value={value ?? ""}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        // delay so a click on a suggestion lands before the list closes
        onBlur={() => setTimeout(() => setFocused(false), 120)}
      />
      {focused && suggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-40 w-full overflow-y-auto rounded-xl border bg-popover p-1 shadow-md">
          {suggestions.map((name) => (
            <li
              key={name}
              className="cursor-pointer rounded-md px-2 py-1.5 text-sm hover:bg-accent"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onChange(name)}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const StatusPill = ({ status }: { status?: MaterialStatus }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={cn("size-2.5 rounded-full", STATUS_DOT[status] ?? "bg-foreground")} aria-hidden="true" />
    {STATUS_LABELS[status] ?? status ?? "-"}
  </span>
);

/** status with a dropdown while the row is being edited */
function StatusCell({ status, editable, onChange }: { status?: MaterialStatus; editable: boolean; onChange: (status: MaterialStatus) => void }) {
  if (!editable) {
    return (
      <span className="inline-flex h-10 w-32 items-center rounded-xl border bg-muted/40 px-3 text-sm font-medium">
        <StatusPill status={status} />
      </span>
    );
  }
  return (
    <Select value={status} onValueChange={(v) => onChange(v as MaterialStatus)}>
      <SelectTrigger aria-label="Status" className="h-10! w-32 rounded-xl bg-white">
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((option) => (
          <SelectItem key={option} value={option}><StatusPill status={option} /></SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface MaterialTableProps {
  savedRows?: MaterialFields[] | null;
  newRows?: MaterialFields[];
  newRowErrors?: MaterialFieldErrors[];
  updateNewRow: (rowId: string, patch: Partial<MaterialFields>) => void;
  removeNewRow: (rowId: string) => void;
  checkedRows: Array<number | string>;
  onToggleChecked: (id: number | string) => void;
  selectAllChecked: boolean;
  onSelectAll: (checked: boolean) => void;
  memberData?: Member[];
  assets?: Asset[];
  eventId?: number | string;
  userRole?: string;
  userId?: number;
  endDate?: string;
  onChanged?: () => void;
  isSearching?: boolean;
}

/**
 * Material table: saved materials and new (unsaved) rows in one TanStack table.
 *
 * New rows live in the parent (MaterialComponent), which saves them in bulk.
 * Editing a saved row is handled here: its draft, errors and edit mode are
 * kept per row key and handed to the cells through `table.options.meta`, so
 * the column definitions never change and inputs keep focus while typing.
 */
export function MaterialTable({
  savedRows,
  newRows,
  newRowErrors,
  updateNewRow,
  removeNewRow,
  checkedRows,
  onToggleChecked,
  selectAllChecked,
  onSelectAll,
  memberData,
  assets,
  eventId,
  userRole,
  userId,
  endDate,
  onChanged,
  isSearching,
}: MaterialTableProps) {
  const [editing, setEditing] = useState<Record<string, MaterialFields>>({}); // key -> draft of a saved row in edit mode
  const [editErrors, setEditErrors] = useState<Record<string, MaterialFieldErrors>>({}); // key -> field errors

  const data = useMemo<MaterialRow[]>(
    () => [
      ...(savedRows ?? []).map((m) => ({ ...m, _key: `m_${m.materialId}`, _isNew: false })),
      ...(newRows ?? []).map((r, i) => ({ ...r, _key: r.id, _isNew: true, _newIndex: i })),
    ],
    [savedRows, newRows]
  );

  const meta: MaterialTableMeta = {
    userRole,
    userId,
    memberData,
    assets,
    checkedRows,
    onToggleChecked,
    onChanged,

    // current values shown in a row: its draft while editing, otherwise the row itself
    valuesOf: (row) => (row._isNew ? row : editing[row._key] ?? row),
    isEditing: (row) => row._isNew || Boolean(editing[row._key]),
    // a plain user who handles the material may only change its status
    canEditFields: (row) =>
      row._isNew ||
      (Boolean(editing[row._key]) &&
        !(userRole === "ROLE_USER" && Number(row.handlerId) === Number(userId))),
    errorsOf: (row) =>
      row._isNew ? newRowErrors?.[row._newIndex] ?? {} : editErrors[row._key] ?? {},

    setField: (row, patch) => {
      if (row._isNew) updateNewRow(row.id, patch);
      else setEditing((prev) => ({ ...prev, [row._key]: { ...prev[row._key], ...patch } }));
    },
    startEdit: (row) =>
      setEditing((prev) => ({ ...prev, [row._key]: { ...row, eventId } })),
    cancelEdit: (row) => {
      setEditing(({ [row._key]: _, ...rest }) => rest);
      setEditErrors(({ [row._key]: _, ...rest }) => rest);
      onChanged?.();
    },
    saveEdit: async (row) => {
      const draft = editing[row._key];
      const errors = validateMaterial(draft, endDate);
      setEditErrors((prev) => ({ ...prev, [row._key]: errors }));
      if (Object.keys(errors).length > 0) {
        toast.error(Object.values(errors)[0] ?? "Please check the fields before saving.");
        return;
      }
      try {
        if (userRole === "ROLE_USER" && Number(draft.handlerId) === Number(userId)) {
          await UpdateMaterialStatusService(draft.status, draft.materialId);
        } else {
          await UpdateMaterialService(draft, draft.materialId);
        }
        toast.success("Material updated.");
        setEditing(({ [row._key]: _, ...rest }) => rest);
        onChanged?.();
      } catch (err) {
        console.error("Update material failed:", err);
        toast.error("Error updating the material.");
      }
    },
    removeNewRow,
  };

  // column defs are created once; everything that changes is read from meta
  const columns = useMemo(() => {
    const cols: ColumnDef<MaterialRow>[] = [];
    if (userRole !== "ROLE_USER") {
      cols.push({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all materials"
            checked={metaOf(table).selectAllChecked}
            onCheckedChange={(c) => metaOf(table).onSelectAll?.(c === true)}
          />
        ),
        meta: { className: "w-10", headerClassName: "w-10" },
        cell: ({ row, table }) => {
          const id = row.original._isNew ? row.original.id : row.original.materialId;
          return (
            <Checkbox
              aria-label={`Select ${row.original.materialName || "new material"}`}
              checked={metaOf(table).checkedRows.includes(id)}
              onCheckedChange={() => metaOf(table).onToggleChecked(id)}
            />
          );
        },
      });
    }

    cols.push(
      { id: "no", header: "No", meta: { className: "text-muted-foreground" }, cell: ({ row }) => row.index + 1 },
      {
        id: "materialName",
        header: "Item Name",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const v = m.valuesOf(row.original);
          return (
            <AssetNameInput
              value={v.materialName}
              readOnly={!m.canEditFields(row.original)}
              hasError={m.errorsOf(row.original).materialName || m.errorsOf(row.original).name}
              assets={m.assets}
              onChange={(value) => m.setField(row.original, { materialName: value, inputValue: value })}
            />
          );
        },
      },
      {
        id: "qty",
        header: "Qty",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const err = m.errorsOf(row.original).qty;
          return (
            <Input
              type="text"
              inputMode="decimal"
              aria-label="Quantity"
              aria-invalid={!!err}
              className={cellInput(err, "w-20")}
              value={m.valuesOf(row.original).qty ?? ""}
              readOnly={!m.canEditFields(row.original)}
              onKeyDown={numericKeysOnly}
              onChange={(e) => !isNaN(Number(e.target.value)) && m.setField(row.original, { qty: e.target.value })}
            />
          );
        },
      },
      {
        id: "unit",
        header: "Unit",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const err = m.errorsOf(row.original).unit;
          return (
            <Input
              type="text"
              aria-label="Unit"
              aria-invalid={!!err}
              className={cellInput(err, "w-24")}
              value={m.valuesOf(row.original).unit ?? ""}
              readOnly={!m.canEditFields(row.original)}
              onChange={(e) => m.setField(row.original, { unit: e.target.value })}
            />
          );
        },
      },
      {
        id: "dueDate",
        header: "Due Date",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const err = m.errorsOf(row.original).dueDate;
          return (
            <Input
              type="date"
              aria-label="Due date"
              aria-invalid={!!err}
              title={err}
              className={cellInput(err, "w-40")}
              value={m.valuesOf(row.original).dueDate ?? ""}
              readOnly={!m.canEditFields(row.original)}
              onChange={(e) => m.setField(row.original, { dueDate: e.target.value })}
            />
          );
        },
      },
      {
        id: "handler",
        header: "Handler",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const editable = m.canEditFields(row.original);
          const v = m.valuesOf(row.original);
          // new rows keep the handler in `handler`, saved rows in `handlerId`
          const value = String((row.original._isNew ? v.handler : v.handlerId) ?? "");
          if (!editable) {
            const name = v.handlerName ?? m.memberData?.find((x) => String(x.memberId) === value)?.memberName;
            return <span className="inline-flex h-10 w-36 items-center truncate rounded-xl border bg-muted/40 px-3 text-sm">{name || "-"}</span>;
          }
          return (
            <Select value={value} onValueChange={(id) => m.setField(row.original, row.original._isNew ? { handler: id } : { handlerId: id })}>
              <SelectTrigger aria-label="Handler" className="h-10! w-36 rounded-xl bg-white">
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                {m.memberData?.map((member) => (
                  <SelectItem key={member.memberId} value={String(member.memberId)}>{member.memberName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        },
      },
      {
        id: "supporters",
        header: "Supporters",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const isNew = row.original._isNew;
          return (
            <Dropdown
              members={m.memberData}
              selectedSupporters={isNew ? row.original.supporterIds : m.valuesOf(row.original).supporters}
              readOnly={!m.canEditFields(row.original)}
              onSupporterChange={(value) =>
                m.setField(row.original, isNew ? { supporterIds: value } : { supporters: value })
              }
            />
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          return (
            <StatusCell
              status={m.valuesOf(row.original).status}
              editable={m.isEditing(row.original)}
              onChange={(status) => m.setField(row.original, { status })}
            />
          );
        },
      },
      {
        id: "action",
        header: "Action",
        cell: ({ row, table }) => {
          const m = metaOf(table);
          const r = row.original;
          if (r._isNew) {
            return (
              <Button type="button" variant="ghost" size="icon" aria-label="Remove new row" onClick={() => m.removeNewRow(r.id)}
                className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
                <X />
              </Button>
            );
          }
          if (m.isEditing(r)) {
            return (
              <div className="flex gap-1">
                <Button type="button" variant="ghost" size="icon" aria-label="Save changes" onClick={() => m.saveEdit(r)}
                  className="text-green-ui hover:bg-soft-green-ui hover:text-green-ui">
                  <Check />
                </Button>
                <Button type="button" variant="ghost" size="icon" aria-label="Cancel editing" onClick={() => m.cancelEdit(r)}
                  className="text-destructive hover:bg-soft-red-ui hover:text-destructive">
                  <X />
                </Button>
              </div>
            );
          }
          return (
            <MaterialActionButton
              data={r}
              onEdit={() => m.startEdit(r)}
              userRole={m.userRole}
              handler={r.handlerId}
              userId={m.userId}
              onDeleted={m.onChanged}
            />
          );
        },
      }
    );
    return cols;
  }, [userRole]);

  return (
    <DataTable
      columns={columns}
      data={data}
      meta={{ ...meta, selectAllChecked, onSelectAll }}
      getRowId={(row) => row._key}
      paginate={false}
      showIndex={false}
      minWidth="1100px"
      cellClassName="px-2"
      emptyTitle={isSearching ? "No results found" : "You don’t have any material!"}
      emptyDescription={isSearching ? "Please try another search!" : "Please create material for your event!"}
      emptyImage={isSearching ? "/images/Search.gif" : "/images/empty-amico.png"}
    />
  );
}
