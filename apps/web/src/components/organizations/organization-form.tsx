"use client";

import { ORGANIZATION_TYPE_LABELS, ORGANIZATION_TYPES } from "@groundops/shared";
import { useActionState, useEffect, useRef, useState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { NativeSelect } from "@/components/forms/native-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/slugify";

type Values = {
  name: string;
  slug?: string;
  type: string;
  description: string | null;
  website: string | null;
  country: string | null;
  timezone: string;
};

type State = { error?: string; success?: string; fieldErrors?: Record<string, string[]> } | undefined;

export function OrganizationForm({
  action,
  defaultValues,
  timezones,
  withSlug,
  submitLabel,
  disabled,
}: {
  action: (state: State, form: FormData) => Promise<State>;
  defaultValues?: Values;
  timezones: string[];
  withSlug?: boolean;
  submitLabel: string;
  disabled?: boolean;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const [slug, setSlug] = useState(defaultValues?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(false);
  const timezoneRef = useRef<HTMLSelectElement>(null);
  const hasTimezone = !!defaultValues?.timezone;

  // New organizations default to the browser's time zone (unknown during server rendering).
  useEffect(() => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!hasTimezone && timezoneRef.current && timezones.includes(browserTimezone)) {
      timezoneRef.current.value = browserTimezone;
    }
  }, [hasTimezone, timezones]);
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <FormMessage state={state} />
      <fieldset disabled={disabled} className="space-y-4">
        <Field label="Organization name" htmlFor="name" errors={errors.name}>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={100}
            defaultValue={defaultValues?.name}
            onChange={(e) => withSlug && !slugEdited && setSlug(slugify(e.target.value))}
          />
        </Field>
        {withSlug && (
          <Field
            label="URL"
            htmlFor="slug"
            hint={`groundops/o/${slug || "your-community"}`}
            errors={errors.slug}
          >
            <Input
              id="slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
            />
          </Field>
        )}
        <Field label="Organization type" htmlFor="type" errors={errors.type}>
          <NativeSelect id="type" name="type" defaultValue={defaultValues?.type ?? "developer_community"}>
            {ORGANIZATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {ORGANIZATION_TYPE_LABELS[type]}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Description" htmlFor="description" errors={errors.description}>
          <Textarea
            id="description"
            name="description"
            maxLength={500}
            defaultValue={defaultValues?.description ?? ""}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Website" htmlFor="website" errors={errors.website}>
            <Input
              id="website"
              name="website"
              type="url"
              placeholder="https://"
              defaultValue={defaultValues?.website ?? ""}
            />
          </Field>
          <Field label="Country" htmlFor="country" errors={errors.country}>
            <Input id="country" name="country" maxLength={100} defaultValue={defaultValues?.country ?? ""} />
          </Field>
        </div>
        <Field label="Time zone" htmlFor="timezone" errors={errors.timezone}>
          <NativeSelect
            ref={timezoneRef}
            id="timezone"
            name="timezone"
            defaultValue={defaultValues?.timezone ?? "UTC"}
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </NativeSelect>
        </Field>
        {!disabled && <SubmitButton pendingLabel="Saving…">{submitLabel}</SubmitButton>}
      </fieldset>
    </form>
  );
}
