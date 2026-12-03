"use client";

import { useEffect, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { getAllMemberForMaterialCreateService } from "@/entities/member/api/memberService";
import { cn } from "@/shared/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/kit/avatar";
import { Checkbox } from "@/shared/ui/kit/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/kit/popover";

type Person = { id: number; name: string; avatar?: string };

const MAX = 2;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const PersonAvatar = ({ person }: { person: Person }) => (
  <Avatar className="size-5 shrink-0">
    {person.avatar && <AvatarImage src={person.avatar} alt="" className="object-cover" />}
    <AvatarFallback className="text-[9px]">{initials(person.name)}</AvatarFallback>
  </Avatar>
);

/**
 * Picks up to two supporters for a material. Calls `onSupporterChange({ data: [...] })`
 * (the shape the API stores). Picking a third member replaces the selection.
 */
type RawMember = { memberId: number; memberName: string; picture?: string };
const toPerson = (m: RawMember): Person => ({ id: m.memberId, name: m.memberName, avatar: m.picture || undefined });

export default function Dropdown({ onSupporterChange, selectedSupporters, readOnly, members: given }: {
  onSupporterChange?: (value: { data: Person[] }) => void;
  selectedSupporters?: any;
  readOnly?: boolean;
  /** the organization's members; when omitted the picker loads them itself */
  members?: RawMember[];
}) {
  const [fetched, setFetched] = useState<Person[]>([]);
  const [selected, setSelected] = useState<Person[]>([]);
  const members = given ? given.map(toPerson) : fetched;

  useEffect(() => {
    if (given) return;
    getAllMemberForMaterialCreateService()
      .then((res) => setFetched((res?.payload ?? []).map(toPerson)))
      .catch(() => setFetched([]));
  }, [given]);

  useEffect(() => {
    setSelected(Array.isArray(selectedSupporters?.data) ? selectedSupporters.data : []);
  }, [selectedSupporters]);

  const commit = (next: Person[]) => {
    setSelected(next);
    onSupporterChange?.({ data: next.map(({ id, name, avatar }) => ({ id, name, avatar })) });
  };

  const toggle = (person: Person) => {
    if (selected.some((p) => p.id === person.id)) commit(selected.filter((p) => p.id !== person.id));
    else if (selected.length < MAX) commit([...selected, person]);
    else commit([person]);
  };

  const summary = selected.length === 0 ? (
    <span className="truncate text-muted-foreground">{readOnly ? "-" : "Select"}</span>
  ) : (
    selected.map((person) => (
      <span key={person.id} className="flex min-w-0 items-center gap-1">
        <PersonAvatar person={person} />
        {/* two supporters share the box, so show first names only */}
        <span className="truncate">{selected.length > 1 ? person.name?.split(" ")[0] : person.name}</span>
      </span>
    ))
  );

  if (readOnly) {
    return (
      <div className="flex h-10 w-48 items-center gap-2 rounded-xl border bg-muted/40 px-2 text-sm" title={selected.map((p) => p.name).join(", ")}>
        {summary}
      </div>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={selected.length ? `Supporters: ${selected.map((p) => p.name).join(", ")}` : "Choose supporters"}
          className="flex h-10 w-48 items-center gap-2 rounded-xl border bg-white px-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">{summary}</span>
          <ChevronDown className="size-4 shrink-0 opacity-60" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-1">
        <p className="px-2 py-1.5 text-xs text-muted-foreground">Up to {MAX} supporters</p>
        <ul className="max-h-56 overflow-y-auto" aria-label="Members">
          {members.map((person) => {
            const checked = selected.some((p) => p.id === person.id);
            return (
              <li key={person.id}>
                <label className={cn("flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent", checked && "font-medium")}>
                  <Checkbox checked={checked} onCheckedChange={() => toggle(person)} />
                  <PersonAvatar person={person} />
                  <span className="truncate">{person.name}</span>
                </label>
              </li>
            );
          })}
        </ul>
        {selected.length > 0 && (
          <button type="button" onClick={() => commit([])} className="mt-1 flex w-full items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent">
            <X className="size-3" aria-hidden="true" /> Clear
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
