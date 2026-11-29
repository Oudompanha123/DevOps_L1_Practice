"use client"

import { useEffect, useState } from "react";
import { getAllCategoryEventAction } from "@/entities/event/api/eventStatusAction";
import { Label } from "@/shared/ui/kit/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/kit/select";

// "" shows the placeholder; picking "Any category" goes back to it.
const ANY = "__any__";

/** Category filter on the events board. Calls `func` with the category id, or "" for any. */
export const SelectDropdown = ({ func }: { func: (categoryId: number | "") => void; height?: string; label?: string }) => {
  const [options, setOptions] = useState<{ id: number; name: string }[]>([]);
  const [value, setValue] = useState("");

  useEffect(() => {
    getAllCategoryEventAction()
      .then((res) => setOptions((res?.payload ?? []).map((item) => ({ id: item.categoryId, name: item.categoryName }))))
      .catch(() => setOptions([]));
  }, []);

  const change = (v: string) => {
    setValue(v === ANY ? "" : v);
    func(v === ANY ? "" : Number(v));
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="filter-category" className="font-semibold text-primary-text">Event Category</Label>
      <Select value={value} onValueChange={change}>
        <SelectTrigger id="filter-category" className="h-11! w-full rounded-full bg-white px-4">
          <SelectValue placeholder="Any category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any category</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.id} value={String(o.id)}>{o.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
