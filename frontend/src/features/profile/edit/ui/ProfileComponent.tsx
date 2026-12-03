"use client"
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changePasswordAction } from "@/entities/member/api/memberProfileAction";
import { Button } from "@/shared/ui/kit/button";
import { FormDialog } from "@/shared/ui/form-dialog";
import { FormField } from "@/shared/ui/form-field";
import { PasswordInput } from "@/shared/ui/password-input";

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  const onSubmit = async (data: typeof EMPTY) => {
    const res = await changePasswordAction(data);
    if (res?.status === "OK") {
      toast.success("Password changed.");
      onDone();
    } else {
      toast.error(`Can't change your password. ${res?.detail ?? "Please check each field."}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <FormField id="current-password" label="Current Password" required error={errors.currentPassword?.message}>
        <PasswordInput id="current-password" autoComplete="current-password" placeholder="Enter your current password" aria-invalid={!!errors.currentPassword} className="h-11 rounded-xl"
          {...register("currentPassword", {
            required: "Current password is required",
            minLength: { value: 4, message: "Current password must be at least 4 characters" },
          })} />
      </FormField>
      <FormField id="new-password" label="New Password" required error={errors.newPassword?.message}>
        <PasswordInput id="new-password" autoComplete="new-password" placeholder="Enter your new password" aria-invalid={!!errors.newPassword} className="h-11 rounded-xl"
          {...register("newPassword", {
            required: "New password is required",
            minLength: { value: 8, message: "New password must be at least 8 characters" },
          })} />
      </FormField>
      <FormField id="confirm-password" label="Confirm Password" required error={errors.confirmPassword?.message}>
        <PasswordInput id="confirm-password" autoComplete="new-password" placeholder="Confirm your new password" aria-invalid={!!errors.confirmPassword} className="h-11 rounded-xl"
          {...register("confirmPassword", {
            required: "Confirm password is required",
            validate: (value, all) => value === all.newPassword || "Passwords do not match",
          })} />
      </FormField>
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onDone} disabled={isSubmitting} className="h-11 rounded-full px-6">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="h-11 min-w-32 rounded-full px-6">
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          Save
        </Button>
      </div>
    </form>
  );
}

/** "Change Password" button and dialog on the user profile page. */
function ProfileComponent() {
  const [open, setOpen] = useState(false);
  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title="Change Password"
      className="sm:max-w-md"
      trigger={
        <Button variant="outline" className="h-11 rounded-full px-6">
          <KeyRound aria-hidden="true" /> Change password
        </Button>
      }
    >
      {open && <ChangePasswordForm onDone={() => setOpen(false)} />}
    </FormDialog>
  );
}

export default ProfileComponent
