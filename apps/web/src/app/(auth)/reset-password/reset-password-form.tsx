"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [error, setError] = useState<string | undefined>(
    params.get("error") || !token ? "This reset link is invalid or has expired." : undefined,
  );
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    const { error } = await authClient.resetPassword({ newPassword: String(form.get("password")), token });
    setPending(false);
    if (error) setError(error.message ?? "Could not reset password.");
    else setDone(true);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
      </CardHeader>
      <CardContent>
        {done ? (
          <p className="text-sm">
            Password updated.{" "}
            <Link href="/sign-in" className="underline">
              Sign in
            </Link>
          </p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <FormMessage state={{ error }} />
            <Field label="New password" htmlFor="password" hint="At least 8 characters.">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
            </Field>
            <Button type="submit" className="w-full" disabled={pending || !token}>
              Update password
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
