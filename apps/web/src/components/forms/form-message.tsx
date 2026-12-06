import { Alert, AlertDescription } from "@/components/ui/alert";

export function FormMessage({ state }: { state: { error?: string; success?: string } | undefined }) {
  if (state?.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{state.error}</AlertDescription>
      </Alert>
    );
  }
  if (state?.success) {
    return (
      <Alert>
        <AlertDescription>{state.success}</AlertDescription>
      </Alert>
    );
  }
  return null;
}
