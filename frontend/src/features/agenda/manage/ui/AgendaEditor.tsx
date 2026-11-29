"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { Textarea } from "@/shared/ui/kit/textarea";
import { FormField } from "@/shared/ui/form-field";

import type { AgendaItem } from "@/entities/agenda";

export type { AgendaItem };

type ItemErrors = { topic?: string; time?: string };

const EMPTY: AgendaItem = { topic: "", startTime: "", endTime: "", speaker: "", description: "" };

const validate = (items: AgendaItem[]): ItemErrors[] =>
  items.map((item) => ({
    topic: item.topic.trim() ? undefined : "Topic is required.",
    time: !item.startTime || !item.endTime ? "Start and end time are required." : item.startTime >= item.endTime ? "Start time must be before end time." : undefined,
  }));

type AgendaEditorProps = {
  initial?: AgendaItem[];
  submitLabel: string;
  onSubmit: (agenda: AgendaItem[]) => Promise<void>;
  onCancel: () => void;
};

/** Editable list of agenda slots (topic, start/end time, speaker, description). */
export function AgendaEditor({ initial, submitLabel, onSubmit, onCancel }: AgendaEditorProps) {
  const [items, setItems] = useState<AgendaItem[]>(() => (initial?.length ? initial.map((i) => ({ ...EMPTY, ...i })) : [{ ...EMPTY }]));
  const [errors, setErrors] = useState<ItemErrors[] | null>(null);
  const [saving, setSaving] = useState(false);

  const update = (index: number, patch: Partial<AgendaItem>) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item));
    setItems(next);
    if (errors) setErrors(validate(next));
  };

  const remove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    if (errors) setErrors(validate(next));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(items);
    setErrors(errs);
    if (errs.some((x) => x.topic || x.time)) return;
    setSaving(true);
    try {
      await onSubmit(items.map((i) => ({ ...i, topic: i.topic.trim(), description: i.description || "" })));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <ol className="space-y-4">
        {items.map((item, i) => {
          const err = errors?.[i];
          return (
            <li key={i} className="relative space-y-4 rounded-2xl border p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-muted-foreground">Session {i + 1}</p>
                {items.length > 1 && (
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => remove(i)} aria-label={`Remove session ${i + 1}`}
                    className="rounded-full text-destructive hover:bg-soft-red-ui hover:text-destructive">
                    <X />
                  </Button>
                )}
              </div>
              <FormField id={`agenda-topic-${i}`} label="Topic" required error={err?.topic}>
                <Input id={`agenda-topic-${i}`} value={item.topic} onChange={(e) => update(i, { topic: e.target.value })} placeholder="Enter the topic" aria-invalid={!!err?.topic} className="h-11 rounded-xl" />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id={`agenda-start-${i}`} label="Start Time" required>
                  <Input id={`agenda-start-${i}`} type="time" value={item.startTime} onChange={(e) => update(i, { startTime: e.target.value })} aria-invalid={!!err?.time} className="h-11 rounded-xl" />
                </FormField>
                <FormField id={`agenda-end-${i}`} label="End Time" required>
                  <Input id={`agenda-end-${i}`} type="time" value={item.endTime} onChange={(e) => update(i, { endTime: e.target.value })} aria-invalid={!!err?.time} className="h-11 rounded-xl" />
                </FormField>
              </div>
              {err?.time && <p role="alert" className="-mt-2 text-sm text-destructive">{err.time}</p>}
              <FormField id={`agenda-speaker-${i}`} label="Speaker">
                <Input id={`agenda-speaker-${i}`} value={item.speaker ?? ""} onChange={(e) => update(i, { speaker: e.target.value })} placeholder="Who presents this session" className="h-11 rounded-xl" />
              </FormField>
              <FormField id={`agenda-description-${i}`} label="Description">
                <Textarea id={`agenda-description-${i}`} value={item.description ?? ""} onChange={(e) => update(i, { description: e.target.value })} placeholder="Enter the description..." rows={3} className="rounded-xl" />
              </FormField>
            </li>
          );
        })}
      </ol>

      <Button type="button" variant="outline" onClick={() => setItems([...items, { ...EMPTY }])} className="w-full rounded-full border-dashed">
        <Plus aria-hidden="true" /> Add another session
      </Button>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving} className="h-11 rounded-full px-6">Cancel</Button>
        <Button type="submit" disabled={saving} className="h-11 min-w-32 rounded-full px-6">
          {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
