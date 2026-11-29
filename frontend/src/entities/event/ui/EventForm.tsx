"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { ImageUp, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { Label } from "@/shared/ui/kit/label";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/shared/ui/kit/select";
import { Textarea } from "@/shared/ui/kit/textarea";
import { FormField } from "@/shared/ui/form-field";
import { ToogleBtn } from "@/shared/ui/ToogleBtn";

export interface EventCategoryOption {
    categoryId: number;
    categoryName: string;
}

/** id of a category typed into the form; the caller creates it before saving the event */
export const NEW_CATEGORY_ID = 88888; // keep in sync with entities/category NEW_CATEGORY_ID
const CREATE = "__create__";

export interface EventFormResult {
    name: string;
    startDate: string;
    endDate: string;
    /** "2 days, 3 hours" */
    duration: string;
    maxAttendee: number | string;
    address: string;
    description: string;
    isPost: boolean;
    category: EventCategoryOption;
    /** a newly picked poster; undefined = keep `defaults.posterUrl` */
    image?: File;
}

export interface EventFormDefaults {
    name?: string;
    startDate?: string;
    endDate?: string;
    maxAttendee?: number | string;
    address?: string;
    description?: string;
    isPost?: boolean;
    category?: EventCategoryOption;
    posterUrl?: string;
}

type EventFormProps = {
    categories: EventCategoryOption[];
    defaults?: EventFormDefaults;
    /** create: the start must be in the future; edit: past starts are allowed */
    futureStartOnly?: boolean;
    submitLabel: string;
    submitIcon?: ReactNode;
    onSubmit: (values: EventFormResult) => Promise<void>;
    onCancel: () => void;
};

/** "2 days, 3 hours, 30 minutes" between two datetime-local values ("" if not both set / not positive). */
export function formatDuration(start?: string, end?: string): string {
    if (!start || !end) return "";
    const total = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
    if (!(total > 0)) return "";
    const part = (n: number, unit: string) => (n > 0 ? `${n} ${unit}${n > 1 ? "s" : ""}` : "");
    return [part(Math.floor(total / 1440), "day"), part(Math.floor((total % 1440) / 60), "hour"), part(total % 60, "minute")]
        .filter(Boolean)
        .join(", ");
}

/** "2026-11-28T07:00:00(.000)(Z)" -> "2026-11-28T07:00" for <input type="datetime-local"> */
const toLocalInput = (v?: string) => (v ? v.slice(0, 16) : "");

const inputClass = "h-11 rounded-xl";

/** Event fields (poster, name, category, dates, capacity, address, description, public switch). */
export function EventForm({ categories, defaults, futureStartOnly, submitLabel, submitIcon, onSubmit, onCancel }: EventFormProps) {
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: {
            name: defaults?.name ?? "",
            startDate: toLocalInput(defaults?.startDate),
            endDate: toLocalInput(defaults?.endDate),
            maxAttendee: defaults?.maxAttendee ?? "",
            address: defaults?.address ?? "",
            description: defaults?.description ?? "",
        },
    });
    const startDate = watch("startDate");
    const endDate = watch("endDate");
    const duration = formatDuration(startDate, endDate);

    // category
    const [category, setCategory] = useState<EventCategoryOption | undefined>(defaults?.category);
    const [newCategory, setNewCategory] = useState<EventCategoryOption | null>(null);
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState("");
    const [categoryError, setCategoryError] = useState(false);
    const options = useMemo(() => {
        const list = [...categories];
        if (category && !list.some((c) => c.categoryId === category.categoryId)) list.push(category);
        if (newCategory && !list.some((c) => c.categoryId === NEW_CATEGORY_ID)) list.push(newCategory);
        return list;
    }, [categories, category, newCategory]);

    const pickCategory = (v: string) => {
        if (v === CREATE) return setCreating(true);
        setCategory(options.find((c) => String(c.categoryId) === v));
        setCategoryError(false);
    };
    const addCategory = () => {
        const name = newName.trim();
        if (!name) return;
        const option = { categoryId: NEW_CATEGORY_ID, categoryName: name };
        setNewCategory(option);
        setCategory(option);
        setCreating(false);
        setCategoryError(false);
    };

    // poster
    const [image, setImage] = useState<File | undefined>();
    const [keepPoster, setKeepPoster] = useState(Boolean(defaults?.posterUrl));
    const [imageError, setImageError] = useState(false);
    const [dragging, setDragging] = useState(false);
    const objectUrl = useMemo(() => (image ? URL.createObjectURL(image) : ""), [image]);
    useEffect(() => () => { if (objectUrl) URL.revokeObjectURL(objectUrl); }, [objectUrl]);
    const preview = objectUrl || (keepPoster ? defaults?.posterUrl : "");

    const pickImage = (file?: File) => {
        if (!file) return;
        if (!["image/png", "image/jpeg"].includes(file.type)) {
            toast.error("Please choose a PNG or JPEG image.");
            return;
        }
        setImage(file);
        setImageError(false);
    };

    // public / private
    const [isPost, setIsPost] = useState(Boolean(defaults?.isPost));

    // poster and category live outside react-hook-form: check them on every submit attempt,
    // including ones where the other fields are invalid, so all errors show at once
    const checkExtras = () => {
        const missingCategory = !category;
        const missingPoster = !image && !(keepPoster && defaults?.posterUrl);
        setCategoryError(missingCategory);
        setImageError(missingPoster);
        return !missingCategory && !missingPoster;
    };
    const submit = handleSubmit(async (values) => {
        if (!checkExtras()) return;
        await onSubmit({ ...values, duration, isPost, category: category!, image });
    }, checkExtras);

    return (
        <form onSubmit={submit} noValidate className="space-y-5">
            {/* poster */}
            <div className="space-y-2">
                <label
                    htmlFor="event-poster"
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); pickImage(e.dataTransfer.files?.[0]); }}
                    className={cn(
                        "relative flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-ring",
                        dragging ? "border-primary bg-secondary" : imageError ? "border-destructive" : "border-gray-300 hover:border-primary",
                    )}
                >
                    <input id="event-poster" type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => pickImage(e.target.files?.[0])} />
                    {preview ? (
                        // eslint-disable-next-line @next/next/no-img-element -- local object URL / remote poster preview
                        <img src={preview} alt="Poster preview" className="absolute inset-0 size-full object-cover" />
                    ) : (
                        <>
                            <ImageUp className="size-10 text-muted-foreground" aria-hidden="true" />
                            <p className="font-medium">
                                <span className="text-purple-text">Upload a poster</span>
                                <span className="text-muted-foreground"> or drag and drop it here</span>
                            </p>
                            <p className="text-xs text-muted-foreground">PNG or JPEG</p>
                        </>
                    )}
                </label>
                {preview && (
                    <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => { setImage(undefined); setKeepPoster(false); }}>
                        <X aria-hidden="true" /> Remove poster
                    </Button>
                )}
                {imageError && <p role="alert" className="text-sm text-destructive">Please add a poster image.</p>}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
                <FormField id="event-name" label="Event Name" required error={errors.name?.message}>
                    <Input id="event-name" placeholder="Enter event name" aria-invalid={!!errors.name} className={inputClass}
                        {...register("name", { required: "Event name is required" })} />
                </FormField>

                <div className="space-y-2">
                    <Label htmlFor="event-category" className="gap-1 text-primary-text">
                        Event Category <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Select value={category ? String(category.categoryId) : ""} onValueChange={pickCategory}>
                        <SelectTrigger id="event-category" aria-invalid={categoryError} className="h-11! w-full rounded-xl bg-white">
                            <SelectValue placeholder="Choose category" />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((o) => (
                                <SelectItem key={o.categoryId} value={String(o.categoryId)}>
                                    {o.categoryName}
                                    {o.categoryId === NEW_CATEGORY_ID && <span className="text-xs text-muted-foreground">(new)</span>}
                                </SelectItem>
                            ))}
                            {options.length > 0 && <SelectSeparator />}
                            <SelectItem value={CREATE} className="text-green-ui focus:text-green-ui">
                                <Plus /> Create new category
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    {creating && (
                        <div className="flex gap-2">
                            <Input autoFocus aria-label="New category name" placeholder="New category name" value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCategory(); } }}
                                className="h-10 rounded-xl" />
                            <Button type="button" onClick={addCategory} disabled={!newName.trim()} className="h-10 rounded-xl">Add</Button>
                            <Button type="button" variant="ghost" onClick={() => setCreating(false)} className="h-10 rounded-xl">Cancel</Button>
                        </div>
                    )}
                    {categoryError && <p role="alert" className="text-sm text-destructive">Please choose a category.</p>}
                </div>

                <FormField id="event-start" label="Start Date Time" required error={errors.startDate?.message}>
                    <Input id="event-start" type="datetime-local" aria-invalid={!!errors.startDate} className={inputClass}
                        {...register("startDate", {
                            required: "Start date is required",
                            validate: (v) => !futureStartOnly || new Date(v) >= new Date() || "Start date cannot be in the past",
                        })} />
                </FormField>
                <FormField id="event-end" label="End Date Time" required error={errors.endDate?.message}>
                    <Input id="event-end" type="datetime-local" min={startDate || undefined} aria-invalid={!!errors.endDate} className={inputClass}
                        {...register("endDate", {
                            required: "End date is required",
                            validate: (v, all) => !all.startDate || v > all.startDate || "End date must be after the start date",
                        })} />
                </FormField>

                <FormField id="event-duration" label="Duration">
                    <Input id="event-duration" value={duration} readOnly placeholder="Calculated from the dates" className={cn(inputClass, "bg-muted")} />
                </FormField>
                <FormField id="event-max" label="Maximum Attendees" required error={errors.maxAttendee?.message}>
                    <Input id="event-max" type="number" min={1} inputMode="numeric" placeholder="Enter maximum attendees" aria-invalid={!!errors.maxAttendee} className={inputClass}
                        {...register("maxAttendee", { required: "Maximum attendees is required", min: { value: 1, message: "At least 1 attendee" } })} />
                </FormField>
            </div>

            <FormField id="event-address" label="Address" required error={errors.address?.message}>
                <Input id="event-address" placeholder="Enter address" aria-invalid={!!errors.address} className={inputClass}
                    {...register("address", { required: "Address is required" })} />
            </FormField>
            <FormField id="event-description" label="Description" required error={errors.description?.message}>
                <Textarea id="event-description" rows={5} placeholder="Enter description..." aria-invalid={!!errors.description} className="rounded-xl"
                    {...register("description", { required: "Description is required" })} />
            </FormField>

            <div className="flex flex-wrap items-center gap-4">
                <p className="text-sm font-medium">Visibility:</p>
                <ToogleBtn func={setIsPost} isPost={isPost} />
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting} className="h-11 rounded-full px-6">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="h-11 min-w-32 rounded-full px-6">
                    {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : submitIcon}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}
