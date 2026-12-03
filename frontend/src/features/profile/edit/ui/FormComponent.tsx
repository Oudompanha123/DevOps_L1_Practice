"use client";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
import { jwtDecode } from "jwt-decode";
import { Camera, Loader2, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { updateMemberDataAction } from "@/entities/member/api/memberProfileAction";
import { storeImageAction } from "@/entities/category/api/categoryAction";
import defaultProfile from "../../../../../public/images/default-profile.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/kit/avatar";
import { Badge } from "@/shared/ui/kit/badge";
import { Button } from "@/shared/ui/kit/button";
import { Input } from "@/shared/ui/kit/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/kit/select";
import { FormField } from "@/shared/ui/form-field";

/** Member profile as returned by GET /api/profiles. */
interface MemberProfile {
  memberId: number;
  memberName: string;
  email: string;
  phone?: string;
  address?: string;
  gender?: string;
  dateOfBirth?: string;
  picture?: string;
}

interface ProfileFormValues {
  name: string;
  gender: string;
  email: string;
  address: string;
  phoneNumber: string;
  date: string;
}

const ROLE_NAMES: Record<string, string> = { ROLE_ADMIN: "Admin", ROLE_SUB_ADMIN: "Sub Admin", ROLE_USER: "User" };
const isUrl = (v?: string) => !!v && /^https?:\/\//.test(v);
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
const inputClass = "h-11 rounded-xl";

const toValues = (m: MemberProfile): ProfileFormValues => ({
  name: m.memberName ?? "",
  gender: m.gender ?? "Other",
  email: m.email ?? "",
  address: m.address ?? "",
  phoneNumber: m.phone ?? "",
  date: m.dateOfBirth?.slice(0, 10) ?? "",
});

/** The signed-in member's profile: view, then Edit to change details and picture. */
function FormComponent({ getAllMember }: { className?: string; getAllMember: MemberProfile }) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(() => toValues(getAllMember));
  const [picture, setPicture] = useState(getAllMember.picture);
  const [newPicture, setNewPicture] = useState<File | undefined>();
  const preview = useMemo(() => (newPicture ? URL.createObjectURL(newPicture) : ""), [newPicture]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const { data: session } = useSession();
  const role = session?.user?.token ? ROLE_NAMES[jwtDecode(session.user.token)?.role] : undefined;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({ defaultValues: saved });

  const cancel = () => {
    reset(saved);
    setNewPicture(undefined);
    setEditing(false);
  };

  const onSubmit = async (data: ProfileFormValues) => {
    let pictureUrl = picture;
    if (newPicture) {
      const formData = new FormData();
      formData.append("file", newPicture);
      const upload = await storeImageAction(formData);
      pictureUrl = upload?.payload?.fileUrl ?? picture;
    }
    const res = await updateMemberDataAction(getAllMember.memberId, {
      memberName: data.name,
      gender: data.gender,
      address: data.address,
      picture: pictureUrl,
      phone: data.phoneNumber,
      dateOfBirth: `${data.date}T16:01:48.342095789`,
    });
    if (res?.status === "OK") {
      toast.success("Profile updated.");
      setSaved(data);
      reset(data);
      setPicture(pictureUrl);
      setNewPicture(undefined);
      setEditing(false);
    } else {
      toast.error(`Can't update your profile. ${res?.detail ?? ""}`.trim());
    }
  };

  const avatarSrc = preview || (isUrl(picture) ? picture : defaultProfile.src);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8 lg:flex-row lg:items-start">
      {/* picture */}
      <div className="flex flex-col items-center gap-3 lg:w-56 lg:shrink-0">
        <div className="relative">
          <Avatar className="size-36 sm:size-44">
            <AvatarImage src={avatarSrc} alt="" className="object-cover" />
            <AvatarFallback className="text-3xl">{initials(saved.name)}</AvatarFallback>
          </Avatar>
          {editing && (
            <label
              htmlFor="profile-picture"
              className="absolute right-1 bottom-1 flex size-10 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring"
            >
              <Camera className="size-5" aria-hidden="true" />
              <span className="sr-only">Change profile picture</span>
              <input id="profile-picture" type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => setNewPicture(e.target.files?.[0])} />
            </label>
          )}
        </div>
        <div className="text-center">
          <p className="font-semibold">{saved.name}</p>
          {role && <Badge variant="secondary" className="mt-1 rounded-full">{role}</Badge>}
        </div>
      </div>

      {/* details */}
      <div className="flex-1 space-y-6">
        <fieldset disabled={!editing} className="grid gap-5 md:grid-cols-2">
          <FormField id="name" label="Name" required error={errors.name?.message}>
            <Input id="name" placeholder="Enter your name" aria-invalid={!!errors.name} className={inputClass} {...register("name", { required: "Name is required" })} />
          </FormField>

          <FormField id="gender" label="Gender" required error={errors.gender?.message}>
            <Controller
              control={control}
              name="gender"
              rules={{ required: "Gender is required" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={!editing}>
                  <SelectTrigger id="gender" className="h-11! w-full rounded-xl">
                    <SelectValue placeholder="Choose gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField id="email" label="Email">
            <Input id="email" type="email" readOnly disabled className={inputClass} {...register("email")} />
          </FormField>

          <FormField id="date" label="Date of birth" required error={errors.date?.message}>
            <Input id="date" type="date" aria-invalid={!!errors.date} className={inputClass} {...register("date", { required: "Date of birth is required" })} />
          </FormField>

          <FormField id="phone" label="Phone Number" required error={errors.phoneNumber?.message}>
            <Input id="phone" type="tel" autoComplete="tel" placeholder="Phone number" aria-invalid={!!errors.phoneNumber} className={inputClass}
              {...register("phoneNumber", {
                required: "Phone number is required",
                minLength: { value: 9, message: "Phone number needs at least 9 digits" },
              })} />
          </FormField>

          <FormField id="address" label="Address" required error={errors.address?.message}>
            <Input id="address" placeholder="Enter your address" aria-invalid={!!errors.address} className={inputClass} {...register("address", { required: "Address is required" })} />
          </FormField>
        </fieldset>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {editing ? (
            <>
              <Button type="button" variant="outline" onClick={cancel} disabled={isSubmitting} className="h-11 rounded-full px-6">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 min-w-32 rounded-full px-6">
                {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
                Save
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => setEditing(true)} className="h-11 rounded-full bg-green-ui px-6 hover:bg-green-ui/90">
              <Pencil aria-hidden="true" /> Edit profile
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

export default FormComponent;
