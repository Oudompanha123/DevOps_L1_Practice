"use client"
import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { Loader2, Search } from 'lucide-react';
import { callingEventServiceAction } from '@/features/event/filter/api/findEventAction';
import { SelectDropdown } from '@/entities/category';
import { SelectStatus } from '@/features/event/filter';
import { Button } from '@/shared/ui/kit/button';
import { Input } from '@/shared/ui/kit/input';
import { Label } from '@/shared/ui/kit/label';
import CardEventComponent from "./CardEventComponent";

const fieldClass = "h-11 rounded-full bg-white px-4";

/** Events board: filters (category, status, dates, name) above the event cards. */
const FilterComponent = ({ initialData, userRole }) => {
  const [findData, setFindData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [dropDownValue, setDropDownValue] = useState<number | ''>('');
  const [statusValue, setStatusValue] = useState<boolean | ''>('');
  const [isLoading, setIsLoading] = useState(false);

  const allEmpty = [search, startTime, endTime, statusValue, dropDownValue].every((value) => value === '');

  const fetchData = async (event: FormEvent) => {
    event.preventDefault();
    if (allEmpty) {
      setFindData(initialData);
      return;
    }
    setIsLoading(true);
    const data = await callingEventServiceAction({
      eventName: search,
      startDateTime: `${startTime}T12:00:00`,
      endDateTime: `${endTime}T12:00:00`,
      status: statusValue,
      categoryId: dropDownValue,
    });
    setFindData(data?.payload ?? []);
    setIsLoading(false);
  };

  // clearing every filter (or fresh server data after a change) shows the full list again
  useEffect(() => {
    if (allEmpty) setFindData(initialData);
  }, [allEmpty, initialData]);

  return (
    <div className="space-y-6">
      <form onSubmit={fetchData} className="space-y-4 rounded-3xl bg-white p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectDropdown func={setDropDownValue} />
          <SelectStatus func={setStatusValue} />
          <div className="space-y-2">
            <Label htmlFor="startDate" className="font-semibold text-primary-text">Start Date</Label>
            <Input id="startDate" name="startDate" type="date" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={fieldClass} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endDate" className="font-semibold text-primary-text">End Date</Label>
            <Input id="endDate" name="endDate" type="date" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={fieldClass} />
          </div>
        </div>
        <div className="flex gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              aria-label="Search events by name"
              className={`${fieldClass} pl-11`}
            />
          </div>
          <Button type="submit" disabled={isLoading} className="h-11 shrink-0 rounded-full px-6 sm:w-40">
            {isLoading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Search className="sm:hidden" aria-hidden="true" />}
            <span className="sr-only sm:not-sr-only">Search</span>
          </Button>
        </div>
      </form>

      <section aria-live="polite">
        {findData?.length > 0 ? (
          <CardEventComponent userRole={userRole} eventData={findData} />
        ) : (
          <div className="py-8 text-center">
            <Image className="mx-auto h-auto w-full max-w-sm" src="/images/Search-pana.svg" alt="" width={512} height={512} />
            <p className="mt-2 font-medium text-muted-foreground">No events found.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default FilterComponent;
