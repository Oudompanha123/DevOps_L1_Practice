"use client";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/shared/ui/kit/input";

/** Search box for the event's materials (filters as you type). */
export const SearchMaterialComponent = ({ handleSearch, handleClearSearch, initialQuery }) => {
  const [value, setValue] = useState(initialQuery || "");

  useEffect(() => setValue(initialQuery || ""), [initialQuery]);

  return (
    <div role="search" className="relative w-full sm:max-w-md">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        type="text"
        value={value}
        aria-label="Search materials"
        placeholder="Search materials..."
        onChange={(e) => {
          setValue(e.target.value);
          handleSearch(e.target.value);
        }}
        className="h-11 rounded-full bg-white pr-10 pl-11"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            handleClearSearch();
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
};
