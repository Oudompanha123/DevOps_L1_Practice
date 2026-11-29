"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { jwtDecode } from "jwt-decode";
import { Camera, Check, Copy, Loader2, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { useOrganizationQuery, useUpdateOrganization, type Organization } from "@/entities/organization";
import { storeImageAction } from "@/entities/category/api/categoryAction";
import defaultProfile from "../../../../../public/images/default-profile.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/kit/avatar";
import { Button } from "@/shared/ui/kit/button";
import { Card } from "@/shared/ui/kit/card";
import { Input } from "@/shared/ui/kit/input";
import { Skeleton } from "@/shared/ui/kit/skeleton";
import { isApiError } from "@/shared/api/types";
import { FormField } from "@/shared/ui/form-field";


const formDataFor = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
};

const isUrl = (v?: string) => !!v && /^https?:\/\//.test(v);
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "EM";

/** Organization profile (admins): code to share, name, address and logo. */
const NewFormComponent = () => {
  const { data: session, status } = useSession();
  // live organization from the shared React Query cache (the navbar reads the same entry)
  const orgQuery = useOrganizationQuery(status === "authenticated");
  const updateOrg = useUpdateOrganization();
  // if loading fails, show the snapshot from the login token rather than an empty page
  const tokenOrg = session?.user?.token ? ((jwtDecode(session.user.token)?.organization ?? null) as Organization | null) : null;
  const org = orgQuery.data ?? (orgQuery.isError ? tokenOrg : null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [logoFile, setLogoFile] = useState<File | undefined>();
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);
  const saving = uploading || updateOrg.isPending;
  const preview = useMemo(() => (logoFile ? URL.createObjectURL(logoFile) : ""), [logoFile]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  // fill the form from the organization (on load, and after saving or cancelling)
  const reset = (o: Organization | null) => {
    setName(o?.orgName ?? "");
    setAddress(o?.address ?? "");
  };
  useEffect(() => {
    if (!editing) reset(org);
  }, [org, editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = () => {
    reset(org);
    setLogoFile(undefined);
    setEditing(false);
  };

  const save = async () => {
    if (!org) return;
    // only upload when a new logo was picked; otherwise the API keeps the current one
    let logo: string | null = null;
    if (logoFile) {
      setUploading(true);
      const upload = await storeImageAction(formDataFor(logoFile)).finally(() => setUploading(false));
      logo = upload?.payload?.fileUrl ?? null;
      if (!logo) {
        toast.error("Logo upload failed. Please try again.");
        return;
      }
    }
    updateOrg.mutate(
      { orgId: org.orgId, body: { orgName: name.trim(), address: address.trim(), logo } },
      {
        onSuccess: () => {
          setLogoFile(undefined);
          setEditing(false);
          toast.success("Organization updated.");
        },
        onError: (error) => toast.error(isApiError(error) ? error.message : "Update failed"),
      },
    );
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(org?.code ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the code.");
    }
  };

  const logoSrc = preview || (isUrl(org?.logo) ? org!.logo : defaultProfile.src);
  const canSave = name.trim() !== "" && address.trim() !== "";

  return (
    <Card className="relative gap-0 overflow-hidden rounded-3xl border-slate-100 py-0 shadow-none">
      <div className="h-28 bg-purple-text sm:h-36" aria-hidden="true" />

      <div className="relative z-10 -mt-16 flex flex-col items-center gap-3 px-4 sm:-mt-20">
        <div className="relative">
          <Avatar className="size-32 border-4 border-white bg-slate-100 sm:size-40">
            <AvatarImage src={logoSrc} alt="" className="object-cover" />
            <AvatarFallback className="text-3xl">{initials(name)}</AvatarFallback>
          </Avatar>
          {editing && (
            <label
              htmlFor="org-logo"
              className="absolute right-1 bottom-1 flex size-10 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring"
            >
              <Camera className="size-5" aria-hidden="true" />
              <span className="sr-only">Change logo</span>
              <input id="org-logo" type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => setLogoFile(e.target.files?.[0])} />
            </label>
          )}
        </div>
        {org ? <h1 className="text-center text-xl font-bold sm:text-2xl xl:text-3xl">{org.orgName}</h1> : <Skeleton className="h-8 w-48" />}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl space-y-5 px-4 pt-8 pb-10 sm:px-8 lg:pb-14">
        <FormField id="org-code" label="Organization code">
          <div className="flex gap-2">
            <Input id="org-code" value={org?.code ?? ""} readOnly className="h-11 rounded-xl bg-muted font-mono tracking-wider" />
            <Button type="button" variant="outline" onClick={copyCode} disabled={!org?.code} className="h-11 rounded-xl" aria-label="Copy organization code">
              {copied ? <Check className="text-green-ui" /> : <Copy />}
              <span className="hidden sm:inline" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">Share this code so people can request to join your organization.</p>
        </FormField>

        <FormField id="orgName" label="Organization name" required error={editing && !name.trim() ? "Organization name is required" : undefined}>
          <Input id="orgName" value={name} onChange={(e) => setName(e.target.value)} disabled={!editing} placeholder="Enter organization name" className="h-11 rounded-xl" />
        </FormField>

        <FormField id="org-address" label="Address" required error={editing && !address.trim() ? "Address is required" : undefined}>
          <Input id="org-address" value={address} onChange={(e) => setAddress(e.target.value)} disabled={!editing} placeholder="Enter address" className="h-11 rounded-xl" />
        </FormField>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          {editing ? (
            <>
              <Button type="button" variant="outline" onClick={cancel} disabled={saving} className="h-11 rounded-full px-6">Cancel</Button>
              <Button type="button" onClick={save} disabled={saving || !canSave} className="h-11 min-w-32 rounded-full px-6">
                {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
                Save
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => setEditing(true)} disabled={!org} className="h-11 rounded-full bg-green-ui px-6 hover:bg-green-ui/90">
              <Pencil aria-hidden="true" /> Edit
            </Button>
          )}
        </div>
      </div>

      <Image src="/images/myOrg.png" alt="" aria-hidden="true" width={150} height={150} className="pointer-events-none absolute bottom-0 left-0 hidden h-auto w-40 rounded-bl-3xl lg:block" />
    </Card>
  );
};

export default NewFormComponent;
