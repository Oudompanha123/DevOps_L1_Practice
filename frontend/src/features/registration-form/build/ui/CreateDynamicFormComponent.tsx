"use client";

import { useEffect, useState } from "react";
import { AtSign, Calendar, Hash, Loader2, Plus, Save, ToggleLeft, Type, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { getEventByIdAction, updateEventFormAction } from "@/entities/event/api/eventFormAction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { Label } from "@/shared/ui/kit/label";
import { FormDialog } from "@/shared/ui/form-dialog";

/** a form field is stored as "type,Label", e.g. "email,Email" */
type FieldDef = { fieldType: string };

const FIELD_TYPES: { type: string; label: string; hint: string; icon: LucideIcon }[] = [
  { type: "text", label: "Text", hint: "A short text answer", icon: Type },
  { type: "number", label: "Number", hint: "Numbers only", icon: Hash },
  { type: "date", label: "Date", hint: "Day, month and year", icon: Calendar },
  { type: "boolean", label: "Yes / No", hint: "Yes or no, true or false", icon: ToggleLeft },
  { type: "email", label: "Email", hint: "An email address", icon: AtSign },
];

/** the first two fields (name and phone) every form keeps */
const LOCKED = 2;

const parse = (f: FieldDef) => {
  const [type, ...rest] = f.fieldType.split(",");
  return { type, name: rest.join(",") };
};

/** Read-only preview of one field, with a remove button for organizers. */
function FieldPreview({ type, name, onRemove }: { type: string; name: string; onRemove?: () => void }) {
  return (
    <div className="relative space-y-2 rounded-2xl border bg-white p-4">
      <p className="pr-8 text-sm font-semibold capitalize">{name}</p>
      {type === "boolean" ? (
        <div className="flex w-fit gap-1 rounded-xl bg-background-ui p-1 text-sm" aria-hidden="true">
          <span className="rounded-lg bg-white px-6 py-1.5 shadow-sm">Yes</span>
          <span className="px-6 py-1.5 text-muted-foreground">No</span>
        </div>
      ) : (
        <Input disabled type={type === "number" ? "number" : type} placeholder={`Please enter your ${name.toLowerCase()}`} className="h-10 rounded-xl" aria-label={name} />
      )}
      {onRemove && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove field ${name}`}
          className="absolute top-2 right-2 rounded-full text-destructive hover:bg-soft-red-ui hover:text-destructive">
          <X />
        </Button>
      )}
    </div>
  );
}

/** Builds an event's registration form: preview of the fields, add/remove, save. */
export const CreateDynamicForm = ({ id, userRole }) => {
  const canEdit = userRole !== "ROLE_USER";
  const [fields, setFields] = useState<FieldDef[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    getEventByIdAction(id)
      .then((res) => setFields(res?.payload?.form?.form || []))
      .catch(() => toast.error("Can't load the registration form."))
      .finally(() => setLoaded(true));
  }, [id]);

  const openAdd = (o: boolean) => {
    setOpen(o);
    if (o) {
      setType(null);
      setName("");
    }
  };

  const addField = () => {
    if (!type || !name.trim()) return;
    setFields((prev) => [...prev, { fieldType: `${type},${name.trim()}` }]);
    setDirty(true);
    setOpen(false);
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    const res = await updateEventFormAction({ data: { form: fields } }, id);
    setSaving(false);
    if (res?.status === "OK") {
      toast.success("Registration form saved.");
      setDirty(false);
    } else {
      toast.error(`Can't save the form. ${res?.detail ?? ""}`.trim());
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">Attendees fill in these fields when they register for the event.</p>

      {!loaded ? (
        <div className="flex justify-center py-8"><Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Loading form" /></div>
      ) : fields.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">No fields yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f, index) => {
            const { type: t, name: n } = parse(f);
            return (
              <FieldPreview key={`${f.fieldType}-${index}`} type={t} name={n}
                onRemove={canEdit && index >= LOCKED ? () => removeField(index) : undefined} />
            );
          })}
        </div>
      )}

      {canEdit && (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <FormDialog
            open={open}
            onOpenChange={openAdd}
            title="Add a field"
            description="Choose the kind of answer, then name the field."
            trigger={
              <Button variant="outline" className="h-11 rounded-full border-purple-text px-6 text-purple-text hover:bg-secondary hover:text-purple-text">
                <Plus aria-hidden="true" /> Add field
              </Button>
            }
          >
            <form onSubmit={(e) => { e.preventDefault(); addField(); }} className="space-y-5">
              <div role="radiogroup" aria-label="Field type" className="grid gap-3 sm:grid-cols-2">
                {FIELD_TYPES.map(({ type: t, label, hint, icon: Icon }) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={type === t}
                    onClick={() => setType(t)}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      type === t ? "border-primary bg-secondary" : "hover:bg-accent/50",
                    )}
                  >
                    <Icon className="mt-0.5 size-5 shrink-0 text-purple-text" aria-hidden="true" />
                    <span>
                      <span className="block font-medium">{label}</span>
                      <span className="block text-sm text-muted-foreground">{hint}</span>
                    </span>
                  </button>
                ))}
              </div>
              {type && (
                <div className="space-y-2">
                  <Label htmlFor="field-name">Field name</Label>
                  <Input id="field-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Company name" className="h-11 rounded-xl" />
                </div>
              )}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="h-11 rounded-full px-6">Cancel</Button>
                <Button type="submit" disabled={!type || !name.trim()} className="h-11 rounded-full px-6">
                  <Plus aria-hidden="true" /> Add
                </Button>
              </div>
            </form>
          </FormDialog>
          {dirty && (
            <Button onClick={save} disabled={saving} className="h-11 min-w-32 rounded-full px-6">
              {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
              Save form
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
