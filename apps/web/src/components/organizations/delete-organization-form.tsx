"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";

type State = { error?: string } | undefined;

export function DeleteOrganizationForm({
  action,
  slug,
}: {
  action: (s: State, f: FormData) => Promise<State>;
  slug: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <FormMessage state={state} />
      <Field label={`Type "${slug}" to confirm`} htmlFor="confirm">
        <Input id="confirm" name="confirm" autoComplete="off" required />
      </Field>
      <SubmitButton variant="destructive" pendingLabel="Deleting…">
        Delete organization
      </SubmitButton>
    </form>
  );
}
