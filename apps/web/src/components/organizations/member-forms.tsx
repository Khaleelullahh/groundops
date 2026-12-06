"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { NativeSelect } from "@/components/forms/native-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";

type State = { error?: string; success?: string; fieldErrors?: Record<string, string[]> } | undefined;
type Role = { id: string; name: string };

export function InviteMemberForm({
  action,
  roles,
}: {
  action: (s: State, f: FormData) => Promise<State>;
  roles: Role[];
}) {
  const [state, formAction] = useActionState(action, undefined);
  const defaultRole = roles.find((r) => r.name === "Member")?.id ?? roles[0]?.id;
  return (
    <form action={formAction} className="space-y-3">
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
        <Field label="Email" htmlFor="invite-email" errors={state?.fieldErrors?.email}>
          <Input id="invite-email" name="email" type="email" required />
        </Field>
        <Field label="Role" htmlFor="invite-role">
          <NativeSelect id="invite-role" name="roleId" defaultValue={defaultRole}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <SubmitButton pendingLabel="Sending…">Send invite</SubmitButton>
      </div>
    </form>
  );
}

export function MemberRoleForm({
  action,
  roles,
  roleId,
  label,
}: {
  action: (s: State, f: FormData) => Promise<State>;
  roles: Role[];
  roleId: string;
  label: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex items-center gap-2">
      <NativeSelect name="roleId" defaultValue={roleId} aria-label={label} className="w-44">
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </NativeSelect>
      <SubmitButton size="sm" variant="outline">
        Save
      </SubmitButton>
      {state?.error && <span className="text-xs text-destructive">{state.error}</span>}
    </form>
  );
}

export function RemoveMemberForm({ action, label }: { action: (s: State) => Promise<State>; label: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex items-center gap-2">
      <SubmitButton size="sm" variant="destructive">
        {label}
      </SubmitButton>
      {state?.error && <span className="text-xs text-destructive">{state.error}</span>}
    </form>
  );
}
